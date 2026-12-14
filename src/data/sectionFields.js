export const SECTION_FIELDS = {
  // HOME PAGE
  'home.heroSlides': {
    type: 'array',
    itemFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'category', label: 'Category Tag', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'textarea' },
      { key: 'ctaText', label: 'Button Text', type: 'text' },
      { key: 'src', label: 'Background Image', type: 'image' },
      { key: 'alt', label: 'Image Alt Text', type: 'text' },
    ],
  },
  'home.beliefs': {
    type: 'object',
    objectFields: [
      { key: 'title1', label: 'Headline Line 1 (e.g. WHAT WE)', type: 'text' },
      { key: 'title2', label: 'Headline Line 2 (e.g. BELIEVE IN)', type: 'text' },
      { key: 'subtitle', label: 'Sub-headline (e.g. CORE ENGINEERING PRINCIPLES)', type: 'text' },
      { key: 'intro', label: 'Introductory Statement', type: 'textarea' },
    ],
    arrayKey: 'items',
    itemFields: [
      { key: 'title', label: 'Principle Title', type: 'text' },
      { key: 'statement', label: 'Statement', type: 'textarea' },
      { key: 'elaboration', label: 'Elaboration', type: 'textarea' },
    ],
  },
  'home.geoSpatial': {
    type: 'object',
    objectFields: [
      { key: 'title', label: 'Product Title', type: 'text' },
      { key: 'subtitle', label: 'Category Subtitle', type: 'text' },
      { key: 'description', label: 'Overview Description', type: 'textarea' },
      { key: 'buttonText', label: 'CTA Button Text', type: 'text' },
    ],
  },
  'home.geoSpatialSlides': {
    type: 'array',
    itemFields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'text' },
      { key: 'src', label: 'Image', type: 'image' },
      { key: 'alt', label: 'Alt Text', type: 'text' },
    ],
    metaFields: true,
  },
  'home.healthcare': {
    type: 'object',
    objectFields: [
      { key: 'title', label: 'Product Title', type: 'text' },
      { key: 'subtitle', label: 'Category Subtitle', type: 'text' },
      { key: 'description', label: 'Overview Description', type: 'textarea' },
      { key: 'buttonText', label: 'CTA Button Text', type: 'text' },
    ],
  },
  'home.healthcareSlides': {
    type: 'array',
    itemFields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'text' },
      { key: 'src', label: 'Image', type: 'image' },
      { key: 'alt', label: 'Alt Text', type: 'text' },
    ],
    metaFields: true,
  },
  'home.contactSection': {
    type: 'object',
    objectFields: [
      { key: 'title', label: 'Section Heading', type: 'text' },
      { key: 'subtitle', label: 'Description', type: 'textarea' },
      { key: 'nameLabel', label: 'Name Field Label', type: 'text' },
      { key: 'namePlaceholder', label: 'Name Placeholder', type: 'text' },
      { key: 'inputEmailLabel', label: 'Email Field Label', type: 'text' },
      { key: 'emailPlaceholder', label: 'Email Placeholder', type: 'text' },
      { key: 'messageLabel', label: 'Message Field Label', type: 'text' },
      { key: 'messagePlaceholder', label: 'Message Placeholder', type: 'textarea' },
      { key: 'submitBtn', label: 'Submit Button Text', type: 'text' },
      { key: 'recipientEmail', label: 'Direct Delivery Email (Auto-Send Target)', type: 'text' },
    ],
  },

  'settings.blogsHero': {
    type: 'object',
    objectFields: [
      { key: 'image', label: 'Hero Background Image', type: 'image' },
    ],
  },

  // DARA PAGE
  'dara.heroSlides': {
    type: 'array',
    itemFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'category', label: 'Category', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'textarea' },
      { key: 'ctaText', label: 'Button Text', type: 'text' },
      { key: 'src', label: 'Background Image', type: 'image' },
      { key: 'alt', label: 'Alt Text', type: 'text' },
    ],
  },
  'dara.clock': {
    type: 'object',
    objectFields: [
      { key: 'clockSectionTitle', label: 'Section Title', type: 'text' },
      { key: 'clockSectionDesc', label: 'Description', type: 'textarea' },
      { key: 'liveClockLabel', label: 'Clock Label', type: 'text' },
      { key: 'pressToAnnounce', label: 'Announce Button Text', type: 'text' },
    ],
  },
  'dara.gallery': {
    type: 'array',
    itemFields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'text' },
      { key: 'desc', label: 'Description', type: 'textarea' },
      { key: 'image', label: 'Image', type: 'image' },
    ],
  },
  'dara.features': {
    type: 'array',
    itemFields: [
      { key: 'title', label: 'Feature Title', type: 'text' },
      { key: 'desc', label: 'Description', type: 'textarea' },
    ],
  },
  'dara.pillars': {
    type: 'array',
    itemFields: [
      { key: 'title', label: 'Pillar Title', type: 'text' },
      { key: 'tagline', label: 'Tagline', type: 'text' },
      { key: 'desc', label: 'Description', type: 'textarea' },
    ],
  },
  'dara.privacy': {
    type: 'object',
    objectFields: [
      { key: 'headingLine1', label: 'Heading Line 1', type: 'text' },
      { key: 'headingLine2', label: 'Heading Line 2', type: 'text' },
      { key: 'image', label: 'Background Image', type: 'image' },
    ],
    arrayKey: 'cards',
    itemFields: [
      { key: 'title', label: 'Card Title', type: 'text' },
      { key: 'desc', label: 'Description', type: 'textarea' },
    ],
  },
  'dara.purpose': {
    type: 'object',
    objectFields: [
      { key: 'line1', label: 'Line 1', type: 'text' },
      { key: 'line2', label: 'Line 2', type: 'text' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'image', label: 'Background Image', type: 'image' },
    ],
  },
  'dara.cta': {
    type: 'object',
    objectFields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'textarea' },
      { key: 'buttonText', label: 'Button Text', type: 'text' },
    ],
  },

  // AURA PAGE
  'aura.heroSlides': {
    type: 'array',
    itemFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'category', label: 'Category', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'textarea' },
      { key: 'ctaText', label: 'Button Text', type: 'text' },
      { key: 'src', label: 'Background Image', type: 'image' },
      { key: 'alt', label: 'Alt Text', type: 'text' },
    ],
  },
  'aura.board': {
    type: 'object',
    objectFields: [
      { key: 'title', label: 'Product Title', type: 'text' },
      { key: 'subtitle', label: 'Category Subtitle', type: 'text' },
      { key: 'description', label: 'Overview Description', type: 'textarea' },
      { key: 'buttonText', label: 'CTA Button Text', type: 'text' },
    ],
  },
  'home.board': {
    type: 'object',
    objectFields: [
      { key: 'title', label: 'Product Title', type: 'text' },
      { key: 'subtitle', label: 'Category Subtitle', type: 'text' },
      { key: 'description', label: 'Overview Description', type: 'textarea' },
      { key: 'buttonText', label: 'CTA Button Text', type: 'text' },
    ],
  },
  'aura.boardSlides': {
    type: 'array',
    itemFields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'text' },
      { key: 'src', label: 'Image', type: 'image' },
      { key: 'alt', label: 'Alt Text', type: 'text' },
    ],
  },
  'aura.gallery': {
    type: 'array',
    itemFields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'text' },
      { key: 'desc', label: 'Description', type: 'textarea' },
      { key: 'image', label: 'Image', type: 'image' },
    ],
  },
  'aura.features': {
    type: 'array',
    itemFields: [
      { key: 'title', label: 'Feature Title', type: 'text' },
      { key: 'desc', label: 'Description', type: 'textarea' },
    ],
  },
  'aura.pillars': {
    type: 'array',
    itemFields: [
      { key: 'title', label: 'Pillar Title', type: 'text' },
      { key: 'desc', label: 'Description', type: 'textarea' },
    ],
  },
  'aura.security': {
    type: 'object',
    objectFields: [
      { key: 'headingLine1', label: 'Heading Line 1', type: 'text' },
      { key: 'headingLine2', label: 'Heading Line 2', type: 'text' },
      { key: 'image', label: 'Background Image', type: 'image' },
    ],
    arrayKey: 'cards',
    itemFields: [
      { key: 'title', label: 'Card Title', type: 'text' },
      { key: 'desc', label: 'Description', type: 'textarea' },
    ],
  },
  'aura.purpose': {
    type: 'object',
    objectFields: [
      { key: 'line1', label: 'Line 1', type: 'text' },
      { key: 'line2', label: 'Line 2', type: 'text' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'image', label: 'Background Image', type: 'image' },
    ],
  },
  'aura.cta': {
    type: 'object',
    objectFields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'textarea' },
      { key: 'buttonText', label: 'Button Text', type: 'text' },
    ],
  },

  // ANANDA PAGE
  'ananda.heroSlides': {
    type: 'array',
    itemFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'category', label: 'Category', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'textarea' },
      { key: 'ctaText', label: 'Button Text', type: 'text' },
      { key: 'src', label: 'Background Image', type: 'image' },
      { key: 'alt', label: 'Alt Text', type: 'text' },
    ],
  },
  'ananda.features': {
    type: 'array',
    itemFields: [
      { key: 'title', label: 'Capability Title', type: 'text' },
      { key: 'desc', label: 'Description', type: 'textarea' },
    ],
  },
  'ananda.capabilities': {
    type: 'array',
    itemFields: [
      { key: 'title', label: 'Capability Title', type: 'text' },
      { key: 'desc', label: 'Description', type: 'textarea' },
    ],
  },
  'ananda.duality': {
    type: 'object',
    objectFields: [
      { key: 'residentialLabel', label: 'Residential Toggle Label', type: 'text' },
      { key: 'commercialLabel', label: 'Commercial Toggle Label', type: 'text' },
      { key: 'resSolarImage', label: 'Residential: Solar & Shadow Photo', type: 'image' },
      { key: 'resEarthquakeImage', label: 'Residential: Earthquake Simulation Photo', type: 'image' },
      { key: 'resWindImage', label: 'Residential: Windflow CFD Photo', type: 'image' },
      { key: 'resFloodImage', label: 'Residential: Storm Flood Photo', type: 'image' },
      { key: 'commSolarImage', label: 'Commercial: Solar & Shadow Photo', type: 'image' },
      { key: 'commEarthquakeImage', label: 'Commercial: Earthquake Simulation Photo', type: 'image' },
      { key: 'commWindImage', label: 'Commercial: Airflow CFD Photo', type: 'image' },
      { key: 'commFloodImage', label: 'Commercial: Flood Hydrology Photo', type: 'image' },
    ],
  },
  'ananda.testimonials': {
    type: 'array',
    itemFields: [
      { key: 'name', label: 'Name', type: 'text' },
      { key: 'role', label: 'Role / Title', type: 'text' },
      { key: 'studio', label: 'Practice / Studio', type: 'text' },
      { key: 'quote', label: 'Testimonial Quote', type: 'textarea' },
      { key: 'image', label: 'Avatar Image', type: 'image' },
    ],
  },
  'ananda.mosaicStudies': {
    type: 'array',
    itemFields: [
      { key: 'title', label: 'Project Title', type: 'text' },
      { key: 'desc', label: 'Description', type: 'textarea' },
      { key: 'image', label: 'Project Image', type: 'image' },
    ],
  },
  'ananda.caseStudies': {
    type: 'array',
    itemFields: [
      { key: 'title', label: 'Project Title', type: 'text' },
      { key: 'desc', label: 'Description', type: 'textarea' },
      { key: 'image', label: 'Project Image', type: 'image' },
    ],
  },
  'ananda.cta': {
    type: 'object',
    objectFields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'desc', label: 'Description', type: 'textarea' },
      { key: 'buttonText', label: 'Button Text', type: 'text' },
    ],
  },

  // BLOGS PAGE
  'blogs.items': {
    type: 'array',
    itemFields: [
      { key: 'title', label: 'Article Title', type: 'text' },
      { key: 'categoryLabel', label: 'Category Tag', type: 'text' },
      { key: 'date', label: 'Publish Date', type: 'text' },
      { key: 'readTime', label: 'Read Time', type: 'text' },
      { key: 'desc', label: 'Summary', type: 'textarea' },
      { key: 'image', label: 'Cover Image', type: 'image' },
    ],
  },
  'blogs.blogs': {
    type: 'array',
    itemFields: [
      { key: 'title', label: 'Article Title', type: 'text' },
      { key: 'categoryLabel', label: 'Category Tag', type: 'text' },
      { key: 'date', label: 'Publish Date', type: 'text' },
      { key: 'readTime', label: 'Read Time', type: 'text' },
      { key: 'desc', label: 'Summary', type: 'textarea' },
      { key: 'image', label: 'Cover Image', type: 'image' },
    ],
  },

  // ABOUT US PAGE
  'about.hero': {
    type: 'object',
    objectFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'textarea' },
      { key: 'image', label: 'Hero Background Image', type: 'image' },
    ],
  },
  'about.mission': {
    type: 'object',
    objectFields: [
      { key: 'title', label: 'Mission Title', type: 'text' },
      { key: 'statement', label: 'Mission Statement', type: 'textarea' },
      { key: 'elaboration', label: 'Mission Elaboration', type: 'textarea' },
    ],
  },
  'about.studioStories': {
    type: 'array',
    itemFields: [
      { key: 'num', label: 'Story Number (e.g. 01)', type: 'text' },
      { key: 'tag', label: 'Tag (e.g. THE MAKER SPIRIT)', type: 'text' },
      { key: 'title', label: 'Story Title', type: 'text' },
      { key: 'desc', label: 'Description', type: 'textarea' },
      { key: 'image', label: 'Story Image', type: 'image' },
    ],
  },
  'about.lifecycleSteps': {
    type: 'array',
    itemFields: [
      { key: 'num', label: 'Step Number', type: 'text' },
      { key: 'title', label: 'Step Title', type: 'text' },
      { key: 'desc', label: 'Description', type: 'textarea' },
    ],
  },
  'about.perspectives': {
    type: 'array',
    itemFields: [
      { key: 'quote', label: 'Quote', type: 'textarea' },
      { key: 'name', label: 'Person Name', type: 'text' },
      { key: 'role', label: 'Role / Designation', type: 'text' },
      { key: 'org', label: 'Organization', type: 'text' },
      { key: 'image', label: 'Avatar / Photo', type: 'image' },
    ],
  },
  'about.cta': {
    type: 'object',
    objectFields: [
      { key: 'title', label: 'Headline / Title', type: 'text' },
      { key: 'subtitle', label: 'Description', type: 'textarea' },
      { key: 'buttonText', label: 'Button Text', type: 'text' },
    ],
  },

  // CAREERS PAGE
  'careers.hero': {
    type: 'object',
    objectFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'textarea' },
      { key: 'image', label: 'Hero Background Image', type: 'image' },
    ],
  },
  'careers.convictions': {
    type: 'array',
    itemFields: [
      { key: 'num', label: 'Principle Number', type: 'text' },
      { key: 'title', label: 'Principle Title', type: 'text' },
      { key: 'desc', label: 'Description', type: 'textarea' },
    ],
  },
  'careers.lifeBenches': {
    type: 'array',
    itemFields: [
      { key: 'tag', label: 'Tag (e.g. THE MAKER SPIRIT)', type: 'text' },
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'desc', label: 'Description', type: 'textarea' },
      { key: 'image', label: 'Bench Photo', type: 'image' },
    ],
  },
  'careers.items': {
    type: 'array',
    itemFields: [
      { key: 'title', label: 'Position Title', type: 'text' },
      { key: 'division', label: 'Division / Team', type: 'text' },
      { key: 'location', label: 'Location', type: 'text' },
      { key: 'type', label: 'Employment Type', type: 'text' },
      { key: 'experience', label: 'Experience Level', type: 'text' },
      { key: 'desc', label: 'Role Overview', type: 'textarea' },
    ],
  },
  'careers.careers': {
    type: 'array',
    itemFields: [
      { key: 'title', label: 'Position Title', type: 'text' },
      { key: 'division', label: 'Division / Team', type: 'text' },
      { key: 'location', label: 'Location', type: 'text' },
      { key: 'type', label: 'Employment Type', type: 'text' },
      { key: 'experience', label: 'Experience Level', type: 'text' },
      { key: 'desc', label: 'Role Overview', type: 'textarea' },
    ],
  },
  'careers.benefits': {
    type: 'array',
    itemFields: [
      { key: 'title', label: 'Benefit Title', type: 'text' },
      { key: 'desc', label: 'Description', type: 'textarea' },
    ],
  },
  'careers.cta': {
    type: 'object',
    objectFields: [
      { key: 'title', label: 'Headline / Title', type: 'text' },
      { key: 'subtitle', label: 'Description', type: 'textarea' },
      { key: 'buttonText', label: 'Button Text', type: 'text' },
    ],
  },

  // PRIVACY POLICY PAGE
  'privacyPolicy.hero': {
    type: 'object',
    objectFields: [
      { key: 'titleLine1', label: 'Title Line 1', type: 'text' },
      { key: 'titleLine2', label: 'Title Line 2 (Highlight)', type: 'text' },
      { key: 'intro', label: 'Introductory Statement', type: 'textarea' },
    ],
  },
  'privacyPolicy.sections': {
    type: 'array',
    itemFields: [
      { key: 'num', label: 'Section Badge (e.g. Section 01)', type: 'text' },
      { key: 'label', label: 'Navigation Label (e.g. 1. Privacy by Architecture)', type: 'text' },
      { key: 'title', label: 'Section Title', type: 'text' },
      { key: 'content', label: 'Policy Content (paragraphs)', type: 'textarea' },
      { key: 'bulletPoints', label: 'Clauses / Bullet Points (one per line)', type: 'textarea' },
      { key: 'officeHeading', label: 'Contact Box Heading (Black Box)', type: 'text' },
      { key: 'officeName', label: 'Contact Box Campus / Organization', type: 'text' },
      { key: 'officeAddress', label: 'Contact Box Address', type: 'text' },
      { key: 'contactEmail', label: 'Contact / DPO Email (optional)', type: 'text' },
    ],
  },

  // TERMS OF SERVICE PAGE
  'termsOfService.hero': {
    type: 'object',
    objectFields: [
      { key: 'titleLine1', label: 'Title Line 1', type: 'text' },
      { key: 'titleLine2', label: 'Title Line 2 (Highlight)', type: 'text' },
      { key: 'intro', label: 'Introductory Statement', type: 'textarea' },
    ],
  },
  'termsOfService.articles': {
    type: 'array',
    itemFields: [
      { key: 'badge', label: 'Article Badge (e.g. Article 01)', type: 'text' },
      { key: 'tag', label: 'Scope Tag (e.g. Preamble & Scope)', type: 'text' },
      { key: 'label', label: 'Navigation Label (e.g. 1. Preamble & Master Agreement)', type: 'text' },
      { key: 'title', label: 'Article Title', type: 'text' },
      { key: 'content', label: 'Article Content (paragraphs)', type: 'textarea' },
      { key: 'bulletPoints', label: 'Sub-clauses / Bullet Points (one per line)', type: 'textarea' },
      { key: 'contactEmail', label: 'Legal Contact Email (optional)', type: 'text' },
      { key: 'securityEmail', label: 'Security & Incident Desk Email (optional)', type: 'text' },
    ],
  },

  // SETTINGS & WEBSITE HEADER
  'settings.header': {
    type: 'object',
    objectFields: [
      { key: 'logo', label: 'Brand Logo Image', type: 'image' },
      { key: 'companyName', label: 'Company / Brand Name', type: 'text' },
      { key: 'regionText', label: 'Region / Country Label', type: 'text' },
      { key: 'signInText', label: 'Sign In Button Text', type: 'text' },
      { key: 'navProducts', label: 'Navigation: Products', type: 'text' },
      { key: 'navBlogs', label: 'Navigation: Blogs', type: 'text' },
      { key: 'navAbout', label: 'Navigation: About Us', type: 'text' },
      { key: 'navCareers', label: 'Navigation: Careers', type: 'text' },
    ],
  },
  // SETTINGS & WEBSITE FOOTER
  'settings.footer': {
    type: 'object',
    objectFields: [
      { key: 'logo', label: 'Footer Logo Image', type: 'image' },
      { key: 'companyName', label: 'Company / Brand Name', type: 'text' },
      { key: 'footerTagline', label: 'Footer Tagline / Bio', type: 'textarea' },
      { key: 'copyrightText', label: 'Copyright Notice', type: 'text' },
      { key: 'twitter', label: 'Twitter (X) URL', type: 'text' },
      { key: 'linkedin', label: 'LinkedIn Page URL', type: 'text' },
      { key: 'github', label: 'GitHub URL', type: 'text' },
      { key: 'contactEmail', label: 'Contact Email', type: 'text' },
      { key: 'contactPhone', label: 'Contact Phone', type: 'text' },
      { key: 'officeAddress', label: 'Office Address', type: 'textarea' },
    ],
  },
  'settings.commonCta': {
    type: 'object',
    objectFields: [
      { key: 'title', label: 'Default CTA Title', type: 'text' },
      { key: 'subtitle', label: 'Default CTA Description', type: 'textarea' },
      { key: 'buttonText', label: 'Default CTA Button Text', type: 'text' },
    ],
  },
  'privacyPolicy.contact': {
    type: 'object',
    objectFields: [
      { key: 'label', label: 'Direct Inquiry Box Heading', type: 'text' },
      { key: 'officeHeading', label: 'Contact Box Heading (Black Box)', type: 'text' },
      { key: 'officeName', label: 'Contact Box Campus / Organization', type: 'text' },
      { key: 'officeAddress', label: 'Contact Box Address', type: 'text' },
      { key: 'contactEmail', label: 'Direct Inquiry Email', type: 'text' },
    ],
  },
  'termsOfService.contact': {
    type: 'object',
    objectFields: [
      { key: 'label', label: 'Compliance Desk Heading', type: 'text' },
      { key: 'deskDescription', label: 'Desk Description', type: 'textarea' },
      { key: 'contactEmail', label: 'Compliance Desk Email', type: 'text' },
    ],
  },
}

