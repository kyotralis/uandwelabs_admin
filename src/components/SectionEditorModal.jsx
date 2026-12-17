import { useState, useEffect, useRef } from 'react'
import {
  Save,
  X,
  Plus,
  Trash2,
  Upload,
  Image as ImageIcon,
  ChevronUp,
  ChevronDown,
  Copy,
} from 'lucide-react'
import { uploadMedia, DEFAULT_CMS_DATA } from '../services/api'
import { showToast } from './Toast'
import { SECTION_FIELDS, SECTION_COMPANIONS } from '../data/sectionFields'

function ImageField({ value, onChange, label, frontendBaseUrl = '', onApplyToAll = null }) {
  const fileRef = useRef(null)
  const [uploading, setUploading] = useState(false)

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const res = await uploadMedia(file, value)
      if (res.success) {
        onChange(res.path)
        showToast(`Uploaded: ${res.filename}`, 'success')
      }
    } catch (err) {
      showToast(`Upload failed: ${err.message}`, 'error')
    }
    setUploading(false)
  }

  const imageSrc = value
    ? (value.startsWith('/') ? `${frontendBaseUrl}${value}` : value)
    : ''

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-neutral-400 uppercase tracking-wider">{label}</label>
        {onApplyToAll && value && (
          <button
            type="button"
            onClick={onApplyToAll}
            title="Use this single uploaded photo for all slides in this carousel (saves Cloudinary uploads)"
            className="text-[11px] text-neutral-400 hover:text-white flex items-center gap-1 cursor-pointer underline transition-colors"
          >
            <Copy size={12} />
            <span>Apply to all slides</span>
          </button>
        )}
      </div>
      {value && (
        <div className="w-full h-32 rounded-lg overflow-hidden bg-neutral-800 border border-neutral-700 relative">
          <img
            src={imageSrc}
            alt=""
            className="w-full h-full object-cover"
            onError={(e) => {
              if (value.startsWith('/') && !e.currentTarget.dataset.fallbackTried) {
                e.currentTarget.dataset.fallbackTried = 'true'
                e.currentTarget.src = value
              }
            }}
          />
        </div>
      )}
      <div className="flex gap-2">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/image-path.jpg"
          className="flex-1 px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-sm text-white placeholder-neutral-500 focus:border-white focus:outline-none"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="px-3 py-2 bg-neutral-700 hover:bg-neutral-600 border border-neutral-600 rounded-lg text-xs text-white flex items-center gap-1 cursor-pointer"
        >
          <Upload size={14} />
          {uploading ? '...' : 'Upload'}
        </button>
      </div>
      <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
    </div>
  )
}

// ==========================================
// SECTION COMPANIONS (Tabs for paired sections)
// ==========================================

