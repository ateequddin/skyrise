export const faqCategories = [
  'General',
  'Residential Construction',
  'Villa Construction',
  'Commercial Projects',
  'Renovation',
  'Design and Planning',
  'Project Process',
  'Enquiries',
] as const

export type FaqCategory = (typeof faqCategories)[number]
export type FaqEntry = {
  category: FaqCategory
  question: string
  answer: string
  link?: { href: string; label: string }
}

export const faqs: FaqEntry[] = [
  {
    category: 'General',
    question: 'How much does it cost to build a home?',
    answer: 'There is no single reliable figure for every home. Cost depends on built-up area, site conditions, design, structural requirements, material and finish choices, and agreed scope. This website does not show a price without verified, approved rates.',
    link: { href: '/construction-cost-estimator', label: 'Prepare a construction requirement summary' },
  },
  {
    category: 'General',
    question: 'Does the cost estimator provide a construction quote?',
    answer: 'No. The estimator organises project requirements only; it does not calculate or promise a price. A project-specific quotation needs confirmed drawings, specifications, site information and scope.',
    link: { href: '/construction-cost-estimator', label: 'Open the requirement estimator' },
  },
  {
    category: 'Residential Construction',
    question: 'What should I prepare before discussing a new home?',
    answer: 'If available, note the project location, plot dimensions, who will use the home, approximate room needs, preferred floor count and any important site constraints. It is fine to leave uncertain decisions open for discussion.',
    link: { href: '/home-configurator', label: 'Create a home requirements brief' },
  },
  {
    category: 'Villa Construction',
    question: 'What should I consider when planning a villa?',
    answer: 'Think about how indoor and outdoor spaces should connect, privacy, room adjacencies, parking, storage and future household needs. Site conditions and local requirements need professional review before the design is settled.',
    link: { href: '/home-configurator', label: 'Organise your home preferences' },
  },
  {
    category: 'Commercial Projects',
    question: 'What information is useful for a commercial project discussion?',
    answer: 'A proposed use, project location, approximate area, operational needs and any known site or access constraints can help frame an initial discussion. Project-specific feasibility, approvals and technical requirements need qualified review.',
    link: { href: '/contact#site-visit', label: 'Discuss a commercial project' },
  },
  {
    category: 'Renovation',
    question: 'What should I share when enquiring about renovation?',
    answer: 'Describe the areas you are considering, the condition or age of the property if known, the changes you have in mind and any existing drawings or photographs you can share. A site-specific assessment is needed to understand the work involved.',
    link: { href: '/contact#site-visit', label: 'Start a project enquiry' },
  },
  {
    category: 'Design and Planning',
    question: 'What should I decide before starting a floor plan?',
    answer: 'Start with how people will use each space: room functions, privacy, daylight, ventilation, storage, circulation, parking and future needs. Share plot information and known site constraints with a qualified architect or design professional before plans are finalised.',
    link: { href: '/construction-guide', label: 'Read the construction planning guide' },
  },
  {
    category: 'Design and Planning',
    question: 'Can the home configurator create architectural drawings?',
    answer: 'No. It records stated preferences in a project brief. It does not create drawings, assess structural feasibility or replace advice from an architect or engineer.',
    link: { href: '/home-configurator', label: 'Build a requirements brief' },
  },
  {
    category: 'Design and Planning',
    question: 'How should I think about room, kitchen and living requirements?',
    answer: 'Consider who will use each space, how rooms connect, privacy, circulation, storage and likely furniture or equipment. Treat early preferences as a brief to discuss with a qualified design professional, not as a ready-to-build layout.',
    link: { href: '/home-configurator', label: 'Organise your home requirements' },
  },
  {
    category: 'Project Process',
    question: 'Which permissions are needed for my project?',
    answer: 'Requirements depend on location, land status, building type, proposed use, dimensions and current rules. Confirm the applicable process with the relevant local authority and a qualified local professional. This website does not provide legal or approval advice.',
  },
  {
    category: 'Project Process',
    question: 'Can you guarantee an approval or a specific approval time?',
    answer: 'No. Decisions and review periods are determined by the relevant authority and depend on the project and submitted documents. Any project schedule should account for this uncertainty.',
  },
  {
    category: 'Project Process',
    question: 'How should I choose construction materials?',
    answer: 'Compare materials against the design, intended use, site conditions, performance needs, maintenance and available documentation. Ask the responsible project professionals to record agreed product types, samples and substitutions in the specifications.',
  },
  {
    category: 'Project Process',
    question: 'Can I change finishes after construction starts?',
    answer: 'Changes may affect cost, availability, coordination and work sequence. Discuss each change with the project team and confirm its scope and implications in writing before it is implemented.',
  },
  {
    category: 'Project Process',
    question: 'How long will my construction project take?',
    answer: 'Duration depends on project size, design decisions, approvals, site conditions, procurement, weather, labour and scope changes. A realistic schedule can be discussed once the scope and dependencies are understood; no fixed completion time is guaranteed here.',
  },
  {
    category: 'Project Process',
    question: 'What can delay construction?',
    answer: 'Common factors include incomplete information, late design or finish decisions, approval dependencies, unexpected ground conditions, material availability, weather and agreed scope changes. Identifying dependencies early helps the project team plan around them.',
  },
  {
    category: 'Project Process',
    question: 'How do I keep track of decisions during a build?',
    answer: 'Keep an agreed set of drawings and specifications, record decisions and changes in writing, and review open questions and upcoming work with the project team. Confirm who is responsible for approvals, selections and progress updates.',
  },
  {
    category: 'Project Process',
    question: 'What should I check at handover?',
    answer: 'Review completed work against the agreed scope, note outstanding items, check agreed systems and fixtures, and collect relevant product information and documents. The appropriate checks depend on the project; ask the responsible professionals for project-specific guidance.',
    link: { href: '/construction-guide', label: 'Review the planning checklist' },
  },
  {
    category: 'Enquiries',
    question: 'What should I prepare before requesting a site visit?',
    answer: 'Share the project location, broad project type and what you hope to understand. If available, bring plot measurements, site documents, photographs and existing drawings. Confirm the visit scope and next steps with the team.',
    link: { href: '/contact#site-visit', label: 'Request a site visit' },
  },
  {
    category: 'Enquiries',
    question: 'What happens after I prepare an enquiry?',
    answer: 'After you submit the short form, your enquiry is saved in the website lead system and you receive a reference. The team can use your mobile number to follow up. Opening WhatsApp afterward is optional.',
    link: { href: '/contact#site-visit', label: 'Start a guided project enquiry' },
  },
]
