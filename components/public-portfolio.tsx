'use client'

import {
  ArrowDownRight,
  ArrowUpRight,
  BadgeCheck,
  Braces,
  Check,
  Clock3,
  Code2,
  ExternalLink,
  GitBranch,
  GitCommitHorizontal,
  Layers3,
  Star,
  Terminal,
} from 'lucide-react'

type PortfolioUser = {
  id: number
  name: string
  github_username: string
  created_at?: string
}

type CompletedTopicRow = {
  status: string
  topics: {
    id: number
    title: string
    category: string | null
    est_hours: string | null
  } | null
}

type PortfolioProjectRow = {
  id: number
  repo_name: string
  repo_url: string
  stars_count: number
  primary_language: string | null
  last_commit_at: string | null
  topics?: {
    title: string
    category: string | null
  } | null
}

const tones = ['lime', 'cyan', 'pink', 'chrome', 'blue'] as const

function formatRelativeDate(dateStr: string | null) {
  if (!dateStr) return 'Recently synced'
  const diffMs = Date.now() - new Date(dateStr).getTime()
  const diffDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)))
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return '1 day ago'
  if (diffDays < 30) return `${diffDays} days ago`
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function getLanguageTone(lang: string | null) {
  const normalized = (lang || '').toLowerCase()
  if (normalized.includes('type') || normalized.includes('python') || normalized.includes('go')) return 'blue'
  if (normalized.includes('java') || normalized.includes('html') || normalized.includes('css')) return 'lime'
  return 'pink'
}

function WindowControls() {
  return <div className="public-window-controls" aria-hidden="true"><span>−</span><span>□</span><span>×</span></div>
}

function WindowTitle({ children, color = 'blue' }: { children: React.ReactNode; color?: 'blue' | 'pink' }) {
  return (
    <div className={`public-titlebar public-titlebar-${color}`}>
      <div className="public-title-label">
        <span className="public-title-icon"><Terminal size={13} /></span>
        {children}
      </div>
      <WindowControls />
    </div>
  )
}

function Metric({ label, value, icon, detail, tone }: { label: string; value: string; icon: React.ReactNode; detail: string; tone: string }) {
  return (
    <div className={`metric-box metric-${tone}`}>
      <span className="metric-icon">{icon}</span>
      <span className="metric-label">{label}</span>
      <b className="metric-value">{value}</b>
      <span className="metric-detail">{detail}</span>
    </div>
  )
}

