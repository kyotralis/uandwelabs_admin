import { useState, useEffect, useRef, useCallback } from 'react'
import { Lock, LogOut } from 'lucide-react'
import { fetchCms, saveCms, DEFAULT_CMS_DATA } from './services/api'
import { ToastContainer, showToast } from './components/Toast'
import AnalyticsDashboard from './components/AnalyticsDashboard'
import SectionEditorModal from './components/SectionEditorModal'

// ==========================================
// MAIN ADMIN APP
// ==========================================
export default function App() {
  const [cms, setCms] = useState(() => DEFAULT_CMS_DATA)
  const cmsRef = useRef(cms)
  const cmsLoadedFromServerRef = useRef(false)
  useEffect(() => {
    cmsRef.current = cms
  }, [cms])
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('uandwe_admin_auth') === 'true'
  })
  const [passcode, setPasscode] = useState('')
  const [adminView, setAdminView] = useState('cms') // 'cms' | 'analytics'
  const [authError, setAuthError] = useState('')
  const [serverOnline, setServerOnline] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState(null)
  const [viewMode, setViewMode] = useState('desktop') // desktop | mobile
  const [frontendBaseUrl, setFrontendBaseUrl] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const site = params.get('site') || params.get('preview')
      if (site) return site.replace(/\/$/, '')
      const saved = localStorage.getItem('uandwe_frontend_url')
      if (saved) return saved.replace(/\/$/, '')
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        const port = params.get('port') || localStorage.getItem('uandwe_frontend_port') || '5174'
        return `http://localhost:${port}`
      }
    }
    return import.meta.env.VITE_FRONTEND_URL || 'https://uandwelabs.vercel.app'
  })
  const [activePath, setActivePath] = useState(() => {
    if (typeof window === 'undefined') return '/'
    const params = new URLSearchParams(window.location.search)
    const page = params.get('page')
    if (page) return page.startsWith('/') ? page : `/${page}`
    try {
      const saved = sessionStorage.getItem('uandwe_admin_active_path')
      if (saved) return saved
    } catch {}
    return '/'
  })

  // Section editor modal state with persistence across browser refresh
  const [editorOpen, setEditorOpen] = useState(() => {
    if (typeof window === 'undefined') return false
    const params = new URLSearchParams(window.location.search)
    if (params.get('section') && params.get('field')) return true
    try {
      return sessionStorage.getItem('uandwe_admin_editor_open') === 'true'
    } catch {}
    return false
  })
  const [editSection, setEditSection] = useState(() => {
    if (typeof window === 'undefined') return null
    const params = new URLSearchParams(window.location.search)
    const sec = params.get('section')
    if (sec) return sec
    try {
      return sessionStorage.getItem('uandwe_admin_edit_section') || null
    } catch {}
    return null
  })
  const [editField, setEditField] = useState(() => {
    if (typeof window === 'undefined') return null
    const params = new URLSearchParams(window.location.search)
    const fld = params.get('field')
    if (fld) return fld
    try {
      return sessionStorage.getItem('uandwe_admin_edit_field') || null
    } catch {}
    return null
  })
  const [editLabel, setEditLabel] = useState(() => {
    if (typeof window === 'undefined') return ''
    const params = new URLSearchParams(window.location.search)
    const lbl = params.get('label')
    if (lbl) return decodeURIComponent(lbl)
    try {
      return sessionStorage.getItem('uandwe_admin_edit_label') || ''
    } catch {}
    return ''
  })

  // Persist activePath in sessionStorage across browser refresh (keep Admin URL clean without ?page=%2F)
  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      sessionStorage.setItem('uandwe_admin_active_path', activePath)
      const url = new URL(window.location.href)
      if (url.searchParams.has('page')) {
        url.searchParams.delete('page')
        window.history.replaceState(null, '', url.toString())
      }
    } catch {}
  }, [activePath])

  // Persist modal state in URL and sessionStorage across browser refresh
  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      if (editorOpen && editSection && editField) {
        sessionStorage.setItem('uandwe_admin_editor_open', 'true')
        sessionStorage.setItem('uandwe_admin_edit_section', editSection)
        sessionStorage.setItem('uandwe_admin_edit_field', editField)
        sessionStorage.setItem('uandwe_admin_edit_label', editLabel || '')
        const url = new URL(window.location.href)
        url.searchParams.set('section', editSection)
        url.searchParams.set('field', editField)
        if (editLabel) url.searchParams.set('label', editLabel)
        window.history.replaceState(null, '', url.toString())
      } else {
        sessionStorage.removeItem('uandwe_admin_editor_open')
        sessionStorage.removeItem('uandwe_admin_edit_section')
        sessionStorage.removeItem('uandwe_admin_edit_field')
        sessionStorage.removeItem('uandwe_admin_edit_label')
        const url = new URL(window.location.href)
        url.searchParams.delete('section')
        url.searchParams.delete('field')
        url.searchParams.delete('label')
        window.history.replaceState(null, '', url.toString())
      }
    } catch {}
  }, [editorOpen, editSection, editField, editLabel])

  const iframeRef = useRef(null)
  const editorOpenRef = useRef(editorOpen)
  useEffect(() => {
    editorOpenRef.current = editorOpen
  }, [editorOpen])

  // Load CMS data on mount, keep synced on window focus (when not editing), & check URL params
  useEffect(() => {
    async function load(showToastOnConnect = false) {
      const res = await fetchCms()
      if (res?.data) {
        if (res.data?.aura?.gallery) {
          res.data.aura.gallery = res.data.aura.gallery.filter(
            (item) => !item.title?.toLowerCase().includes('biomimetic')
          )
        }
        if (res.success) {
          cmsLoadedFromServerRef.current = true
          cmsRef.current = res.data
        }
        if (!editorOpenRef.current) {
          setCms(res.data)
        }
        if (res.success) {
          try {
            iframeRef.current?.contentWindow?.postMessage({
              type: 'CMS_UPDATE',
              cms: res.data,
            }, '*')
          } catch {}
        }
        setServerOnline(!!res.success)
        if (showToastOnConnect) {
          if (res.success) showToast('Connected to Backend on Port 5001', 'success')
          else showToast('Backend offline — using cached data', 'info')
        }
      }
    }
    load(true)

    const handleFocus = () => load(false)
    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [])

  useEffect(() => {
    // Check if opened directly with target section to edit
    const params = new URLSearchParams(window.location.search)
    const sec = params.get('section')
    const fld = params.get('field')
    const lbl = params.get('label')
    if (sec && fld) {
      setEditSection(sec)
      setEditField(fld)
      setEditLabel(lbl ? decodeURIComponent(lbl) : `${sec} ${fld}`)
      setEditorOpen(true)
    }
  }, [])

  // Listen for messages from the frontend iframe
  useEffect(() => {
    const handleMessage = (e) => {
      // Admin check: iframe asking if it's in admin mode
      if (e.data?.type === 'ADMIN_CHECK') {
        iframeRef.current?.contentWindow?.postMessage({ type: 'ADMIN_ACTIVATE' }, '*')
        if (cmsLoadedFromServerRef.current && cmsRef.current) {
          iframeRef.current?.contentWindow?.postMessage({
            type: 'CMS_UPDATE',
            cms: cmsRef.current,
          }, '*')
        }
      }

      // Edit section request from iframe
      if (e.data?.type === 'EDIT_SECTION') {
        setEditSection(e.data.section)
        setEditField(e.data.field)
        setEditLabel(e.data.label)
        setEditorOpen(true)
      }

      if (e.data?.type === 'OPEN_ANALYTICS') {
        setAdminView('analytics')
      }

      // Route change notification from iframe
      if (e.data?.type === 'ROUTE_CHANGE' && e.data.path) {
        const cleanPath = e.data.path.split('#')[0] || '/'
        setActivePath(cleanPath)
      }

      // Section scroll notification from iframe (track in session without forcing iframe reloads)
      if (e.data?.type === 'SECTION_CHANGE' || e.data?.type === 'SECTION_SCROLL') {
        try {
          if (e.data.section) {
            sessionStorage.setItem('uandwe_active_section', e.data.section)
          }
          if (e.data.scrollY !== undefined) {
            sessionStorage.setItem('uandwe_scroll_y', String(e.data.scrollY))
          }
        } catch {}
      }
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [])

  // Send admin activation to iframe when it loads
  const handleIframeLoad = () => {
    setTimeout(() => {
      iframeRef.current?.contentWindow?.postMessage({ type: 'ADMIN_ACTIVATE' }, '*')
      if (cmsLoadedFromServerRef.current && cmsRef.current) {
        iframeRef.current?.contentWindow?.postMessage({
          type: 'CMS_UPDATE',
          cms: cmsRef.current,
        }, '*')
      }
    }, 500)
  }

  const getPreviewUrl = (path = activePath) => {
    const base = (frontendBaseUrl || '').replace(/\/$/, '')
    const separator = path.includes('?') ? '&' : '?'
    return `${base}${path}${separator}admin=true`
  }

  // Preserve stable iframe URL so React renders do not cause iframe reloads/blinking
  const [initialIframeUrl] = useState(() => {
    const base = (frontendBaseUrl || '').replace(/\/$/, '')
    const separator = activePath.includes('?') ? '&' : '?'
    return `${base}${activePath}${separator}admin=true`
  })

  const updateFrontendUrl = (newUrl) => {
    if (!newUrl) return
    const cleanUrl = newUrl.trim().replace(/\/$/, '')
    setFrontendBaseUrl(cleanUrl)
    if (typeof window !== 'undefined') {
      localStorage.setItem('uandwe_frontend_url', cleanUrl)
    }
    if (iframeRef.current) {
      const separator = activePath.includes('?') ? '&' : '?'
      iframeRef.current.src = `${cleanUrl}${activePath}${separator}admin=true&t=${Date.now()}`
    }
    showToast(`Preview website updated to ${cleanUrl}`, 'info')
  }

  // Switch port between 5174 and 5173
  const switchPort = (newPort) => {
    updateFrontendUrl(`http://localhost:${newPort}`)
  }

  // Reload iframe
  const reloadIframe = () => {
    if (iframeRef.current) {
      const base = (frontendBaseUrl || '').replace(/\/$/, '')
      const separator = activePath.includes('?') ? '&' : '?'
      iframeRef.current.src = `${base}${activePath}${separator}admin=true&t=${Date.now()}`
    }
    showToast('Reloading preview...', 'info')
  }

  // Navigate iframe to a specific page
  const navigateIframe = (path) => {
    setActivePath(path)
    if (iframeRef.current) {
      const base = (frontendBaseUrl || '').replace(/\/$/, '')
      const separator = path.includes('?') ? '&' : '?'
      iframeRef.current.src = `${base}${path}${separator}admin=true`
    }
  }

  // Handle section update from editor modal
  const handleSectionUpdate = async (section, field, data) => {
    let updated = { ...cms }

    if (section === 'blogs') {
      updated.blogs = data
    } else if (section === 'careers') {
      if (field === 'items' || field === 'careers') {
        if (Array.isArray(updated.careers)) {
          updated.careers = data
        } else {
          updated.careers = { ...(updated.careers || {}), items: data }
        }
      } else {
        const careersObj = (typeof updated.careers === 'object' && !Array.isArray(updated.careers))
          ? { ...updated.careers }
          : { items: Array.isArray(updated.careers) ? updated.careers : [] }
        careersObj[field] = data
        updated.careers = careersObj
      }
    } else {
      const pageObj = { ...(cms[section] || {}) }
      pageObj[field] = data

      // Synchronize aliases
      if (field === 'capabilities') pageObj.features = data
      if (field === 'features') pageObj.capabilities = data
      if (field === 'caseStudies') pageObj.mosaicStudies = data
      if (field === 'mosaicStudies') pageObj.caseStudies = data
      if (field === 'cta') {
        if (data?.subtitle && !data?.desc) data.desc = data.subtitle
        if (data?.desc && !data?.subtitle) data.subtitle = data.desc
      }

      // Synchronize settings.header with settings.companyName and settings.logo
      if (section === 'settings' && field === 'header') {
        if (data?.companyName !== undefined) {
          pageObj.companyName = data.companyName
          if (pageObj.footer) pageObj.footer.companyName = data.companyName
        }
        if (data?.logo) {
          pageObj.logo = data.logo
          if (pageObj.footer) pageObj.footer.logo = data.logo
        }
      }
      // Synchronize settings.footer with settings.companyName, settings.logo, settings.footerTagline, etc.
      if (section === 'settings' && field === 'footer') {
        pageObj.footer = data
        if (data?.footerTagline) pageObj.footerTagline = data.footerTagline
        if (data?.companyName) pageObj.companyName = data.companyName
        if (data?.logo) pageObj.logo = data.logo
        if (data?.copyrightText) pageObj.copyrightText = data.copyrightText
        if (!pageObj.socialLinks) pageObj.socialLinks = {}
        if (data?.twitter) pageObj.socialLinks.twitter = data.twitter
        if (data?.linkedin) pageObj.socialLinks.linkedin = data.linkedin
        if (data?.github) pageObj.socialLinks.github = data.github
        if (data?.contactEmail) pageObj.contactEmail = data.contactEmail
        if (data?.contactPhone) pageObj.contactPhone = data.contactPhone
        if (data?.officeAddress) pageObj.officeAddress = data.officeAddress
      }
      // Synchronize contact emails and black contact box fields
      if (section === 'privacyPolicy' && field === 'contact') {
        if (data?.contactEmail) pageObj.contactEmail = data.contactEmail
        if (Array.isArray(pageObj.sections)) {
          pageObj.sections = pageObj.sections.map((sec) =>
            sec?.id === 'contact' || sec?.contactEmail
              ? {
                  ...sec,
                  ...(data?.officeHeading !== undefined ? { officeHeading: data.officeHeading } : {}),
                  ...(data?.officeName !== undefined ? { officeName: data.officeName } : {}),
                  ...(data?.officeAddress !== undefined ? { officeAddress: data.officeAddress } : {}),
                  ...(data?.contactEmail ? { contactEmail: data.contactEmail } : {}),
                }
              : sec
          )
        }
      }
      if (section === 'privacyPolicy' && field === 'sections' && Array.isArray(data)) {
        const contactSec = data.find((sec) => sec?.id === 'contact' || sec?.contactEmail)
        if (contactSec) {
          if (!pageObj.contact) pageObj.contact = {}
          if (contactSec.officeHeading !== undefined) pageObj.contact.officeHeading = contactSec.officeHeading
          if (contactSec.officeName !== undefined) pageObj.contact.officeName = contactSec.officeName
          if (contactSec.officeAddress !== undefined) pageObj.contact.officeAddress = contactSec.officeAddress
          if (contactSec.contactEmail) {
            pageObj.contact.contactEmail = contactSec.contactEmail
            pageObj.contactEmail = contactSec.contactEmail
          }
        }
      }
      if (section === 'termsOfService' && field === 'contact') {
        if (data?.contactEmail) pageObj.contactEmail = data.contactEmail
      }

      // Synchronize home.beliefs title with title1 and title2
      if (section === 'home' && field === 'beliefs') {
        if (data?.title1 || data?.title2) {
          data.title = `${data.title1 || ''} ${data.title2 || ''}`.trim()
        }
      }

      // Synchronize Aura Board between home and aura
      if (section === 'home' && field === 'board') {
        if (!updated.aura) updated.aura = {}
        updated.aura.board = data
      }
      if (section === 'aura' && field === 'board') {
        if (!updated.home) updated.home = {}
        updated.home.board = data
      }

      updated[section] = pageObj
    }

    setCms(updated)

    // 1. Instantly update iframe preview in real time (Zero Latency Reflection)
    try {
      iframeRef.current?.contentWindow?.postMessage({
        type: 'CMS_UPDATE',
        section,
        field,
        data,
        cms: updated,
      }, '*')
    } catch {}

    // 2. Persist to backend (merge onto latest server state so stale tabs never overwrite other sections)
    setIsSaving(true)
    showToast('Saving changes...', 'info')
    try {
      let payloadToSave = updated
      try {
        const latest = await fetchCms()
        if (latest?.success && latest.data) {
          const fresh = { ...latest.data }
          if (section === 'blogs') {
            fresh.blogs = updated.blogs
          } else if (section === 'careers') {
            fresh.careers = updated.careers
          } else {
            fresh[section] = updated[section]
          }
          if (section === 'home' && field === 'board') {
            fresh.aura = { ...(fresh.aura || {}), board: updated.aura?.board }
          }
          if (section === 'aura' && field === 'board') {
            fresh.home = { ...(fresh.home || {}), board: updated.home?.board }
          }
          payloadToSave = fresh
          setCms(fresh)
        }
      } catch {}

      const res = await saveCms(payloadToSave)
      if (res?.success) {
        const syncedData = res.data || payloadToSave
        setCms(syncedData)
        setServerOnline(true)
        setLastSaved(new Date().toLocaleTimeString())
        showToast('Changes saved and live!', 'success')

        // Send fresh CMS data to iframe
        iframeRef.current?.contentWindow?.postMessage({ type: 'CMS_UPDATE', cms: syncedData }, '*')
      } else {
        throw new Error(res?.error || 'Save failed')
      }
    } catch (err) {
      showToast(`Saved to preview (Backend: ${err.message})`, 'warning')
    }
    setIsSaving(false)
  }

  // Authentication
  const handleLogin = () => {
    if (passcode.trim() === 'uandwe2026' || passcode.trim() === 'admin') {
      setIsAuthenticated(true)
      sessionStorage.setItem('uandwe_admin_auth', 'true')
      setAuthError('')
      showToast('Admin Console Unlocked', 'success')
    } else {
      setAuthError('Invalid passcode')
    }
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    sessionStorage.removeItem('uandwe_admin_auth')
    showToast('Admin Console Locked', 'info')
  }

  // ==========================================
  // LOGIN GATE
  // ==========================================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center font-['Inter']">
        <div className="w-full max-w-sm mx-4">
          <div className="text-center mb-8">
            <img
              src="/logo.webp"
              alt="UANDWE LABS"
              onError={(e) => {
                e.currentTarget.src = 'https://res.cloudinary.com/fukpn05e/image/upload/v1795773856/uandwelabs/cms/uandwe_logo_1795773854042.png'
              }}
              className="w-16 h-16 rounded-2xl object-contain mx-auto mb-4 shadow-lg"
            />
            <h1 className="text-2xl font-semibold text-white">UANDWE LABS Admin</h1>
            <p className="text-sm text-neutral-400 mt-2">Enter admin passcode to unlock the Visual Live Website Editor.</p>
          </div>

          <div className="space-y-3">
            <input
              type="password"
              value={passcode}
              onChange={(e) => { setPasscode(e.target.value); setAuthError('') }}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              placeholder="Enter passcode..."
              autoFocus
              className="w-full px-4 py-3 bg-neutral-900 border border-neutral-700 rounded-xl text-white text-sm placeholder-neutral-500 focus:border-white focus:outline-none"
            />
            {authError && <p className="text-red-400 text-xs">{authError}</p>}
            <button
              onClick={handleLogin}
              className="w-full py-3 bg-white hover:bg-neutral-200 text-black text-sm font-semibold rounded-xl transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <Lock size={15} />
              <span>Unlock Admin</span>
            </button>
          </div>
        </div>
        <ToastContainer />
      </div>
    )
  }

  // ==========================================
  // MAIN ADMIN INTERFACE
  // ==========================================
  const iframeWidth = viewMode === 'mobile' ? 'max-w-[390px]' : 'w-full'

  return (
    <div className="h-screen w-screen flex flex-col bg-neutral-950 font-['Inter'] overflow-hidden relative">
      {/* ANALYTICS DASHBOARD (Admin-only) */}
      {adminView === 'analytics' && (
        <div className="w-full h-full flex flex-col bg-slate-50 overflow-hidden">
          <AnalyticsDashboard
            passcode={passcode || 'uandwe2026'}
            onBack={() => setAdminView('cms')}
          />
        </div>
      )}

      {/* IFRAME: Actual Website (100% full-screen matching real user view) */}
      <div className={`w-full h-full bg-white overflow-hidden relative ${adminView === 'analytics' ? 'hidden' : ''}`}>
        <iframe
          ref={iframeRef}
          src={initialIframeUrl}
          className="w-full h-full border-0 bg-white"
          title="UandWe Labs Website Preview"
          onLoad={handleIframeLoad}
        />
      </div>

      {/* Discreet Exit Admin Button */}
      <button
        type="button"
        onClick={handleLogout}
        title="Lock admin"
        className="fixed bottom-4 right-4 z-40 p-2.5 rounded-full bg-neutral-900/80 hover:bg-neutral-900 text-neutral-400 hover:text-red-400 border border-neutral-700/80 shadow-2xl cursor-pointer transition-colors flex items-center gap-1.5 text-xs backdrop-blur-md"
      >
        <LogOut size={14} />
        <span className="hidden sm:inline font-medium">Exit Admin</span>
      </button>

      {/* SECTION EDITOR MODAL (Slides in from right when user clicks any [Edit Section] button) */}
      <SectionEditorModal
        isOpen={editorOpen}
        onClose={() => setEditorOpen(false)}
        section={editSection}
        field={editField}
        label={editLabel}
        cms={cms}
        onUpdate={handleSectionUpdate}
        onSwitchSection={(sec, fld, lbl) => {
          setEditSection(sec)
          setEditField(fld)
          setEditLabel(lbl)
        }}
        frontendBaseUrl={frontendBaseUrl}
      />

      <ToastContainer />

      {/* Slide-in animation */}
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .animate-slide-in-right {
          animation: slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  )
}