export default function SectionEditorModal({ isOpen, onClose, section, field, label, cms, onUpdate, onSwitchSection, frontendBaseUrl = '' }) {
  const defKey = `${section}.${field}`
  const companion = SECTION_COMPANIONS[defKey]
  let def = SECTION_FIELDS[defKey] ||
    (field === 'capabilities' ? SECTION_FIELDS['ananda.features'] : null) ||
    (field === 'caseStudies' ? SECTION_FIELDS['ananda.mosaicStudies'] : null) ||
    (section === 'blogs' ? SECTION_FIELDS['blogs.items'] : null) ||
    (section === 'careers' && (field === 'items' || field === 'careers') ? SECTION_FIELDS['careers.items'] : null) ||
    (field === 'cta' ? {
      type: 'object',
      objectFields: [
        { key: 'title', label: 'Call to Action Title', type: 'text' },
        { key: 'subtitle', label: 'Description', type: 'textarea' },
        { key: 'buttonText', label: 'Button Text', type: 'text' },
      ],
    } : null)

  const [localData, setLocalData] = useState(null)
  const [expandedItem, setExpandedItem] = useState(0)

  // Initialize local copy when modal opens
  useEffect(() => {
    if (isOpen && cms && section && field) {
      let rawData = null

      if (section === 'blogs') {
        rawData = cms.blogs || DEFAULT_CMS_DATA.blogs || []
      } else if (section === 'careers' && (field === 'items' || field === 'careers')) {
        rawData = Array.isArray(cms.careers) ? cms.careers : (cms.careers?.items || DEFAULT_CMS_DATA.careers?.items || DEFAULT_CMS_DATA.careers || [])
      } else if (section === 'careers' && field === 'cta') {
        const careersObj = (typeof cms.careers === 'object' && !Array.isArray(cms.careers)) ? cms.careers : {}
        const defaultCareersObj = (typeof DEFAULT_CMS_DATA.careers === 'object' && !Array.isArray(DEFAULT_CMS_DATA.careers)) ? DEFAULT_CMS_DATA.careers : {}
        const existingCta = careersObj.cta || defaultCareersObj.cta || {}
        rawData = {
          title: existingCta.title || 'Don’t See Your Exact Bench?',
          subtitle: existingCta.subtitle || existingCta.desc || 'We are always looking for exceptional computational physicists, optical sensor designers, and low-level firmware hackers. Reach out directly to our founders.',
          desc: existingCta.desc || existingCta.subtitle || 'We are always looking for exceptional computational physicists, optical sensor designers, and low-level firmware hackers. Reach out directly to our founders.',
          buttonText: existingCta.buttonText || 'Send General Technical Inquiry',
          ...existingCta,
        }
      } else if (section === 'careers') {
        const pageData = (!Array.isArray(cms.careers) ? cms.careers : null) || DEFAULT_CMS_DATA.careers || {}
        rawData = pageData[field]
      } else {
        const pageData = cms[section] || DEFAULT_CMS_DATA[section] || {}
        const defaultPageData = DEFAULT_CMS_DATA[section] || {}

        rawData = pageData[field]

        // Check aliases if fieldData is empty
        if (!rawData || (Array.isArray(rawData) && rawData.length === 0)) {
          if (field === 'capabilities' || field === 'features') {
            rawData = pageData.features || pageData.capabilities || defaultPageData.features || defaultPageData.capabilities
          } else if (field === 'caseStudies' || field === 'mosaicStudies') {
            rawData = pageData.mosaicStudies || pageData.caseStudies || defaultPageData.mosaicStudies || defaultPageData.caseStudies
          } else {
            rawData = defaultPageData[field]
          }
        }

        if (section === 'ananda' && field === 'duality') {
          const existingDuality = pageData.duality || defaultPageData.duality || {}
          rawData = {
            residentialLabel: existingDuality.residentialLabel || 'Residential Living',
            commercialLabel: existingDuality.commercialLabel || 'Commercial Scale',
            resSolarImage: existingDuality.resSolarImage || 'https://res.cloudinary.com/fukpn05e/image/upload/v1795505958/uandwelabs/cms/Golden_Hour_Urban_Shadow_Analysis_1795505957033.jpg',
            resEarthquakeImage: existingDuality.resEarthquakeImage || '/Residential Neighborhood Earthquake Simulation.jpg',
            resWindImage: existingDuality.resWindImage || 'https://res.cloudinary.com/fukpn05e/image/upload/v1795505912/uandwelabs/cms/Aerial_Windflow_Over_Residential_Park_1795505909461.jpg',
            resFloodImage: existingDuality.resFloodImage || 'https://res.cloudinary.com/fukpn05e/image/upload/v1795505968/uandwelabs/cms/Storm-Flooded_Residential_Neighborhood_1795505967704.jpg',
            commSolarImage: existingDuality.commSolarImage || 'https://res.cloudinary.com/fukpn05e/image/upload/v1795505964/uandwelabs/cms/Modern_Campus_Plaza_with_Dramatic_Shadows_1795505963123.jpg',
            commEarthquakeImage: existingDuality.commEarthquakeImage || '/Commercial Campus Earthquake Simulation.jpg',
            commWindImage: existingDuality.commWindImage || 'https://res.cloudinary.com/fukpn05e/image/upload/v1795505913/uandwelabs/cms/Airflow_Streamlines_Across_a_Modern_Campus_1795505912741.jpg',
            commFloodImage: existingDuality.commFloodImage || 'https://res.cloudinary.com/fukpn05e/image/upload/v1795505966/uandwelabs/cms/Rainy_Corporate_Plaza_Flood_Model_1795505965666.jpg',
            ...existingDuality,
          }
        } else if (section === 'settings' && field === 'header') {
          const existingHeader = pageData.header || defaultPageData.header || {}
          const brandLogo = 'https://res.cloudinary.com/fukpn05e/image/upload/v1795773856/uandwelabs/cms/uandwe_logo_1795773854042.png'
          rawData = {
            companyName: existingHeader.companyName !== undefined ? existingHeader.companyName : (pageData.companyName ?? 'UANDWE Labs'),
            regionText: existingHeader.regionText !== undefined ? existingHeader.regionText : 'India',
            signInText: existingHeader.signInText !== undefined ? existingHeader.signInText : 'Sign In',
            navProducts: existingHeader.navProducts !== undefined ? existingHeader.navProducts : 'Products',
            navBlogs: existingHeader.navBlogs !== undefined ? existingHeader.navBlogs : 'Blogs',
            navAbout: existingHeader.navAbout !== undefined ? existingHeader.navAbout : 'About Us',
            navCareers: existingHeader.navCareers !== undefined ? existingHeader.navCareers : 'Careers',
            ...existingHeader,
            logo: (existingHeader.logo && !/logo_1795505971242|UandWe_Labs_logo_transparent_corners/i.test(existingHeader.logo)) ? existingHeader.logo : brandLogo,
          }
        } else if (section === 'settings' && field === 'footer') {
          const existingSettings = pageData || defaultPageData || {}
          const existingFooter = existingSettings.footer || {}
          const brandLogo = 'https://res.cloudinary.com/fukpn05e/image/upload/v1795773856/uandwelabs/cms/uandwe_logo_1795773854042.png'
          rawData = {
            companyName: existingFooter.companyName || existingSettings.companyName || 'UANDWE Labs',
            footerTagline: existingFooter.footerTagline || existingSettings.footerTagline || '',
            copyrightText: existingFooter.copyrightText || existingSettings.copyrightText || '© 2026 uandwelabs. All rights reserved.',
            twitter: existingFooter.twitter || existingSettings.socialLinks?.twitter || '',
            linkedin: existingFooter.linkedin || existingSettings.socialLinks?.linkedin || '',
            github: existingFooter.github || existingSettings.socialLinks?.github || '',
            contactEmail: existingFooter.contactEmail || existingSettings.contactEmail || '',
            contactPhone: existingFooter.contactPhone || existingSettings.contactPhone || '',
            officeAddress: existingFooter.officeAddress || existingSettings.officeAddress || '',
            ...existingFooter,
            logo: (existingFooter.logo && !/logo_1795505971242|UandWe_Labs_logo_transparent_corners/i.test(existingFooter.logo)) ? existingFooter.logo : brandLogo,
          }
        } else if (section === 'home' && field === 'beliefs') {
          const existingBeliefs = pageData.beliefs || defaultPageData.beliefs || {}
          rawData = {
            title1: existingBeliefs.title1 || (existingBeliefs.title ? existingBeliefs.title.split(' ').slice(0, 2).join(' ') : 'What We'),
            title2: existingBeliefs.title2 || (existingBeliefs.title ? existingBeliefs.title.split(' ').slice(2).join(' ') : 'Believe In'),
            subtitle: existingBeliefs.subtitle || 'Core Engineering Principles',
            intro: existingBeliefs.intro || existingBeliefs.desc || existingBeliefs.description || 'Great products begin with clear thinking, purposeful design, and an uncompromising commitment to getting the details right. At UANDWE Labs, we build technology that endures.',
            items: existingBeliefs.items || defaultPageData.beliefs?.items || [],
            ...existingBeliefs,
          }
        } else if (section === 'home' && field === 'contactSection') {
          const existingContact = pageData.contactSection || defaultPageData.contactSection || {}
          rawData = {
            title: existingContact.title || 'Start a Conversation.',
            subtitle: existingContact.subtitle || 'Have a question, enterprise partnership proposal, or research inquiry? Connect directly with our engineering office in Bengaluru.',
            nameLabel: existingContact.nameLabel || 'Your Name',
            namePlaceholder: existingContact.namePlaceholder || 'e.g. Aarav Nair',
            inputEmailLabel: existingContact.inputEmailLabel || 'Your Email',
            emailPlaceholder: existingContact.emailPlaceholder || 'you@organization.com',
            messageLabel: existingContact.messageLabel || 'How Can We Help?',
            messagePlaceholder: existingContact.messagePlaceholder || 'Tell us briefly about your project, timeline, or question...',
            submitBtn: existingContact.submitBtn || 'Connect With Us',
            recipientEmail: existingContact.recipientEmail || 'recruit@uandwelabs.com',
            ...existingContact,
          }
        } else if (section === 'privacyPolicy' && field === 'contact') {
          const existingContact = pageData.contact || defaultPageData.contact || {}
          const contactSec = (pageData.sections || []).find((s) => s.id === 'contact' || s.contactEmail) || {}
          rawData = {
            label: existingContact.label || 'Direct Inquiry',
            officeHeading: existingContact.officeHeading || contactSec.officeHeading || 'OFFICE OF DATA PROTECTION & SOVEREIGNTY',
            officeName: existingContact.officeName || contactSec.officeName || 'UandWe Labs Engineering Campus',
            officeAddress: existingContact.officeAddress || contactSec.officeAddress || 'Bengaluru, Karnataka 560001, India',
            contactEmail: existingContact.contactEmail || contactSec.contactEmail || pageData.contactEmail || 'privacy@uandwelabs.com',
            ...existingContact,
          }
        } else if (section === 'privacyPolicy' && field === 'sections') {
          const existingContact = pageData.contact || defaultPageData.contact || {}
          const baseSections = Array.isArray(rawData) && rawData.length > 0 ? rawData : (defaultPageData.sections || [])
          rawData = baseSections.map((sec) =>
            sec?.id === 'contact' || sec?.contactEmail
              ? {
                  ...sec,
                  officeHeading: sec.officeHeading || existingContact.officeHeading || 'OFFICE OF DATA PROTECTION & SOVEREIGNTY',
                  officeName: sec.officeName || existingContact.officeName || 'UandWe Labs Engineering Campus',
                  officeAddress: sec.officeAddress || existingContact.officeAddress || 'Bengaluru, Karnataka 560001, India',
                  contactEmail: sec.contactEmail || existingContact.contactEmail || pageData.contactEmail || 'privacy@uandwelabs.com',
                }
              : sec
          )
        } else if (section === 'termsOfService' && field === 'contact') {
          const existingContact = pageData.contact || defaultPageData.contact || {}
          rawData = {
            label: existingContact.label || 'Compliance Desk',
            deskDescription: existingContact.deskDescription || 'Questions regarding master enterprise agreements (MSA) or custom hardware SLAs:',
            contactEmail: existingContact.contactEmail || pageData.contactEmail || 'legal@uandwelabs.com',
            ...existingContact,
          }
        } else if (field === 'cta') {
          const existingCta = (typeof pageData === 'object' && !Array.isArray(pageData) && pageData.cta) ||
            (typeof defaultPageData === 'object' && !Array.isArray(defaultPageData) && defaultPageData.cta) || {}
          rawData = {
            title: existingCta.title || (section === 'about' ? 'Ready to Build What Truly Matters?' : ''),
            subtitle: existingCta.subtitle || existingCta.desc || (section === 'about' ? 'We are continually expanding our research and engineering branch in Bengaluru. Work alongside fluid aerodynamicists, sensor architects, and computational designers.' : ''),
            buttonText: existingCta.buttonText || existingCta.btnText || existingCta.ctaBtn || (section === 'about' ? 'Explore Open Careers' : ''),
            ...existingCta,
          }
        }
      }

      if (section === 'about' && field === 'mission' && typeof rawData === 'string') {
        rawData = {
          title: 'Technology Made for Real Life',
          statement: rawData,
          elaboration: 'Our studio brings together dreamers, architects, craftspeople, and thinkers who care deeply about everyday life. Whether we are designing comfortable spaces where cool breezes flow naturally, or creating gentle devices that keep grandparents safe at home without cameras watching over them, we believe good technology should feel like second nature—protecting your dignity, respecting your peace of mind, and bringing people closer together.'
        }
      }

      // Dynamic fallback schema if def not predefined
      if (!def && rawData) {
        if (Array.isArray(rawData) && rawData.length > 0) {
          def = {
            type: 'array',
            itemFields: Object.keys(rawData[0] || {})
              .filter(k => k !== 'id' && k !== 'meta')
              .map(k => ({
                key: k,
                label: k.charAt(0).toUpperCase() + k.slice(1).replace(/([A-Z])/g, ' $1'),
                type: (k.toLowerCase().includes('image') || k.toLowerCase().includes('src') || k.toLowerCase().includes('thumb'))
                  ? 'image'
                  : (k.toLowerCase().includes('desc') || k.toLowerCase().includes('quote') || k.toLowerCase().includes('statement'))
                    ? 'textarea'
                    : 'text'
              }))
          }
        } else if (typeof rawData === 'object' && !Array.isArray(rawData)) {
          def = {
            type: 'object',
            objectFields: Object.keys(rawData)
              .filter(k => typeof rawData[k] !== 'object')
              .map(k => ({
                key: k,
                label: k.charAt(0).toUpperCase() + k.slice(1).replace(/([A-Z])/g, ' $1'),
                type: (k.toLowerCase().includes('desc') || k.toLowerCase().includes('text')) ? 'textarea' : 'text'
              }))
          }
        }
      }

      // Initialize based on expected type
      if (def?.type === 'array' || Array.isArray(rawData)) {
        const arr = (Array.isArray(rawData) && rawData.length > 0)
          ? rawData
          : (Array.isArray(DEFAULT_CMS_DATA[section]?.[field]) ? DEFAULT_CMS_DATA[section][field] : (Array.isArray(rawData) ? rawData : []))
        setLocalData(JSON.parse(JSON.stringify(arr)))
      } else {
        const obj = (rawData && typeof rawData === 'object' && !Array.isArray(rawData))
          ? rawData
          : (DEFAULT_CMS_DATA[section]?.[field] || {})
        setLocalData(JSON.parse(JSON.stringify(obj)))
      }

      setExpandedItem(0)
    }
    // Only re-initialize local draft when modal opens or section/field changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, section, field])

  if (!isOpen) return null

  if (localData === null) {
    return (
      <div className="fixed inset-0 z-[9999] flex items-start justify-end">
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
        <div className="relative w-full max-w-lg h-full bg-neutral-900 border-l border-neutral-700 shadow-2xl flex flex-col p-6 items-center justify-center text-white">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mb-4" />
          <p className="text-sm text-neutral-300">Loading {label || 'section editor'}...</p>
        </div>
      </div>
    )
  }

  // Safe fallback if def is still missing
  if (!def) {
    def = Array.isArray(localData)
      ? { type: 'array', itemFields: [{ key: 'title', label: 'Title', type: 'text' }, { key: 'desc', label: 'Description', type: 'textarea' }] }
      : { type: 'object', objectFields: Object.keys(localData).map(k => ({ key: k, label: k, type: 'text' })) }
  }

  const handleSave = () => {
    onUpdate(section, field, localData)
    onClose()
  }

  // For array type fields
  const updateArrayItem = (idx, key, value) => {
    if (Array.isArray(localData)) {
      const updated = [...localData]
      const syncHeroAliases =
        field === 'heroSlides'
          ? {
              ...(key === 'headline' ? { title: value } : {}),
              ...(key === 'subtitle' ? { desc: value } : {}),
            }
          : {}
      updated[idx] = {
        ...updated[idx],
        [key]: value,
        ...(key === 'src' ? { thumb: value } : {}),
        ...syncHeroAliases,
      }
      setLocalData(updated)
    }
  }

  const addArrayItem = () => {
    if (Array.isArray(localData)) {
      const template = {}
      def.itemFields.forEach(f => { template[f.key] = '' })
      if (def.metaFields) template.meta = []
      setLocalData([...localData, template])
      setExpandedItem(localData.length)
    }
  }

  const removeArrayItem = (idx) => {
    if (Array.isArray(localData) && localData.length > 1) {
      setLocalData(localData.filter((_, i) => i !== idx))
      if (expandedItem >= localData.length - 1) setExpandedItem(Math.max(0, expandedItem - 1))
    }
  }

  const moveItem = (idx, direction) => {
    if (!Array.isArray(localData)) return
    const newIdx = idx + direction
    if (newIdx < 0 || newIdx >= localData.length) return
    const updated = [...localData]
    ;[updated[idx], updated[newIdx]] = [updated[newIdx], updated[idx]]
    setLocalData(updated)
    setExpandedItem(newIdx)
  }

  // Update object field
  const updateObjectField = (key, value) => {
    setLocalData({ ...localData, [key]: value })
  }

  // Update nested array inside object (e.g. beliefs.items, privacy.cards)
  const updateNestedArrayItem = (arrKey, idx, key, value) => {
    const arr = [...(localData[arrKey] || [])]
    arr[idx] = { ...arr[idx], [key]: value }
    setLocalData({ ...localData, [arrKey]: arr })
  }

  const addNestedArrayItem = (arrKey) => {
    const arr = [...(localData[arrKey] || [])]
    const template = {}
    def.itemFields.forEach(f => { template[f.key] = '' })
    arr.push(template)
    setLocalData({ ...localData, [arrKey]: arr })
    setExpandedItem(arr.length - 1)
  }

  const removeNestedArrayItem = (arrKey, idx) => {
    const arr = (localData[arrKey] || []).filter((_, i) => i !== idx)
    setLocalData({ ...localData, [arrKey]: arr })
  }

  // Update meta array inside an array item
  const updateMeta = (itemIdx, metaIdx, key, value) => {
    if (!Array.isArray(localData)) return
    const updated = [...localData]
    const meta = [...(updated[itemIdx].meta || [])]
    meta[metaIdx] = { ...meta[metaIdx], [key]: value }
    updated[itemIdx] = { ...updated[itemIdx], meta }
    setLocalData(updated)
  }

  const addMeta = (itemIdx) => {
    if (!Array.isArray(localData)) return
    const updated = [...localData]
    const meta = [...(updated[itemIdx].meta || []), { label: '', value: '' }]
    updated[itemIdx] = { ...updated[itemIdx], meta }
    setLocalData(updated)
  }

  const removeMeta = (itemIdx, metaIdx) => {
    if (!Array.isArray(localData)) return
    const updated = [...localData]
    const meta = (updated[itemIdx].meta || []).filter((_, i) => i !== metaIdx)
    updated[itemIdx] = { ...updated[itemIdx], meta }
    setLocalData(updated)
  }

  const renderField = (fieldDef, value, onChange, onApplyToAll = null) => {
    if (fieldDef.type === 'image') {
      return (
        <ImageField
          value={value}
          onChange={onChange}
          label={fieldDef.label}
          frontendBaseUrl={frontendBaseUrl}
          onApplyToAll={onApplyToAll}
        />
      )
    }
    if (fieldDef.type === 'textarea') {
      return (
        <div>
          <label className="text-xs font-medium text-neutral-400 uppercase tracking-wider">{fieldDef.label}</label>
          <textarea
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            rows={3}
            className="mt-1 w-full px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-sm text-white placeholder-neutral-500 focus:border-white focus:outline-none resize-y"
          />
        </div>
      )
    }
    return (
      <div>
        <label className="text-xs font-medium text-neutral-400 uppercase tracking-wider">{fieldDef.label}</label>
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="mt-1 w-full px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-sm text-white placeholder-neutral-500 focus:border-white focus:outline-none"
        />
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-start justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Side Panel */}
      <div className="relative w-full max-w-lg h-full bg-neutral-900 border-l border-neutral-700 shadow-2xl flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="flex flex-col px-5 py-4 border-b border-neutral-700">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">{label}</h2>
              <p className="text-xs text-neutral-400 mt-0.5">{section} → {field}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white cursor-pointer">
              <X size={20} />
            </button>
          </div>

          {companion && (
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-neutral-800">
              <span className="text-[11px] text-neutral-400 uppercase tracking-wider font-medium mr-1">Section Part:</span>
              <span className="px-2.5 py-1 text-xs font-semibold rounded-md bg-white text-black shadow-xs cursor-default">
                {companion.currentTab}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (onSwitchSection) {
                    onSwitchSection(companion.targetSection, companion.targetField, companion.targetLabel)
                  }
                }}
                className="px-2.5 py-1 text-xs font-medium rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors cursor-pointer border border-neutral-700 flex items-center gap-1.5"
              >
                <span>Switch to: {companion.targetTab}</span>
                <span>→</span>
              </button>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* ARRAY TYPE */}
          {def.type === 'array' && Array.isArray(localData) && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-300">{localData.length} items</span>
                <button onClick={addArrayItem} className="flex items-center gap-1 px-3 py-1.5 bg-white text-black text-xs font-medium rounded-lg hover:bg-neutral-200 cursor-pointer">
                  <Plus size={14} /> Add
                </button>
              </div>

              {/* Quick Action: Single Image for all slides */}
              {(field === 'healthcareSlides' || field === 'geoSpatialSlides') && (
                <div className="p-3 bg-neutral-800/80 border border-neutral-700 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-white block">1 Photo for All Slides</span>
                    <span className="text-[11px] text-neutral-400">
                      Upload 1 photo once to Cloudinary and use it across all {localData.length} cards without storing 3 duplicates.
                    </span>
                  </div>
                  <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0">
                    <Upload size={13} />
                    <span>Upload 1 for All</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0]
                        if (!file) return
                        showToast(`Uploading ${file.name} to Cloudinary...`, 'info')
                        try {
                          const prevUrl = localData?.[0]?.src || null
                          const res = await uploadMedia(file, prevUrl)
                          if (res.success) {
                            const updated = localData.map(it => ({ ...it, src: res.path, thumb: res.path }))
                            setLocalData(updated)
                            showToast('Uploaded to Cloudinary once and applied to all slides!', 'success')
                          }
                        } catch (err) {
                          showToast(`Upload failed: ${err.message}`, 'error')
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              )}

              {localData.map((item, idx) => (
                <div key={idx} className="border border-neutral-700 rounded-xl overflow-hidden">
                  {/* Item Header (Collapsible) */}
                  <div
                    onClick={() => setExpandedItem(expandedItem === idx ? -1 : idx)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-neutral-800 hover:bg-neutral-750 text-left cursor-pointer select-none"
                  >
                    <span className="text-sm font-medium text-white">
                      {item.headline || item.title || item.name || `Item ${idx + 1}`}
                    </span>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={(e) => { e.stopPropagation(); moveItem(idx, -1) }} className="p-1 hover:bg-neutral-700 rounded text-neutral-400 cursor-pointer" title="Move Up">
                        <ChevronUp size={14} />
                      </button>
                      <button type="button" onClick={(e) => { e.stopPropagation(); moveItem(idx, 1) }} className="p-1 hover:bg-neutral-700 rounded text-neutral-400 cursor-pointer" title="Move Down">
                        <ChevronDown size={14} />
                      </button>
                      <button type="button" onClick={(e) => { e.stopPropagation(); removeArrayItem(idx) }} className="p-1 hover:bg-red-900/50 rounded text-neutral-400 hover:text-red-400 cursor-pointer" title="Delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Item Fields (Expanded) */}
                  {expandedItem === idx && (
                    <div className="px-4 py-3 space-y-3 border-t border-neutral-700">
                      {def.itemFields.map((f) => {
                        const isImageField = f.type === 'image'
                        const handleApplyToAll = isImageField && item[f.key] ? () => {
                          const src = item[f.key]
                          const updated = localData.map(it => ({
                            ...it,
                            [f.key]: src,
                            ...(f.key === 'src' ? { thumb: src } : {}),
                          }))
                          setLocalData(updated)
                          showToast(`Applied photo to all ${localData.length} slides!`, 'success')
                        } : null

                        return (
                          <div key={f.key}>
                            {renderField(f, item[f.key], (val) => updateArrayItem(idx, f.key, val), handleApplyToAll)}
                          </div>
                        )
                      })}

                      {/* Meta specs (for showcase slides) */}
                      {def.metaFields && item.meta && (
                        <div className="pt-2 border-t border-neutral-700">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-neutral-400 uppercase tracking-wider">Spec Cards</span>
                            <button onClick={() => addMeta(idx)} className="text-xs text-white/60 hover:text-white cursor-pointer">+ Add Spec</button>
                          </div>
                          {(item.meta || []).map((m, mi) => (
                            <div key={mi} className="flex gap-2 mb-2 items-center">
                              <input
                                type="text"
                                value={m.label || ''}
                                onChange={(e) => updateMeta(idx, mi, 'label', e.target.value)}
                                placeholder="Label"
                                className="flex-1 px-2 py-1.5 bg-neutral-800 border border-neutral-700 rounded text-xs text-white focus:border-white focus:outline-none"
                              />
                              <input
                                type="text"
                                value={m.value || ''}
                                onChange={(e) => updateMeta(idx, mi, 'value', e.target.value)}
                                placeholder="Value"
                                className="flex-1 px-2 py-1.5 bg-neutral-800 border border-neutral-700 rounded text-xs text-white focus:border-white focus:outline-none"
                              />
                              <button onClick={() => removeMeta(idx, mi)} className="p-1 text-neutral-500 hover:text-red-400 cursor-pointer">
                                <Trash2 size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </>
          )}

          {/* OBJECT TYPE */}
          {def.type === 'object' && typeof localData === 'object' && !Array.isArray(localData) && (
            <>
              {/* Top-level object fields */}
              {def.objectFields?.map((f) => (
                <div key={f.key}>
                  {renderField(f, localData[f.key], (val) => updateObjectField(f.key, val))}
                </div>
              ))}

              {/* Nested array (e.g. beliefs.items, privacy.cards) */}
              {def.arrayKey && (
                <div className="pt-3 border-t border-neutral-700">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-neutral-300">
                      {def.arrayKey} ({(localData[def.arrayKey] || []).length} items)
                    </span>
                    <button
                      onClick={() => addNestedArrayItem(def.arrayKey)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-white text-black text-xs font-medium rounded-lg hover:bg-neutral-200 cursor-pointer"
                    >
                      <Plus size={14} /> Add
                    </button>
                  </div>

                  {(localData[def.arrayKey] || []).map((item, idx) => (
                    <div key={idx} className="border border-neutral-700 rounded-xl overflow-hidden mb-3">
                      <div
                        onClick={() => setExpandedItem(expandedItem === idx ? -1 : idx)}
                        className="w-full flex items-center justify-between px-4 py-3 bg-neutral-800 text-left cursor-pointer select-none"
                      >
                        <span className="text-sm font-medium text-white">
                          {item.title || item.name || `Item ${idx + 1}`}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); removeNestedArrayItem(def.arrayKey, idx) }}
                          className="p-1 hover:bg-red-900/50 rounded text-neutral-400 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      {expandedItem === idx && (
                        <div className="px-4 py-3 space-y-3 border-t border-neutral-700">
                          {def.itemFields.map((f) => (
                            <div key={f.key}>
                              {renderField(f, item[f.key], (val) => updateNestedArrayItem(def.arrayKey, idx, f.key, val))}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-neutral-700 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-white text-sm font-medium rounded-xl cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2.5 bg-white hover:bg-neutral-200 text-black text-sm font-semibold rounded-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save size={16} />
            Save Section
          </button>
        </div>
      </div>
    </div>
  )
}

