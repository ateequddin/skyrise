import { Link } from '../router'
import { ArrowIcon, PageShell } from '../components/SiteLayout'
import type { PlanningHandoff } from '../components/PlanningTools'

const stages = [
  {
    id: 'requirements-consultation',
    title: 'Initial requirements and consultation',
    purpose: 'Clarify what you are considering and what matters most before detailed design begins.',
    description: 'A first discussion can help organise the project type, broad scope, location and questions that need further review. It is a starting point, not a commitment or a confirmed company workflow.',
    considerations: ['Note the intended use, who will use the spaces and any future needs.', 'Gather what you already know about the location, plot and existing property.', 'List priorities, questions and any decisions you have not made yet.'],
  },
  {
    id: 'site-assessment',
    title: 'Site and plot assessment',
    purpose: 'Understand the physical conditions and available information about the site.',
    description: 'Plot dimensions, levels, access, ground conditions and existing services can affect design and construction decisions. Online guidance cannot verify a boundary, soil condition or site constraint.',
    considerations: ['Collect available plot dimensions, site documents and existing drawings.', 'Record road access, neighbouring buildings, visible services and level changes.', 'Ask qualified local professionals whether a survey or ground investigation is appropriate.'],
  },
  {
    id: 'architectural-planning',
    title: 'Architectural planning and design',
    purpose: 'Turn household or business needs and site information into a coordinated design brief.',
    description: 'An architect or design professional can explore layout, circulation, privacy, daylight and the relationship between indoor and outdoor spaces. A preferences list is not a plan or feasibility assessment.',
    considerations: ['Describe room functions, adjacencies, storage and future requirements.', 'Set priorities for daylight, ventilation, privacy and movement through the building.', 'Share style preferences and questions with the design professional.'],
  },
  {
    id: 'structural-engineering',
    title: 'Structural and engineering planning',
    purpose: 'Coordinate the building design with structural, services and site requirements.',
    description: 'Structural and building-services decisions should respond to the project design, site information and applicable professional standards. Qualified professionals need to prepare or review project-specific technical work.',
    considerations: ['Share current architectural information with the relevant engineers.', 'Discuss ground information and any investigations that may be needed.', 'Coordinate structural, electrical, plumbing and other services before work is concealed.'],
  },
  {
    id: 'budget-scope',
    title: 'Budget and scope discussion',
    purpose: 'Clarify what work is being considered and which assumptions need to be confirmed.',
    description: 'Budget discussions are more useful when the scope, drawings, specifications and site information are understood. A preliminary requirements summary is not a quotation or a guaranteed budget.',
    considerations: ['Separate essential requirements from preferences that may be decided later.', 'Discuss the intended construction scope, finish preferences and exclusions.', 'Record assumptions and changes for review with the project team.'],
  },
  {
    id: 'permissions-approvals',
    title: 'Permissions and approvals, where applicable',
    purpose: 'Find out which local requirements and approvals apply to the particular project.',
    description: 'Requirements depend on location, land status, building type and current rules. Confirm them with the relevant local authority and qualified local professionals; this guide is not legal advice and cannot confirm an approval.',
    considerations: ['Ask which applications, drawings and supporting documents may be required.', 'Confirm who is responsible for preparing, submitting and tracking each item.', 'Allow for authority review and do not assume approval or a specific review period.'],
  },
  {
    id: 'construction-execution',
    title: 'Construction planning and execution',
    purpose: 'Coordinate agreed drawings, work sequence, responsibilities and decisions during the build.',
    description: 'Before work proceeds, the project team and owner need a shared understanding of the current information, scope and communication responsibilities. Actual methods and sequence vary by project.',
    considerations: ['Use current, agreed drawings and specifications for coordination.', 'Clarify who handles decisions, changes, site questions and progress updates.', 'Discuss procurement, work sequencing and inspection points with the responsible team.'],
  },
  {
    id: 'quality-handover',
    title: 'Quality checks and handover',
    purpose: 'Review completed work, record outstanding items and collect available project information.',
    description: 'Close-out checks should relate to the agreed scope and be carried out with the responsible project professionals. The appropriate checks and documents depend on the project.',
    considerations: ['Review completed work against the agreed scope and current drawings.', 'Record outstanding items, responsible parties and follow-up arrangements.', 'Collect available product information, operating guidance and project documents.'],
  },
]

const checklist = [
  'Confirm plot boundaries, dimensions and levels with appropriate professionals.',
  'Gather land, site and existing utility information for review.',
  'Write down household needs, priorities and future requirements.',
  'Review the floor plan, access, light, ventilation, privacy and storage.',
  'Confirm approvals and responsibilities with the relevant authority and local professionals.',
  'Coordinate architectural, structural and building-services drawings.',
  'Record agreed materials, finishes, samples and approved substitutions.',
  'Discuss inspection points and communication responsibilities.',
  'Prepare a handover list and collect available product and project documents.',
]

const checklistText = `THE SKY RISE CONSTRUCTIONS — HOME BUILD PLANNING CHECKLIST\n\n${checklist.map((item) => `☐ ${item}`).join('\n')}\n\nGeneral planning aid only. Confirm project-specific requirements with the relevant local authority and qualified professionals.`
const checklistDownload = `data:text/plain;charset=utf-8,${encodeURIComponent(checklistText)}`

