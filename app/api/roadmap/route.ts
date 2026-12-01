import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') || '1'

    const { data: roadmap, error: rmErr } = await supabase
      .from('roadmaps')
      .select('*')
      .eq('id', 1)
      .single()

    if (rmErr) {
      return NextResponse.json({ error: rmErr.message }, { status: 500 })
    }

    const { data: topics } = await supabase
      .from('topics')
      .select('*')
      .eq('roadmap_id', 1)
      .order('order', { ascending: true })

    const { data: progress } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', userId)

    const { data: projects } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', userId)

    return NextResponse.json({
      roadmap,
      topics: topics || [],
      progress: progress || [],
      projects: projects || [],
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Server error'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}