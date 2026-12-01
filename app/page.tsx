'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Code2,
  ExternalLink,
  FolderGit2,
  GitBranch,
  Globe2,
  LockKeyhole,
  LogOut,
  Minus,
  Plus,
  Search,
  Sparkles,
  Terminal,
  UserCheck,
  X,
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { CURRICULUM } from '@/lib/curriculum'

type TopicDB = {
  id: number
  roadmap_id: number
  parent_id: number | null
  title: string
  category: string
  est_hours: string
  description: string
  order: number
}

type ProgressDB = {
  id: number
  user_id: number
  topic_id: number
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'DONE'
}

type ProjectDB = {
  id: number
  user_id: number
  topic_id: number
  repo_name: string
  repo_url: string
  stars_count: number
  primary_language: string
  last_commit_at: string
}

type UserDB = {
  id: number
  name: string
  github_username: string
}

type GitHubRepoItem = {
  id: number
  name: string
  html_url: string
  language: string | null
  stargazers_count: number
}

type Lesson = {
  dbId: number
  id: string
  title: string
  detail: string
  state: 'done' | 'active' | 'locked'
  time: string
  tag: string
  parentId: number | null
}

const DEMO_USER: UserDB = { id: 1, name: 'Alex Putra', github_username: 'alex-dev' }

const classNames = (...values: Array<string | false | undefined>) => values.filter(Boolean).join(' ')

function WindowButtons({ onClose }: { onClose?: () => void }) {
  return (
    <div className="flex gap-1.5">
      <button type="button" aria-label="Minimize window" className="window-control"><Minus size={11} /></button>
      <button type="button" aria-label="Maximize window" className="window-control"><Plus size={11} /></button>
      <button type="button" aria-label="Close window" onClick={onClose} className="window-control window-close"><X size={12} /></button>
    </div>
  )
}

function TitleBar({ icon, children, onClose }: { icon: React.ReactNode; children: React.ReactNode; onClose?: () => void }) {
  return (
    <div className="title-bar">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="title-icon">{icon}</span>
        <span className="truncate">{children}</span>
      </div>
      <WindowButtons onClose={onClose} />
    </div>
  )
}

function SkillNode({ lesson, onSelect, compact = false }: { lesson: Lesson; onSelect: (lesson: Lesson) => void; compact?: boolean }) {
  const completed = lesson.state === 'done'
  const active = lesson.state === 'active'
  return (
    <button
      type="button"
      disabled={lesson.state === 'locked'}
      onClick={() => onSelect(lesson)}
      aria-label={`${lesson.title}, ${completed ? 'completed' : active ? 'in progress' : 'locked'}`}
      className={classNames('skill-node group', completed && 'node-done', active && 'node-active', lesson.state === 'locked' && 'node-locked', compact && 'node-compact')}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="node-tag">{lesson.tag}</span>
        <span className={classNames('node-state', completed && 'state-done', active && 'state-active', lesson.state === 'locked' && 'state-locked')}>
          {completed ? <><Check size={10} strokeWidth={3} /> CLEARED</> : active ? <><i className="blink-dot" /> IN SESSION</> : <><LockKeyhole size={10} /> LOCKED</>}
        </span>
      </span>
      <span className="mt-3 flex items-start justify-between gap-2">
        <span className="text-left">
          <span className="block text-[13px] font-bold leading-snug">{lesson.title}</span>
          <span className="mt-1.5 block max-w-[225px] text-[10px] leading-relaxed opacity-75">{lesson.detail}</span>
        </span>
        <span className="node-number">{lesson.id}</span>
      </span>
      <span className="mt-3 flex items-center justify-between border-t border-black/15 pt-2 text-[9px]">
        <span>◈ {lesson.time}</span>
        <span className="font-bold tracking-wider">{completed ? 'REVIEW / ADD REPO' : active ? 'START MODULE →' : 'AWAITING'}</span>
      </span>
    </button>
  )
}

