import { useState, useEffect, useCallback } from 'react'
import {
  Users,
  Eye,
  Clock,
  Activity,
  RefreshCw,
  UserCheck,
  Globe,
  ChevronRight,
  X,
  ArrowLeft,
} from 'lucide-react'

const API_BASE = '/api/admin/analytics'
const DIRECT_API = 'https://uandwelabs-backend.vercel.app/api/admin/analytics'

function formatDuration(ms) {
  const totalSec = Math.max(0, Math.round((Number(ms) || 0) / 1000))
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return m > 0 ? `${m}m ${s}s` : `${s}s`
}

function formatTime(iso) {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

async function fetchAdminAnalytics(path, passcode) {
  const isLocal =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  const bases = [API_BASE]
  if (isLocal) bases.push('http://localhost:5001/api/admin/analytics')
  if (!bases.includes(DIRECT_API)) bases.push(DIRECT_API)

  for (const base of bases) {
    try {
      const res = await fetch(`${base}${path}`, {
        cache: 'no-store',
        headers: {
          Accept: 'application/json',
          'x-admin-passcode': passcode || 'uandwe2026',
        },
      })
      if (!res.ok) continue
      const json = await res.json()
      if (json.success) return json
    } catch {}
  }
  return null
}

export default function AnalyticsDashboard({ passcode = 'uandwe2026', onBack }) {
  const [range, setRange] = useState('7d')
  const [tab, setTab] = useState('pages')
  const [loading, setLoading] = useState(true)
  const [overview, setOverview] = useState(null)
  const [pages, setPages] = useState([])
  const [sessions, setSessions] = useState([])
  const [visitors, setVisitors] = useState([])
  const [users, setUsers] = useState([])
  const [selectedUserActivity, setSelectedUserActivity] = useState(null)
  const [loadingUser, setLoadingUser] = useState(false)
  const [selectedSessionFlow, setSelectedSessionFlow] = useState(null)
  const [loadingSession, setLoadingSession] = useState(false)

  const getDateQuery = useCallback(() => {
    if (range === 'all') return ''
    const now = new Date()
    const msMap = { '24h': 86400000, '7d': 7 * 86400000, '30d': 30 * 86400000 }
    const start = new Date(now.getTime() - (msMap[range] || 7 * 86400000)).toISOString()
    return `?startDate=${encodeURIComponent(start)}`
  }, [range])

  const loadAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    const q = getDateQuery()
    const [ov, pg, ss, vs, us] = await Promise.all([
      fetchAdminAnalytics(`/overview${q}`, passcode),
      fetchAdminAnalytics(`/pages${q}`, passcode),
      fetchAdminAnalytics(`/sessions${q}`, passcode),
      fetchAdminAnalytics(`/visitors${q}`, passcode),
      fetchAdminAnalytics(`/users`, passcode),
    ])
    if (ov?.overview) setOverview(ov.overview)
    if (pg?.pages) setPages(pg.pages)
    if (ss?.sessions) setSessions(ss.sessions)
    if (vs?.visitors) setVisitors(vs.visitors)
    if (us?.users) setUsers(us.users)
    if (!silent) setLoading(false)
  }, [getDateQuery, passcode])

  useEffect(() => {
    loadAll(false)

    // Auto-refresh silently every 5s while tab is visible so Neo4j changes reflect automatically
    const interval = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        loadAll(true)
      }
    }, 5000)

    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        loadAll(true)
      }
    }
    window.addEventListener('focus', onVisible)
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      clearInterval(interval)
      window.removeEventListener('focus', onVisible)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [loadAll])

  const openUserTimeline = async (userId) => {
    setLoadingUser(true)
    const res = await fetchAdminAnalytics(`/users/${encodeURIComponent(userId)}/activity`, passcode)
    setSelectedUserActivity(res)
    setLoadingUser(false)
  }

  const openSessionFlow = async (sessionId) => {
    setLoadingSession(true)
    const res = await fetchAdminAnalytics(`/sessions/${encodeURIComponent(sessionId)}`, passcode)
    setSelectedSessionFlow(res)
    setLoadingSession(false)
  }

  const cards = [
    {
      label: 'Unique Visitors',
      value: overview?.uniqueVisitors ?? 0,
      icon: Users,
      accent: 'bg-indigo-50 text-indigo-600',
      sub: `${overview?.newVisitors ?? 0} new • ${overview?.returningVisitors ?? 0} returning`,
    },
    {
      label: 'Total Sessions',
      value: overview?.totalSessions ?? 0,
      icon: Globe,
      accent: 'bg-emerald-50 text-emerald-600',
      sub: `${overview?.loggedInUsers ?? 0} logged-in users`,
    },
    {
      label: 'Total Page Views',
      value: overview?.totalPageViews ?? 0,
      icon: Eye,
      accent: 'bg-amber-50 text-amber-600',
      sub: 'Across all pages',
    },
    {
      label: 'Avg Session Duration',
      value: formatDuration(overview?.avgSessionDurationMs),
      icon: Clock,
      accent: 'bg-sky-50 text-sky-600',
      sub: `Est. active: ${formatDuration(overview?.avgActiveTimeMs)}`,
    },
  ]

  const maxViews = Math.max(1, ...pages.map((p) => p.views || 0))

  return (
    <div className="flex-1 overflow-y-auto bg-slate-100/80">
      {/* Top Header Bar */}
      <div className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-4 sm:px-6 py-3 sm:py-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="flex items-center gap-2.5 shrink-0">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer shadow-xs"
                >
                  <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                  <span>Back</span>
                </button>
              )}
              <img
                src="https://res.cloudinary.com/fukpn05e/image/upload/v1795773856/uandwelabs/cms/uandwe_logo_1795773854042.png"
                alt="UandWe Labs"
                onError={(e) => { e.currentTarget.src = '/logo.webp' }}
                className="h-9 sm:h-11 w-auto object-contain drop-shadow-xs"
              />
              <span className="text-sm sm:text-base font-semibold tracking-[-0.01em] uppercase text-slate-900 whitespace-nowrap">
                UANDWE LABS
              </span>
            </div>
            <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block shrink-0" />
            <div className="min-w-0">
              <h2 className="text-sm sm:text-lg font-bold tracking-tight text-slate-900 truncate">
                Website Analytics &amp; User Activity
              </h2>
              <p className="text-[11px] text-slate-500">
                Active time is estimated from tab visibility &amp; user interaction
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {['24h', '7d', '30d', 'all'].map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                    range === r ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {r === 'all' ? 'All Time' : r.toUpperCase()}
                </button>
              ))}
            </div>
            <button
              onClick={() => loadAll(false)}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer shadow-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-4 sm:space-y-6 p-4 sm:p-6">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => {
            const Icon = c.icon
            return (
              <div key={c.label} className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{c.label}</span>
                  <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${c.accent}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{c.value}</div>
                <div className="mt-1.5 text-xs text-slate-500">{c.sub}</div>
              </div>
            )
          })}
        </div>

        {/* Pill Sub-tabs */}
        <div className="inline-flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
          {[
            { id: 'pages', label: `Pages (${pages.length})` },
            { id: 'sessions', label: `Sessions (${sessions.length})` },
            { id: 'visitors', label: `Visitors (${visitors.length})` },
            { id: 'users', label: `Authenticated Users (${users.length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                tab === t.id ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200/90 bg-white text-slate-800 shadow-xs">
          {tab === 'pages' && (
            <table className="w-full text-left text-xs text-slate-800">
              <thead className="bg-slate-50 text-slate-600 font-semibold">
                <tr>
                  <th className="px-4 py-3">Page Path</th>
                  <th className="px-4 py-3">Views</th>
                  <th className="px-4 py-3">Unique Visitors</th>
                  <th className="px-4 py-3">Avg Duration</th>
                  <th className="px-4 py-3">Est. Active Time</th>
                  <th className="px-4 py-3" title="First page opened when visiting">Landed Here</th>
                  <th className="px-4 py-3" title="Last page visited before leaving">Left From Here</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pages.map((p) => (
                  <tr key={p.path} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{p.path}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="w-6 font-semibold text-slate-900">{p.views}</span>
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-slate-900"
                            style={{ width: `${Math.round(((p.views || 0) / maxViews) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{p.uniqueVisitors}</td>
                    <td className="px-4 py-3">{formatDuration(p.avgDurationMs)}</td>
                    <td className="px-4 py-3">{formatDuration(p.avgActiveTimeMs)}</td>
                    <td className="px-4 py-3">{p.entries}</td>
                    <td className="px-4 py-3">{p.exits}</td>
                  </tr>
                ))}
                {pages.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No page views recorded yet.</td></tr>
                )}
              </tbody>
            </table>
          )}

          {tab === 'sessions' && (
            <table className="w-full text-left text-xs text-slate-800">
              <thead className="bg-slate-50 text-slate-600 font-semibold">
                <tr>
                  <th className="px-4 py-3">Session</th>
                  <th className="px-4 py-3">User / Visitor</th>
                  <th className="px-4 py-3">Entry → Exit</th>
                  <th className="px-4 py-3">Views</th>
                  <th className="px-4 py-3">Duration (Active)</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Page Flow</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sessions.map((s) => (
                  <tr key={s.sessionId} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-600">{s.sessionId.slice(0, 18)}…</td>
                    <td className="px-4 py-3">
                      {s.userEmail ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <UserCheck className="h-3.5 w-3.5" /> {s.userEmail}
                        </span>
                      ) : (
                        <span className="text-slate-500">Anon ({s.visitorId?.slice(0, 12)}…)</span>
                      )}
                    </td>
                    <td className="px-4 py-3">{s.entryPage} → {s.exitPage}</td>
                    <td className="px-4 py-3">{s.totalPageViews}</td>
                    <td className="px-4 py-3">{formatDuration(s.durationMs)} ({formatDuration(s.activeTimeMs)})</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${s.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => openSessionFlow(s.sessionId)}
                        className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-slate-700 cursor-pointer"
                      >
                        <Activity className="h-3 w-3" /> View <ChevronRight className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                ))}
                {sessions.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No sessions recorded yet.</td></tr>
                )}
              </tbody>
            </table>
          )}

          {tab === 'visitors' && (
            <table className="w-full text-left text-xs text-slate-800">
              <thead className="bg-slate-50 text-slate-600 font-semibold">
                <tr>
                  <th className="px-4 py-3">Visitor ID</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Sessions</th>
                  <th className="px-4 py-3">Browser</th>
                  <th className="px-4 py-3">First Visit</th>
                  <th className="px-4 py-3">Last Visit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visitors.map((v) => (
                  <tr key={v.visitorId} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-[11px]">{v.visitorId}</td>
                    <td className="px-4 py-3">{v.isReturning ? 'Returning' : 'New'}</td>
                    <td className="px-4 py-3">{v.totalSessions}</td>
                    <td className="px-4 py-3">{v.userAgentFamily}</td>
                    <td className="px-4 py-3">{formatTime(v.firstVisitAt)}</td>
                    <td className="px-4 py-3">{formatTime(v.lastVisitAt)}</td>
                  </tr>
                ))}
                {visitors.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No visitors recorded yet.</td></tr>
                )}
              </tbody>
            </table>
          )}

          {tab === 'users' && (
            <table className="w-full text-left text-xs text-slate-800">
              <thead className="bg-slate-50 text-slate-600 font-semibold">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Logins</th>
                  <th className="px-4 py-3">Tracked Sessions</th>
                  <th className="px-4 py-3">Est. Active Time</th>
                  <th className="px-4 py-3">Timeline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{u.name || '—'}</div>
                      <div className="text-slate-500">{u.email}</div>
                    </td>
                    <td className="px-4 py-3">{u.selectedProduct || '—'}</td>
                    <td className="px-4 py-3">{u.totalLogins}</td>
                    <td className="px-4 py-3">{u.sessionCount}</td>
                    <td className="px-4 py-3">{formatDuration(u.totalActiveMs)}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => openUserTimeline(u.id)}
                        className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-slate-700"
                      >
                        <Activity className="h-3 w-3" /> View <ChevronRight className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No authenticated users found.</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Session Page Flow Modal */}
      {(selectedSessionFlow || loadingSession) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl text-slate-800">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {loadingSession ? 'Loading Session Flow…' : 'Session Page Flow'}
                </h3>
                {!loadingSession && selectedSessionFlow?.session && (
                  <p className="text-xs text-slate-500">
                    {selectedSessionFlow.session.userEmail || `Anon (${selectedSessionFlow.session.visitorId})`} • Started {formatTime(selectedSessionFlow.session.startedAt)}
                  </p>
                )}
              </div>
              <button onClick={() => setSelectedSessionFlow(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            {!loadingSession && (
              <div className="mt-4 space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Pages Visited ({selectedSessionFlow?.pageViews?.length || 0})
                </div>
                <div className="space-y-2">
                  {(selectedSessionFlow?.pageViews || []).map((pv) => (
                    <div key={pv.pageViewId || pv.path} className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs">
                      <div className="flex items-center gap-2 font-medium text-slate-900">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white">
                          {pv.sequence}
                        </span>
                        <span>{pv.path}</span>
                        {pv.viewCount > 1 && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                            {pv.viewCount}x
                          </span>
                        )}
                      </div>
                      <span className="text-slate-600">{formatDuration(pv.activeTimeMs)}</span>
                    </div>
                  ))}
                  {(selectedSessionFlow?.pageViews || []).length === 0 && (
                    <p className="py-4 text-center text-xs text-slate-400">No page views recorded for this session.</p>
                  )}
                </div>
                {(selectedSessionFlow?.events || []).length > 0 && (
                  <div className="pt-2">
                    <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Events</div>
                    <div className="text-xs text-slate-600">
                      {selectedSessionFlow.events.map((e) => `${e.name} @ ${e.pagePath}`).join(' • ')}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* User Activity Timeline Modal */}
      {(selectedUserActivity || loadingUser) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {loadingUser ? 'Loading User Activity…' : `Activity Timeline: ${selectedUserActivity?.user?.email}`}
                </h3>
                {!loadingUser && (
                  <p className="text-xs text-slate-500">
                    Last Login: {formatTime(selectedUserActivity?.user?.lastLoginAt)}
                  </p>
                )}
              </div>
              <button onClick={() => setSelectedUserActivity(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            {!loadingUser && (
              <div className="mt-4 space-y-4">
                {(selectedUserActivity?.sessions || []).map((s) => (
                  <div key={s.sessionId} className="rounded-xl border border-slate-200 p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-medium text-slate-800">
                      <span>Session {formatTime(s.startedAt)}</span>
                      <span>Duration: {formatDuration(s.durationMs)} (Active: {formatDuration(s.activeTimeMs)})</span>
                    </div>
                    <div className="mt-2 text-slate-600">
                      Pages ({s.pageViews.length}):{' '}
                      {s.pageViews.map((pv) => `${pv.sequence}. ${pv.path}${pv.viewCount > 1 ? ` (${pv.viewCount}x)` : ''} (${formatDuration(pv.activeTimeMs)})`).join(' → ') || 'None'}
                    </div>
                    {s.events.length > 0 && (
                      <div className="mt-2 text-slate-500">
                        Events: {s.events.map((e) => `${e.name} @ ${e.pagePath}`).join(', ')}
                      </div>
                    )}
                  </div>
                ))}
                {(selectedUserActivity?.sessions || []).length === 0 && (
                  <p className="py-6 text-center text-xs text-slate-400">No tracked sessions for this user yet.</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
