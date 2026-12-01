import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(
  request: Request,
  context: { params: Promise<{ username: string }> }
) {
  const { username } = await context.params

  const { data: user, error } = await supabase
    .from('users')
    .select('*')
    .eq('github_username', username)
    .single()

  if (error || !user) {
    return NextResponse.json({ error: 'User tidak ditemukan' }, { status: 404 })
  }

  const { data: completedTopics } = await supabase
    .from('user_progress')
    .select('status, topics(*)')
    .eq('user_id', user.id)
    .eq('status', 'DONE')

  const { data: projects } = await supabase
    .from('projects')
    .select('*, topics(title, category)')
    .eq('user_id', user.id)

  return NextResponse.json({
    user,
    completedTopics: completedTopics || [],
    projects: projects || [],
  })
}