// ==========================================
// IMAGE FIELD COMPONENT
// ==========================================
export const SECTION_COMPANIONS = {
  'home.geoSpatial': {
    targetSection: 'home',
    targetField: 'geoSpatialSlides',
    targetLabel: 'GeoSpatial Simulation Slides',
    currentTab: 'Overview Text',
    targetTab: 'Carousel Slides',
  },
  'home.geoSpatialSlides': {
    targetSection: 'home',
    targetField: 'geoSpatial',
    targetLabel: 'Ananda Overview',
    currentTab: 'Carousel Slides',
    targetTab: 'Overview Text',
  },
  'home.healthcare': {
    targetSection: 'home',
    targetField: 'healthcareSlides',
    targetLabel: 'Dara Showcase Slides',
    currentTab: 'Overview Text',
    targetTab: 'Carousel Slides',
  },
  'home.healthcareSlides': {
    targetSection: 'home',
    targetField: 'healthcare',
    targetLabel: 'Dara Overview',
    currentTab: 'Carousel Slides',
    targetTab: 'Overview Text',
  },
  'aura.board': {
    targetSection: 'aura',
    targetField: 'boardSlides',
    targetLabel: 'Aura Board Slides',
    currentTab: 'Overview Text',
    targetTab: 'Carousel Slides',
  },
  'aura.boardSlides': {
    targetSection: 'aura',
    targetField: 'board',
    targetLabel: 'Aura Overview',
    currentTab: 'Carousel Slides',
    targetTab: 'Overview Text',
  },
  'home.board': {
    targetSection: 'aura',
    targetField: 'boardSlides',
    targetLabel: 'Aura Board Slides',
    currentTab: 'Overview Text',
    targetTab: 'Carousel Slides',
  },
  'privacyPolicy.hero': {
    targetSection: 'privacyPolicy',
    targetField: 'sections',
    targetLabel: 'Policy Clauses & Sections',
    currentTab: 'Hero Header',
    targetTab: 'Policy Clauses',
  },
  'privacyPolicy.sections': {
    targetSection: 'privacyPolicy',
    targetField: 'hero',
    targetLabel: 'Privacy Hero Header',
    currentTab: 'Policy Clauses',
    targetTab: 'Hero Header',
  },
  'termsOfService.hero': {
    targetSection: 'termsOfService',
    targetField: 'articles',
    targetLabel: 'Terms Articles & Clauses',
    currentTab: 'Hero Header',
    targetTab: 'Articles & Clauses',
  },
  'termsOfService.articles': {
    targetSection: 'termsOfService',
    targetField: 'hero',
    targetLabel: 'Terms Hero Header',
    currentTab: 'Articles & Clauses',
    targetTab: 'Hero Header',
  },
  'settings.header': {
    targetSection: 'settings',
    targetField: 'footer',
    targetLabel: 'Website Footer',
    currentTab: 'Website Header',
    targetTab: 'Website Footer',
  },
  'settings.footer': {
    targetSection: 'settings',
    targetField: 'header',
    targetLabel: 'Website Header',
    currentTab: 'Website Footer',
    targetTab: 'Website Header',
  },
}