function Roadmap({ lessons, onSelect }: { lessons: Lesson[]; onSelect: (lesson: Lesson) => void }) {
  const stages = [lessons.slice(0, 2), lessons.slice(2, 4), lessons.slice(4, 6), lessons.slice(6)]
  const stageNames = ['01 / THE BASICS', '02 / THE INTERFACE', '03 / THE ENGINE', '04 / LAUNCH']
  return (
    <div className="roadmap-scroll">
      <div className="roadmap-canvas">
        <div className="roadmap-line" aria-hidden="true" />
        {stages.map((stage, stageIndex) => (
          <section key={stageNames[stageIndex]} className={classNames('roadmap-stage', stageIndex % 2 ? 'stage-offset' : '')}>
            <div className="stage-heading"><span>{stageNames[stageIndex]}</span><span className="stage-rule" /></div>
            {stage.map((lesson, idx) => (
              <div key={lesson.id} className="node-wrap">
                <SkillNode lesson={lesson} onSelect={onSelect} />
                {!(stageIndex === stages.length - 1 && idx === stage.length - 1) && (
                  <div className="node-connector" aria-hidden="true"><span /><ArrowDown size={12} /></div>
                )}
              </div>
            ))}
          </section>
        ))}
        <div className="roadmap-end"><Sparkles size={13} /> PORTFOLIO READY <ArrowRight size={13} /></div>
      </div>
    </div>
  )
}

