import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

const TOPIC_REQUIRED_LANGUAGES: Record<number, string[]> = {
  1: ['HTML'],
  2: ['CSS', 'SCSS', 'Sass', 'Less'],
  3: ['JavaScript', 'TypeScript'],
  4: ['JavaScript', 'TypeScript'],
  5: ['SQL', 'PLpgSQL', 'JavaScript', 'TypeScript', 'PHP', 'Python'],
  6: ['JavaScript', 'TypeScript'],
  7: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'PHP'],
}

export async function POST(request: Request) {
  try {
    const { userId, topicId, repoUrl, providerToken } = await request.json()

    if (!userId) {
      return NextResponse.json({ error: 'Silakan login dengan GitHub terlebih dahulu' }, { status: 401 })
    }

    const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/)
    if (!match) {
      return NextResponse.json({ error: 'Format URL GitHub tidak valid' }, { status: 400 })
    }

    const owner = match[1]
    const repo = match[2].replace(/\.git$/, '')

    // 1. Validasi kepemilikan akun dari database
    const { data: dbUser, error: userErr } = await supabase
      .from('users')
      .select('github_username')
      .eq('id', userId)
      .single()

    if (userErr || !dbUser) {
      return NextResponse.json({ error: 'User tidak ditemukan di database' }, { status: 404 })
    }

    if (owner.toLowerCase() !== dbUser.github_username.toLowerCase()) {
      return NextResponse.json(
        { error: `Ditolak: repo ini milik @${owner}, bukan milik akun aktif @${dbUser.github_username}` },
        { status: 403 }
      )
    }

    const headers: Record<string, string> = {
      Accept: 'application/vnd.github.v3+json',
    }
    if (providerToken) {
      headers.Authorization = `Bearer ${providerToken}`
    }

    // 2. Ambil metadata repo & daftar semua bahasa secara paralel
    const [ghRes, langRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers }),
      fetch(`https://api.github.com/repos/${owner}/${repo}/languages`, { headers }),
    ])

    if (!ghRes.ok) {
      return NextResponse.json(
        { error: 'Repositori tidak ditemukan atau bersifat private' },
        { status: 404 }
      )
    }

    const ghData = await ghRes.json()

    if (ghData.owner?.login?.toLowerCase() !== dbUser.github_username.toLowerCase()) {
      return NextResponse.json(
        { error: `Ditolak: pemilik asli repo di GitHub adalah @${ghData.owner?.login}` },
        { status: 403 }
      )
    }

    // 3. Validasi kesesuaian bahasa repo terhadap modul (pakai daftar lengkap bahasa, bukan cuma dominan)
    const requiredLangs = TOPIC_REQUIRED_LANGUAGES[Number(topicId)]
    if (requiredLangs && langRes.ok) {
      const langData: Record<string, number> = await langRes.json()
      const detectedLangs = Object.keys(langData)
      const lowerDetected = detectedLangs.map(lang => lang.toLowerCase())

      const isMatch = requiredLangs.some(req => lowerDetected.includes(req.toLowerCase()))
      if (!isMatch) {
        return NextResponse.json(
          {
            error: `Ditolak: modul ini membutuhkan kode ${requiredLangs.join(' / ')}, sedangkan di repo ini hanya terdeteksi: ${detectedLangs.join(', ') || 'kosong'}.`,
          },
          { status: 400 }
        )
      }
    }

    const { data: project, error: projError } = await supabase
      .from('projects')
      .insert({
        user_id: userId,
        topic_id: topicId,
        repo_name: ghData.name,
        repo_url: ghData.html_url,
        stars_count: ghData.stargazers_count,
        primary_language: ghData.language || 'Unknown',
        last_commit_at: ghData.pushed_at,
      })
      .select()
      .single()

    if (projError) throw projError

    await supabase
      .from('user_progress')
      .upsert(
        {
          user_id: userId,
          topic_id: topicId,
          status: 'DONE',
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,topic_id' }
      )

    return NextResponse.json({ success: true, project })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan server'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}