export default function PublicPortfolio({
  user,
  completedTopics,
  projects,
}: {
  user: PortfolioUser
  completedTopics: CompletedTopicRow[]
  projects: PortfolioProjectRow[]
}) {
  const totalStars = projects.reduce((sum, p) => sum + (p.stars_count || 0), 0)
  const validTopics = completedTopics.map(item => item.topics).filter((t): t is NonNullable<typeof t> => Boolean(t))
  const joinedYear = user.created_at ? new Date(user.created_at).getFullYear() : 2026

  return (
    <main className="portfolio-page">
      <div className="ticker" aria-label={`Welcome to ${user.github_username} portfolio`}>
        <div className="ticker-track" aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => (
            <span key={index}>
              WELCOME TO {user.github_username.toUpperCase()} PORTFOLIO <b>✳</b> VERIFIED SKILLS &amp; GITHUB METRICS <b>✳</b> POWERED BY DEVTRACK <b>✳</b>
            </span>
          ))}
        </div>
      </div>

      <div className="portfolio-wrap">
        <header className="portfolio-header">
          <a href="/" className="portfolio-brand">
            <span className="portfolio-brand-icon"><Code2 size={18} /></span>
            <span>DevTrack<span className="brand-accent">.</span><small>PUBLIC_PROFILE / 1.0</small></span>
          </a>
          <div className="header-center">
            <span className="header-dot" /> PUBLIC PROFILE <span className="header-divider">/</span> INDEXED &amp; VERIFIED
          </div>
          <a href={`https://github.com/${user.github_username}`} target="_blank" rel="noreferrer" className="header-github">
            <GitBranch size={15} /> <span>GITHUB</span><ArrowUpRight size={12} />
          </a>
        </header>

        <section className="profile-window" aria-labelledby="profile-name">
          <WindowTitle>{user.github_username} — developer_profile.exe</WindowTitle>
          <div className="hero-content">
            <div className="portrait-column">
              <div className="portrait-frame">
                <img
                  src={`https://github.com/${user.github_username}.png`}
                  onError={e => {
                    e.currentTarget.src = '/images/alex-avatar.png'
                  }}
                  alt={`Avatar for ${user.name}`}
                  width={192}
                  height={192}
                  className="portrait-image"
                />
                <span className="portrait-scanline" />
              </div>
              <div className="portrait-caption"><span className="online-indicator" /> AVAILABLE FOR COLLABORATION</div>
              <span className="portrait-stamp">VERIFIED<br />DEV ☻</span>
            </div>

            <div className="profile-copy">
              <div className="profile-eyebrow">
                <span>HELLO, WORLD!</span><span className="eyebrow-rule" /><span>PROFILE_ID: DT-{String(user.id).padStart(3, '0')}</span>
              </div>
              <h1 id="profile-name">{user.name}<span className="name-period">.</span></h1>
              <p className="profile-role">SOFTWARE ENGINEERING DEVELOPER <span className="role-asterisk">✳</span></p>
              <p className="profile-intro">
                Building real-world software projects verified through DevTrack milestones and live GitHub repository telemetry.
              </p>
              <div className="profile-tags">
                <span className="sticker sticker-cyan">// @{user.github_username}</span>
                <span className="sticker sticker-pink">BANDUNG, ID ↗</span>
                <span className="sticker sticker-chrome">JOINED {joinedYear}</span>
              </div>
              <div className="hero-actions">
                <a href={`https://github.com/${user.github_username}`} target="_blank" rel="noreferrer" className="github-button">
                  <GitBranch size={16} /> FOLLOW ON GITHUB <ArrowUpRight size={14} />
                </a>
                <span className="social-proof"><span className="verified-mark"><BadgeCheck size={14} /></span> DEVTRACK VERIFIED</span>
              </div>
            </div>

            <div className="hero-sidebar">
              <span className="sidebar-code">// LIVE GITHUB SNAPSHOT</span>
              <div className="github-card-label">
                <span><GitBranch size={13} /> TELEMETRY</span>
                <span className="api-live"><i /> LIVE DB</span>
              </div>
              <div className="metrics-grid">
                <Metric label="TOTAL STARS" value={String(totalStars)} icon={<Star size={14} />} detail={`ACROSS ${projects.length} REPOS`} tone="lime" />
                <Metric label="VERIFIED REPOS" value={String(projects.length).padStart(2, '0')} icon={<GitCommitHorizontal size={14} />} detail="GITHUB API ↗" tone="cyan" />
                <Metric label="SKILLS CLEARED" value={String(validTopics.length).padStart(2, '0')} icon={<Layers3 size={14} />} detail="MILESTONES" tone="pink" />
              </div>
              <div className="stats-footnote">
                <span>METRIC SOURCE</span><b>SUPABASE + GITHUB API <span>●</span></b>
              </div>
            </div>
          </div>

          <div className="hero-window-footer">
            <span><span className="footer-led" /> PROFILE STATUS: ACTIVE</span>
            <span>EST. {joinedYear} <i>✦</i> VERIFIED PORTFOLIO</span>
            <span>SCROLL TO EXPLORE <ArrowDownRight size={12} /></span>
          </div>
        </section>

        <section className="skills-section" aria-labelledby="skills-heading">
          <div className="section-heading">
            <div>
              <span className="section-kicker">01 — TECH INVENTORY</span>
              <h2 id="skills-heading">Verified skills &amp; modules<span className="name-period">.</span></h2>
            </div>
            <span className="section-count">SKILL_DB <b>{String(validTopics.length).padStart(2, '0')} ENTRIES</b></span>
          </div>
          <div className="skills-window">
            <WindowTitle>STACK_INVENTORY.sys</WindowTitle>
            <div className="skills-intro">
              <span><Braces size={15} /> SKILLS VERIFIED THROUGH COMPLETED ROADMAP MILESTONES</span>
              <span>SELECTED_STACK / 2026</span>
            </div>
            <div className="inventory-grid">
              {validTopics.length > 0 ? (
                validTopics.map((topic, index) => (
                  <div key={topic.id} className={`inventory-badge badge-${tones[index % tones.length]}`}>
                    <span className="badge-topline"><span>{topic.category || 'MODULE'}</span><span>●</span></span>
                    <span className="badge-name">{topic.title}</span>
                    <span className="badge-level"><Check size={10} strokeWidth={3} /> CLEARED</span>
                  </div>
                ))
              ) : (
                <p className="p-4 font-mono text-xs opacity-70">No completed milestones recorded yet.</p>
              )}
            </div>
            <div className="inventory-footer">
              <span><i className="tiny-square square-lime" /> CORE SKILL</span>
              <span><i className="tiny-square square-cyan" /> FRAMEWORK</span>
              <span><i className="tiny-square square-pink" /> DATA SYSTEM</span>
              <span>SYNCED FROM USER_PROGRESS TABLE</span>
            </div>
          </div>
        </section>

        <section className="projects-section" aria-labelledby="projects-heading">
          <div className="section-heading">
            <div>
              <span className="section-kicker">02 — VERIFIED WORK</span>
              <h2 id="projects-heading">Proof of build<span className="name-period">.</span></h2>
            </div>
            <a href={`https://github.com/${user.github_username}?tab=repositories`} target="_blank" rel="noreferrer" className="all-projects-link">
              ALL REPOSITORIES <ArrowUpRight size={13} />
            </a>
          </div>

          {projects.length > 0 ? (
            <div className="projects-grid">
              {projects.map((project, idx) => (
                <article key={project.id} className="project-window">
                  <WindowTitle color="pink"><span>{project.repo_name}</span></WindowTitle>
                  <div className="project-browserbar">
                    <span className="browser-dots"><i /><i /><i /></span>
                    <span className="browser-url"><span>◈</span> {project.repo_url.replace(/^https?:\/\//, '')}</span>
                    <ExternalLink size={12} />
                  </div>
                  <div className="project-content">
                    <div className="project-heading">
                      <span className="project-index">PROJECT_{String(idx + 1).padStart(2, '0')}</span>
                      <span className="verified-sticker"><BadgeCheck size={12} /> VERIFIED<br />BY DEVTRACK</span>
                    </div>
                    <h3>{project.repo_name}<span className="project-cursor">_</span></h3>
                    <p className="project-description">
                      Verified submission for milestone: <strong>{project.topics?.title || 'Fullstack Track'}</strong>.
                    </p>
                    <div className="project-stack">
                      <span>{project.topics?.category || 'VERIFIED'}</span>
                      <span>{project.primary_language || 'Code'}</span>
                    </div>
                    <div className="project-stats">
                      <span className="project-language">
                        <i className={`language-dot dot-${getLanguageTone(project.primary_language)}`} />
                        {project.primary_language || 'Unknown'}
                      </span>
                      <span><Star size={13} /> {project.stars_count} <small>STARS</small></span>
                    </div>
                    <div className="project-footer">
                      <span><GitCommitHorizontal size={14} /> LAST PUSH</span>
                      <b><Clock3 size={12} /> {formatRelativeDate(project.last_commit_at)}</b>
                      <a href={project.repo_url} target="_blank" rel="noreferrer" aria-label={`View ${project.repo_name} on GitHub`}>
                        <ArrowUpRight size={16} />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="skills-window p-8 text-center font-mono text-xs">
              NO VERIFIED PROJECTS YET — COMPLETE A MILESTONE ON THE DASHBOARD TO POPULATE THIS SHOWCASE.
            </div>
          )}

          <div className="metrics-disclaimer">
            LIVE PROFILE · METRICS FETCHED DIRECTLY FROM GITHUB REST API <span>STORED IN SUPABASE POSTGRESQL</span>
          </div>
        </section>

        <footer className="portfolio-footer">
          <a href="/" className="footer-brand"><Code2 size={14} /> BACK TO DASHBOARD</a>
          <span>DEVTRACK OS <span className="footer-heart">♥</span> DYNAMIC PORTFOLIO</span>
          <a href={`https://github.com/${user.github_username}`} target="_blank" rel="noreferrer">GITHUB PROFILE <ArrowUpRight size={12} /></a>
        </footer>
      </div>
    </main>
  )
}