export function ConstructionGuidePage() {
  const planningHandoff: PlanningHandoff = {
    source: 'construction-guide',
    items: [{ label: 'Planning guide context', value: 'I reviewed the general construction planning guide and would like to discuss my project.' }],
  }

  return (
    <PageShell className="resource-page guide-page">
      <section className="resource-masthead guide-masthead">
        <div className="resource-masthead-copy">
          <p className="eyebrow">THE HOMEOWNER’S FIELD GUIDE</p>
          <h1>Plan with clarity.<br /><em>Build with confidence.</em></h1>
          <p>A practical introduction to the decisions that shape a home build—from understanding your plot through to the final handover.</p>
          <a className="underlined-link" href="#guide-stages">Explore the guide <ArrowIcon /></a>
        </div>
        <figure className="resource-masthead-figure">
          <img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1500&q=85" alt="Contemporary residential architecture with a landscaped garden" fetchPriority="high" />
          <figcaption>Architectural reference imagery · Not a Sky Rise project</figcaption>
        </figure>
      </section>

      <section className="guide-layout section-pad" id="guide-stages">
        <aside className="guide-aside">
          <p className="eyebrow">IN THIS GUIDE</p>
          <nav aria-label="Construction guide contents">
            {stages.map((stage, index) => <a href={`#${stage.id}`} key={stage.id}><span>{String(index + 1).padStart(2, '0')}</span>{stage.title}</a>)}
            <a href="#common-mistakes"><span>!</span>Common mistakes</a>
            <a href="#planning-checklist"><span>✓</span>Planning checklist</a>
          </nav>
          <p className="guide-authority-note">General educational information only—not a guarantee or a substitute for professional legal, engineering, architectural or regulatory advice. Confirm project-specific requirements with the relevant local authority and qualified professionals.</p>
        </aside>
        <div className="guide-content">
          <div className="guide-opening">
            <p className="eyebrow">A THOUGHTFUL START</p>
            <h2>Good decisions begin<br />before the first <em>pour.</em></h2>
            <p>A home build involves connected decisions about land, design, structure, services and finishes. Use this guide to prepare better questions; it is not legal, engineering or architectural advice.</p>
          </div>
          <ol className="guide-stages">
            {stages.map((stage, index) => (
              <li key={stage.id}>
                <details className="guide-stage" id={stage.id}>
                  <summary>
                    <span className="guide-stage-number">{String(index + 1).padStart(2, '0')}</span>
                    <span className="guide-stage-heading"><span>{stage.title}</span><small>{stage.purpose}</small></span>
                    <span className="guide-stage-toggle" aria-hidden="true">+</span>
                  </summary>
                  <div className="guide-stage-content">
                    <p>{stage.description}</p>
                    <h3>What to consider</h3>
                    <ul>{stage.considerations.map((item) => <li key={item}>{item}</li>)}</ul>
                  </div>
                </details>
              </li>
            ))}
          </ol>
          <section className="guide-mistakes" id="common-mistakes">
            <p className="eyebrow">LEARN FROM THE PROCESS</p>
            <h2>Common oversights<br /><em>worth avoiding.</em></h2>
            <ul>
              <li>Starting design without confirmed plot dimensions or a clear site brief.</li>
              <li>Making room, fixture or finish decisions after related work is already underway.</li>
              <li>Assuming a general online article confirms a local approval or legal requirement.</li>
              <li>Changing materials or scope without documenting the cost and sequencing implications.</li>
              <li>Closing walls or ceilings before agreed inspections and service coordination.</li>
            </ul>
          </section>
          <section className="guide-checklist" id="planning-checklist">
            <p className="eyebrow">KEEP THIS CLOSE</p>
            <h2>A practical planning<br /><em>checklist.</em></h2>
            <ul>{checklist.map((item) => <li key={item}>{item}</li>)}</ul>
            <a className="button button-dark" href={checklistDownload} download="sky-rise-home-planning-checklist.txt">Download the checklist <ArrowIcon /></a>
          </section>
          <nav className="guide-related" aria-label="Related resources">
            <p className="eyebrow">KEEP LEARNING</p>
            <Link to="/faqs">Browse construction FAQs <ArrowIcon /></Link>
            <Link to="/construction-cost-estimator">Prepare a project summary <ArrowIcon /></Link>
            <Link to="/home-configurator">Build your home brief <ArrowIcon /></Link>
          </nav>
        </div>
      </section>
      <section className="resource-cta">
        <div><p className="eyebrow eyebrow-light">A CLEARER FIRST CONVERSATION</p><h2>Bring your ideas<br /><em>into focus.</em></h2><p>Organise your home requirements or talk with the team about arranging a site visit.</p></div>
        <div className="resource-cta-actions">
          <Link className="button button-light" to="/home-configurator">Open the home configurator <ArrowIcon /></Link>
          <Link className="button button-outline-light" to="/contact#site-visit" state={{ planningHandoff }}>Discuss your project <ArrowIcon /></Link>
        </div>
      </section>
    </PageShell>
  )
}
