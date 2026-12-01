import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: Request) {
  try {
    const { name, githubUsername } = await request.json()
    const cleanUsername = githubUsername.trim().replace(/^@/, '')

    if (!cleanUsername) {
      return NextResponse.json({ error: 'GitHub username wajib diisi' }, { status: 400 })
    }

    // Cek apakah user sudah ada di tabel users
    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('github_username', cleanUsername)
      .single()

    if (existingUser) {
      return NextResponse.json({ user: existingUser })
    }

    // Kalau belum ada, buat user baru
    const { data: newUser, error } = await supabase
      .from('users')
      .insert({
        name: name?.trim() || cleanUsername,
        github_username: cleanUsername,
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ user: newUser })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal memproses user'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}