function VerifyDialog({
  lesson,
  lessons,
  user,
  isOAuth,
  providerToken,
  onClose,
  onSuccess,
}: {
  lesson: Lesson
  lessons: Lesson[]
  user: UserDB
  isOAuth: boolean
  providerToken: string
  onClose: () => void
  onSuccess: () => Promise<void>
}) {
  const [step, setStep] = useState<'learn' | 'verify'>('learn')
  const [checkedItems, setCheckedItems] = useState<number[]>([])
  const [url, setUrl] = useState('')
  const [repos, setRepos] = useState<GitHubRepoItem[]>([])
  const [loadingRepos, setLoadingRepos] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const moduleGuide = CURRICULUM[lesson.dbId]
  const clearedPrereqs = lessons.filter(item => item.dbId < lesson.dbId && item.state === 'done')

  useEffect(() => {
    let active = true
    async function loadUserRepos() {
      if (!user.github_username) return
      setLoadingRepos(true)
      try {
        const endpoint = providerToken
          ? 'https://api.github.com/user/repos?sort=updated&per_page=30&affiliation=owner'
          : `https://api.github.com/users/${user.github_username}/repos?sort=updated&per_page=30`

        const headers: Record<string, string> = { Accept: 'application/vnd.github.v3+json' }
        if (providerToken) headers.Authorization = `Bearer ${providerToken}`

        const res = await fetch(endpoint, { headers })
        if (res.ok && active) {
          const data: GitHubRepoItem[] = await res.json()
          setRepos(data)
        }
      } catch {
        // tetap izinkan input manual jika gagal fetch daftar repo
      } finally {
        if (active) setLoadingRepos(false)
      }
    }
    loadUserRepos()
    return () => {
      active = false
    }
  }, [user.github_username, providerToken])

  function toggleChecklist(index: number) {
    setCheckedItems(prev =>
      prev.includes(index) ? prev.filter(item => item !== index) : [...prev, index]
    )
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanUrl = url.trim()
    if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(cleanUrl)) {
      setError('Masukkan URL repo GitHub yang valid, contoh: https://github.com/username/repo')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      const res = await fetch('/api/verify-github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          topicId: lesson.dbId,
          repoUrl: cleanUrl,
          providerToken: providerToken || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Gagal memverifikasi repositori GitHub')
        setSubmitting(false)
        return
      }
      await onSuccess()
      onClose()
    } catch {
      setError('Gagal terhubung ke server API')
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="dialog-heading" className="dialog-window max-h-[90vh] overflow-y-auto">
        <TitleBar icon={step === 'learn' ? <BookOpen size={13} /> : <Terminal size={13} />} onClose={onClose}>
          DEVTRACK // {lesson.id}_{step === 'learn' ? 'LEARN_BRIEF.MD' : 'VERIFY_REPO.EXE'}
        </TitleBar>

        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">MILESTONE {lesson.id} / {lesson.tag}</p>
              <h2 id="dialog-heading" className="mt-1.5 text-xl font-black tracking-tight">{lesson.title}</h2>
            </div>
            <span className="modal-badge">
              <Activity size={12} /> {submitting ? 'VERIFYING' : lesson.time}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 border-b border-white/10 pb-4 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => setStep('learn')}
              className={classNames(
                'flex items-center justify-center gap-2 border px-3 py-2 font-bold tracking-wider transition',
                step === 'learn'
                  ? 'border-cyan-400 bg-cyan-400/15 text-cyan-300'
                  : 'border-white/10 bg-white/5 text-muted-foreground hover:text-white'
              )}
            >
              <BookOpen size={13} /> 01. LEARN &amp; BRIEF
            </button>
            <button
              type="button"
              onClick={() => setStep('verify')}
              className={classNames(
                'flex items-center justify-center gap-2 border px-3 py-2 font-bold tracking-wider transition',
                step === 'verify'
                  ? 'border-lime-400 bg-lime-400/15 text-lime-300'
                  : 'border-white/10 bg-white/5 text-muted-foreground hover:text-white'
              )}
            >
              <Terminal size={13} /> 02. SUBMIT &amp; VERIFY
            </button>
          </div>

          {step === 'learn' && moduleGuide ? (
            <div className="mt-4 space-y-5">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[.16em] text-cyan-300">
                  01 // CORE CONCEPTS TO MASTER
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                  {moduleGuide.concepts.map(concept => (
                    <li key={concept} className="flex items-start gap-2">
                      <span className="mt-0.5 text-cyan-400">▸</span>
                      <span>{concept}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-mono text-[10px] font-bold tracking-[.16em] text-cyan-300">
                  02 // CURATED STUDY RESOURCES
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {moduleGuide.resources.map(res => (
                    <a
                      key={res.url}
                      href={res.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-2 border border-white/15 bg-black/30 px-3 py-2.5 text-xs transition hover:border-cyan-400/70"
                    >
                      <span className="min-w-0">
                        <b className="block truncate text-white">{res.title}</b>
                        <small className="font-mono text-[10px] text-muted-foreground">{res.source}</small>
                      </span>
                      <ExternalLink size={13} className="shrink-0 text-cyan-400" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="border border-lime-400/35 bg-lime-400/5 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[10px] font-bold tracking-[.16em] text-lime-300">
                    03 // PROJECT MISSION BRIEF
                  </p>
                  <span className="border border-lime-400/40 bg-black/40 px-2 py-0.5 font-mono text-[10px] text-lime-300">
                    REQUIRED CODE: {moduleGuide.requiredLanguages.join(' / ')}
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-bold text-white">{moduleGuide.projectBrief.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {moduleGuide.projectBrief.summary}
                </p>

                <div className="mt-3 space-y-2">
                  {moduleGuide.projectBrief.checklist.map((item, idx) => {
                    const checked = checkedItems.includes(idx)
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleChecklist(idx)}
                        className="flex w-full items-start gap-2.5 text-left text-xs text-muted-foreground hover:text-white"
                      >
                        <span
                          className={classNames(
                            'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border font-mono text-[10px]',
                            checked ? 'border-lime-400 bg-lime-400 text-black' : 'border-white/30 bg-black/40'
                          )}
                        >
                          {checked && <Check size={10} strokeWidth={3} />}
                        </span>
                        <span className={checked ? 'line-through opacity-60' : ''}>{item}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="font-mono text-[10px] text-muted-foreground">
                  PUSH PROJECT KE GITHUB, LALU VERIFIKASI REPO
                </span>
                <button
                  type="button"
                  onClick={() => setStep('verify')}
                  className="bevel-button submit-button"
                >
                  LANJUT VERIFIKASI REPO <ArrowRight size={13} />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-4">
              <p className="max-w-lg text-xs leading-relaxed text-muted-foreground">
                Pilih repositori GitHub milik <b>@{user.github_username}</b> yang berisi proyek untuk modul ini.
                {moduleGuide && (
                  <> Sistem akan memverifikasi kepemilikan akun dan keberadaan kode <b>{moduleGuide.requiredLanguages.join(' / ')}</b>.</>
                )}
              </p>

              {clearedPrereqs.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {clearedPrereqs.slice(-3).map(prereq => (
                    <span key={prereq.id} className="prereq-tag"><Check size={11} /> {prereq.title.toUpperCase()} CLEARED</span>
                  ))}
                </div>
              )}

              {repos.length > 0 && (
                <div className="mt-4">
                  <label htmlFor="repo-picker" className="block text-[10px] font-bold tracking-[.16em]">
                    PILIH REPO DARI @{user.github_username.toUpperCase()} {loadingRepos ? '(LOADING...)' : ''}
                  </label>
                  <div className="sunken-input mt-1.5 px-2">
                    <select
                      id="repo-picker"
                      value={url}
                      onChange={e => {
                        setUrl(e.target.value)
                        setError('')
                      }}
                      className="w-full bg-transparent py-2.5 font-mono text-xs outline-none"
                    >
                      <option value="" className="bg-zinc-900 text-white">-- Pilih repositori GitHub kamu --</option>
                      {repos.map(repo => (
                        <option key={repo.id} value={repo.html_url} className="bg-zinc-900 text-white">
                          {repo.name} ({repo.language || 'Code'} · ★ {repo.stargazers_count})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <label htmlFor="github-url" className="mt-4 block text-[10px] font-bold tracking-[.16em]">
                ATAU TEMPEL GITHUB REPOSITORY URL <span className="text-[var(--pink)]">*</span>
              </label>
              <div className="sunken-input mt-1.5 flex items-center gap-2">
                <span className="text-muted-foreground">↗</span>
                <input
                  id="github-url"
                  type="url"
                  required
                  disabled={submitting}
                  value={url}
                  onChange={event => { setUrl(event.target.value); setError('') }}
                  placeholder={`https://github.com/${user.github_username}/project`}
                  className="min-w-0 flex-1 bg-transparent py-2.5 font-mono text-xs outline-none placeholder:text-muted-foreground/60"
                />
              </div>
              {error && <p role="alert" className="mt-2 text-xs text-[var(--pink)]">{error}</p>}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep('learn')}
                  className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground hover:text-white"
                >
                  <ArrowLeft size={13} /> KEMBALI KE MATERI
                </button>
                <button className="bevel-button submit-button" type="submit" disabled={submitting}>
                  {submitting ? 'VERIFYING...' : 'VERIFY_REPO.EXE'} <ArrowRight size={13} />
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  )
}

function AuthDialog({
  currentUser,
  isOAuth,
  onClose,
  onGitHubLogin,
  onSignOut,
}: {
  currentUser: UserDB
  isOAuth: boolean
  onClose: () => void
  onGitHubLogin: () => Promise<void>
  onSignOut: () => Promise<void>
}) {
  const [redirecting, setRedirecting] = useState(false)

  async function handleOAuth() {
    setRedirecting(true)
    await onGitHubLogin()
  }

  return (
    <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <section role="dialog" aria-modal="true" className="dialog-window">
        <TitleBar icon={<UserCheck size={13} />} onClose={onClose}>GITHUB_OAUTH.EXE // IDENTITY</TitleBar>
        <div className="p-5 sm:p-6">
          <p className="eyebrow">
            STATUS: {isOAuth ? `AUTHENTICATED AS @${currentUser.github_username.toUpperCase()}` : 'DEMO PREVIEW MODE'}
          </p>
          <h2 className="mt-2 text-xl font-black tracking-tight">
            {isOAuth ? 'Akun GitHub Terhubung' : 'Hubungkan Akun GitHub Kamu'}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {isOAuth
              ? 'Identitas GitHub kamu sudah terverifikasi lewat OAuth. Semua repositori publik kamu otomatis dimuat saat verifikasi milestone.'
              : 'Login pakai GitHub OAuth buat memverifikasi kepemilikan akun, memuat daftar repositori asli, dan membuat halaman portofolio publik otomatis.'}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            {isOAuth ? (
              <button
                type="button"
                onClick={async () => {
                  await onSignOut()
                  onClose()
                }}
                className="bevel-button resume-button"
              >
                <LogOut size={14} /> SIGN OUT / GANTI AKUN
              </button>
            ) : (
              <button
                type="button"
                disabled={redirecting}
                onClick={handleOAuth}
                className="bevel-button submit-button w-full justify-center"
              >
                <GitBranch size={15} />
                {redirecting ? 'MENGALIHKAN KE GITHUB...' : 'LOGIN WITH GITHUB OAUTH'}
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

function Taskbar({
  progress,
  activeTab,
  setActiveTab,
  user,
  isOAuth,
  completedCount,
  onOpenAuth,
  onQuickGitHubLogin,
}: {
  progress: number
  activeTab: string
  setActiveTab: (tab: string) => void
  user: UserDB
  isOAuth: boolean
  completedCount: number
  onOpenAuth: () => void
  onQuickGitHubLogin: () => void
}) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <Terminal size={14} /> },
    { id: 'portfolio', label: 'My Portfolio', icon: <FolderGit2 size={14} /> },
    { id: 'explore', label: 'Explore', icon: <Globe2 size={14} /> },
  ]
  const initials = user.name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <header className="taskbar">
      <a href="#home" className="brand" aria-label="DevTrack home">
        <span className="brand-icon"><Code2 size={18} /></span>
        <span>
          <span className="brand-name">DevTrack<span className="brand-dot">.</span></span>
          <span className="brand-exe">SKILL OS // v2.04</span>
        </span>
      </a>
      <nav className="nav-tabs" aria-label="Main navigation">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={classNames('nav-tab', activeTab === item.id && 'nav-tab-active')}
          >
            {item.icon}<span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="taskbar-progress">
        <div className="flex items-center justify-between gap-3">
          <span className="progress-label">TRACK PROGRESS</span>
          <span className="progress-value">{progress}% <span>COMPLETE</span></span>
        </div>
        <div className="progress-segments" role="progressbar" aria-label="Learning roadmap completion" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          {Array.from({ length: 20 }, (_, index) => (
            <span key={index} className={index < Math.round(progress / 5) ? 'segment-filled' : ''} />
          ))}
        </div>
      </div>

      {!isOAuth ? (
        <button type="button" onClick={onQuickGitHubLogin} className="bevel-button submit-button text-xs">
          <GitBranch size={13} /> LOGIN GITHUB
        </button>
      ) : (
        <button type="button" onClick={onOpenAuth} className="user-badge" aria-label="Account settings">
          <span className="user-avatar">{initials || 'GH'}</span>
          <span className="user-copy">
            <b>{user.name.toUpperCase()}</b>
            <span>@{user.github_username} · LVL 0{completedCount + 1}</span>
          </span>
          <ChevronDown size={13} />
        </button>
      )}
    </header>
  )
}

export default function Page() {
  const [user, setUser] = useState<UserDB>(DEMO_USER)
  const [isOAuth, setIsOAuth] = useState(false)
  const [authReady, setAuthReady] = useState(false)
  const [providerToken, setProviderToken] = useState('')
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [projects, setProjects] = useState<ProjectDB[]>([])
  const [roadmapTitle, setRoadmapTitle] = useState('Fullstack Web Development')
  const [roadmapDesc, setRoadmapDesc] = useState('A from-zero-to-shipped learning path.')
  const [loading, setLoading] = useState(true)
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [search, setSearch] = useState('')

  const syncOAuthUser = useCallback(async (ghUsername: string, fullName: string, token: string) => {
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: fullName, githubUsername: ghUsername }),
      })
      const data = await res.json()
      if (res.ok && data.user) {
        setUser(data.user)
        setIsOAuth(true)
        setProviderToken(token)
      }
    } catch {
      // fallback jika gagal sync
    }
  }, [])

  useEffect(() => {
    let mounted = true

    async function initAuth() {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        const meta = session.user.user_metadata || {}
        const ghUser = meta.user_name || meta.preferred_username
        const fullName = meta.full_name || meta.name || ghUser
        if (ghUser) {
          await syncOAuthUser(ghUser, fullName, session.provider_token || '')
        }
      }
      if (mounted) setAuthReady(true)
    }

    initAuth()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'INITIAL_SESSION') return
      if (session?.user) {
        const meta = session.user.user_metadata || {}
        const ghUser = meta.user_name || meta.preferred_username
        const fullName = meta.full_name || meta.name || ghUser
        if (ghUser) {
          await syncOAuthUser(ghUser, fullName, session.provider_token || '')
        }
      } else {
        setUser(DEMO_USER)
        setIsOAuth(false)
        setProviderToken('')
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [syncOAuthUser])

  const fetchRoadmapData = useCallback(async (targetUserId: number, signal?: AbortSignal) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/roadmap?userId=${targetUserId}`, {
        cache: 'no-store',
        signal,
      })
      const data = await res.json()
      if (signal?.aborted) return

      if (data.roadmap) {
        setRoadmapTitle(data.roadmap.title)
        setRoadmapDesc(data.roadmap.description)
      }

      const progressMap = new Map<number, ProgressDB['status']>()
      ;(data.progress || []).forEach((p: ProgressDB) => {
        progressMap.set(p.topic_id, p.status)
      })

      const mappedLessons: Lesson[] = (data.topics || []).map((topic: TopicDB, idx: number) => {
        const ownStatus = progressMap.get(topic.id)
        const parentStatus = topic.parent_id ? progressMap.get(topic.parent_id) : 'DONE'

        let state: Lesson['state'] = 'locked'
        if (ownStatus === 'DONE') {
          state = 'done'
        } else if (ownStatus === 'IN_PROGRESS' || topic.parent_id === null || parentStatus === 'DONE') {
          state = 'active'
        }

        return {
          dbId: topic.id,
          id: String(idx + 1).padStart(2, '0'),
          title: topic.title,
          detail: topic.description,
          state,
          time: topic.est_hours || '4 HRS',
          tag: topic.category || 'MODULE',
          parentId: topic.parent_id,
        }
      })

      setLessons(mappedLessons)
      setProjects(data.projects || [])
    } catch (err) {
      if ((err as Error).name === 'AbortError') return
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!authReady) return
    const controller = new AbortController()
    fetchRoadmapData(user.id, controller.signal)
    return () => controller.abort()
  }, [authReady, user.id, fetchRoadmapData])

  async function handleGitHubLogin() {
    await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        scopes: 'read:user public_repo',
        redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
      },
    })
  }

  async function handleSignOut() {
    await supabase.auth.signOut()
    setUser(DEMO_USER)
    setIsOAuth(false)
    setProviderToken('')
  }

  const completedCount = lessons.filter(lesson => lesson.state === 'done').length
  const progress = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0
  const activeLesson = lessons.find(lesson => lesson.state === 'active')

  return (
    <main id="home" className="desktop-shell min-h-screen">
      <Taskbar
        progress={progress}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        isOAuth={isOAuth}
        completedCount={completedCount}
        onOpenAuth={() => setShowAuthModal(true)}
        onQuickGitHubLogin={handleGitHubLogin}
      />
      <div className="workspace">
        <section className="welcome-row">
          <div>
            <div className="eyebrow">
              <span className="live-pulse" /> {isOAuth ? 'OAUTH VERIFIED SESSION' : 'DEMO PREVIEW SESSION'} <span className="eyebrow-divider">/</span> @{user.github_username.toUpperCase()}
            </div>
            <h1>
              {activeTab === 'dashboard' ? <>Your next level<span className="heading-punct">.</span></> : activeTab === 'portfolio' ? <>Built by you<span className="heading-punct">.</span></> : <>Find your path<span className="heading-punct">.</span></>}
            </h1>
            <p className="welcome-subtitle">
              {activeTab === 'dashboard' ? <>You&apos;re building something good. <span>Keep your momentum.</span></> : activeTab === 'portfolio' ? 'Your work, your progress, your developer story — all in one place.' : 'Pick a track. Follow your curiosity. Make something real.'}
            </p>
          </div>
          <div className="date-widget">
            <span className="date-icon">◷</span>
            <span><span className="date-label">GITHUB OAUTH</span><b>{isOAuth ? 'VERIFIED' : 'GUEST'} <span>●</span></b></span>
          </div>
        </section>

        <div className="dashboard-grid">
          <section className="window-panel roadmap-panel">
            <TitleBar icon={<Terminal size={13} />}>LEARNING_PATH.exe <span className="title-meta">— {roadmapTitle.toUpperCase()}</span></TitleBar>
            <div className="panel-toolbar">
              <span><i className="toolbar-dot" /> ROADMAP VIEW <span className="toolbar-slash">/</span> <b>{lessons.length} MILESTONES</b></span>
              <a href={`/p/${user.github_username}`} target="_blank" rel="noreferrer" className="toolbar-action">
                <ExternalLink size={13} /> PUBLIC PORTFOLIO
              </a>
            </div>
            <div className="roadmap-header">
              <div>
                <span className="roadmap-overline">YOUR CURRENT TRACK</span>
                <h2>{roadmapTitle}</h2>
                <p>{roadmapDesc}</p>
              </div>
              <div className="track-count">
                <b>{String(completedCount).padStart(2, '0')}<span> / {String(lessons.length).padStart(2, '0')}</span></b>
                <small>MILESTONES</small>
              </div>
            </div>
            {loading ? (
              <div className="p-10 text-center font-mono text-xs opacity-70">LOADING_ROADMAP_FROM_SUPABASE.EXE...</div>
            ) : (
              <Roadmap lessons={lessons} onSelect={setSelectedLesson} />
            )}
            <footer className="roadmap-footer">
              <span><i className="legend-dot legend-complete" /> COMPLETED</span>
              <span><i className="legend-dot legend-current" /> IN PROGRESS</span>
              <span><i className="legend-dot legend-locked" /> LOCKED</span>
              <span className="footer-hint">CLICK AN UNLOCKED NODE TO STUDY &amp; VERIFY <ArrowRight size={11} /></span>
            </footer>
          </section>

          <aside className="side-column">
            <section className="window-panel next-panel">
              <TitleBar icon={<Activity size={13} />}>CURRENT_SESSION.log</TitleBar>
              <div className="session-body">
                <div className="session-chip">
                  <span className="blink-dot" /> IN PROGRESS <span className="chip-divider">/</span> MODULE {activeLesson?.id ?? 'DONE'}
                </div>
                <h2>{activeLesson?.title ?? 'All milestones cleared'}</h2>
                <p>{activeLesson?.detail ?? 'Your roadmap is complete. Time to share your live portfolio.'}</p>
                <div className="session-meta">
                  <span>EST. TIME</span><b>{activeLesson?.time ?? '—'}</b>
                  <span>VERIFIED REPOS</span><b className="streak">{String(projects.length).padStart(2, '0')} REPOS <span>↗</span></b>
                </div>
                <button
                  className="bevel-button resume-button"
                  onClick={() => activeLesson ? setSelectedLesson(activeLesson) : window.open(`/p/${user.github_username}`, '_blank')}
                >
                  {activeLesson ? 'OPEN MODULE & BRIEF' : 'OPEN PUBLIC PORTFOLIO'} <ArrowRight size={14} />
                </button>
              </div>
            </section>

            <section className="window-panel activity-panel">
              <TitleBar icon={<Activity size={13} />}>RECENT_ACTIVITY.log</TitleBar>
              <div className="activity-list">
                {projects.length > 0 ? (
                  projects.slice(-2).reverse().map(proj => (
                    <div key={proj.id} className="activity-item">
                      <span className="activity-icon repo-activity"><FolderGit2 size={13} /></span>
                      <span>
                        <b>{proj.repo_name} verified</b>
                        <small>{proj.primary_language} · ★ {proj.stars_count}</small>
                      </span>
                      <span className="activity-xp">+120 XP</span>
                    </div>
                  ))
                ) : (
                  <div className="activity-item">
                    <span className="activity-icon done-activity"><Check size={13} /></span>
                    <span>
                      <b>{completedCount} foundations cleared</b>
                      <small>Ready for GitHub repo verification</small>
                    </span>
                    <span className="activity-xp">+{completedCount * 80} XP</span>
                  </div>
                )}
                <div className="activity-total">
                  <span>TOTAL SCORE</span>
                  <b>+{completedCount * 80 + projects.length * 120} <small>XP</small></b>
                  <span className="xp-spark">▂ ▄ ▃ ▆ ▅ ▇</span>
                </div>
              </div>
            </section>

            <section className="tip-panel">
              <div className="tip-icon"><Sparkles size={15} /></div>
              <div>
                <span className="eyebrow">PUBLIC URL / LIVE</span>
                <p>Share <span>/p/{user.github_username}</span> anytime.</p>
              </div>
              <a href={`/p/${user.github_username}`} target="_blank" rel="noreferrer" aria-label="Open public portfolio">
                <ArrowRight size={14} className="text-muted-foreground" />
              </a>
            </section>
          </aside>
        </div>

        <div className="bottom-strip">
          <span><span className="status-light" /> ALL SYSTEMS OPERATIONAL</span>
          <span>DEVTRACK OS <span className="bottom-sep">/</span> GITHUB OAUTH + SUPABASE</span>
          <span>MADE FOR THE LONG GAME <span className="bottom-heart">♥</span></span>
        </div>
      </div>

      {activeTab === 'portfolio' && (
        <div className="tab-overlay">
          <section className="window-panel portfolio-window">
            <TitleBar icon={<FolderGit2 size={13} />} onClose={() => setActiveTab('dashboard')}>PORTFOLIO.EXE</TitleBar>
            <div className="tab-window-body">
              <div className="eyebrow">YOUR DEVELOPER PROFILE (@{user.github_username})</div>
              <h2>A work in progress.<span className="heading-punct">_</span></h2>
              <p>Projects you verify on your roadmap are saved in PostgreSQL and displayed live on your public portfolio page.</p>
              <div className="portfolio-stats">
                <span><b>{completedCount}</b><small>SKILLS CLEARED</small></span>
                <span><b>{projects.length}</b><small>REPOS LINKED</small></span>
                <span><b>{projects.reduce((acc, item) => acc + (item.stars_count || 0), 0)}</b><small>GITHUB STARS</small></span>
              </div>
              {projects.length > 0 ? (
                projects.map(project => (
                  <a className="repo-row" href={project.repo_url} target="_blank" rel="noreferrer" key={project.id}>
                    <FolderGit2 size={15} />
                    <span>
                      <b>{project.repo_name} ({project.primary_language})</b>
                      <small>{project.repo_url} · ★ {project.stars_count}</small>
                    </span>
                    <ExternalLink size={13} />
                  </a>
                ))
              ) : (
                <div className="empty-project">
                  <Code2 size={24} />
                  <span>NO REPOSITORIES YET</span>
                  <small>Click an active roadmap milestone to study the brief and verify your first GitHub repo.</small>
                </div>
              )}
              <div className="mt-4 flex flex-wrap gap-3">
                <a href={`/p/${user.github_username}`} target="_blank" rel="noreferrer" className="bevel-button submit-button">
                  OPEN PUBLIC PAGE (/p/{user.github_username}) <ExternalLink size={14} />
                </a>
                <button className="bevel-button resume-button" onClick={() => setActiveTab('dashboard')}>
                  BACK TO DASHBOARD <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'explore' && (
        <div className="tab-overlay">
          <section className="window-panel portfolio-window">
            <TitleBar icon={<Globe2 size={13} />} onClose={() => setActiveTab('dashboard')}>EXPLORE_PATHS.exe</TitleBar>
            <div className="tab-window-body">
              <div className="eyebrow">THE DEVTRACK CATALOG</div>
              <h2>Choose your next path<span className="heading-punct">.</span></h2>
              <p>Curated roadmaps built around real skills and real projects.</p>
              <label className="sunken-input mt-5 flex items-center gap-2 px-3">
                <Search size={14} />
                <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search learning paths..." className="min-w-0 flex-1 bg-transparent py-2.5 font-mono text-xs outline-none" />
              </label>
              <div className="explore-list">
                {[
                  { title: 'Fullstack Web Development', meta: '7 MILESTONES · 35.5 HOURS', active: true },
                  { title: 'Frontend UI Engineering', meta: '6 MILESTONES · 24 HOURS', active: false },
                  { title: 'Backend & Cloud Systems', meta: '8 MILESTONES · 42 HOURS', active: false },
                  { title: 'TypeScript Deep Dive', meta: '5 MILESTONES · 18 HOURS', active: false },
                ]
                  .filter(item => item.title.toLowerCase().includes(search.toLowerCase()))
                  .map((item, index) => (
                    <div className="explore-row" key={item.title}>
                      <span className="explore-index">0{index + 1}</span>
                      <span className="flex-1"><b>{item.title}</b><small>{item.meta}</small></span>
                      <span className={classNames('explore-status', item.active ? 'explore-current' : '')}>{item.active ? 'YOUR TRACK' : 'COMING SOON'}</span>
                    </div>
                  ))}
              </div>
              <button className="bevel-button resume-button" onClick={() => setActiveTab('dashboard')}>BACK TO DASHBOARD <ArrowRight size={14} /></button>
            </div>
          </section>
        </div>
      )}

      {selectedLesson && (
        <VerifyDialog
          lesson={selectedLesson}
          lessons={lessons}
          user={user}
          isOAuth={isOAuth}
          providerToken={providerToken}
          onClose={() => setSelectedLesson(null)}
          onSuccess={() => fetchRoadmapData(user.id)}
        />
      )}

      {showAuthModal && (
        <AuthDialog
          currentUser={user}
          isOAuth={isOAuth}
          onClose={() => setShowAuthModal(false)}
          onGitHubLogin={handleGitHubLogin}
          onSignOut={handleSignOut}
        />
      )}

      <div className="mobile-dock">
        <button onClick={() => setActiveTab('dashboard')} className={activeTab === 'dashboard' ? 'dock-active' : ''}><Terminal size={16} /><span>HOME</span></button>
        <button onClick={() => setActiveTab('portfolio')} className={activeTab === 'portfolio' ? 'dock-active' : ''}><FolderGit2 size={16} /><span>WORK</span></button>
        <button onClick={() => setActiveTab('explore')} className={activeTab === 'explore' ? 'dock-active' : ''}><Globe2 size={16} /><span>EXPLORE</span></button>
      </div>
    </main>
  )
}