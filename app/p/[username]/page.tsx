import type { Metadata } from 'next'
import PublicPortfolio from '@/components/public-portfolio'
import { supabase } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params
  const { data: user } = await supabase
    .from('users')
    .select('name, github_username')
    .eq('github_username', username)
    .single()

  const displayName = user?.name || username
  return {
    title: `${displayName} — Developer Portfolio | DevTrack`,
    description: `Verified developer portfolio for ${displayName} (@${username}). Explore mastered skills and live GitHub metrics.`,
  }
}

export default async function PublicPortfolioPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params

  const { data: user } = await supabase
    .from('users')
    .select('*')
    .eq('github_username', username)
    .single()

  if (!user) {
    return (
      <main className="portfolio-page">
        <div className="portfolio-not-found">
          <span>404 / USER_NOT_FOUND</span>
          <h1>Profile offline.</h1>
          <a href="/">RETURN TO DEVTRACK</a>
        </div>
      </main>
    )
  }

  const { data: completedTopics } = await supabase
    .from('user_progress')
    .select('status, topics(id, title, category, est_hours)')
    .eq('user_id', user.id)
    .eq('status', 'DONE')

  const { data: projects } = await supabase
    .from('projects')
    .select('*, topics(title, category)')
    .eq('user_id', user.id)
    .order('id', { ascending: false })

  return (
    <PublicPortfolio
      user={user}
      completedTopics={(completedTopics as never[]) || []}
      projects={(projects as never[]) || []}
    />
  )
}