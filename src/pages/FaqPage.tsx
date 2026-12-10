import { useMemo, useState } from 'react'
import { Link } from '../router'
import { ArrowIcon, PageShell } from '../components/SiteLayout'
import { faqCategories, faqs, type FaqCategory } from '../data/faqs'

export function FaqPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<FaqCategory | 'All questions'>('All questions')
  const visibleFaqs = useMemo(() => {
    const search = query.trim().toLocaleLowerCase()
    return faqs.filter((item) => (
      (category === 'All questions' || item.category === category)
      && (!search || `${item.question} ${item.answer} ${item.category}`.toLocaleLowerCase().includes(search))
    ))
  }, [category, query])

  return (
    <PageShell className="resource-page faq-page">
      <header className="faq-masthead">
        <p className="eyebrow">STRAIGHTFORWARD ANSWERS</p>
        <h1>Good questions<br /><em>build better projects.</em></h1>
        <p>Explore practical guidance on planning, costs, materials and construction. Answers are general; confirm project-specific matters with qualified professionals and relevant authorities.</p>
        <div className="faq-masthead-index"><span>01</span><span>PLAN</span><i /><span>02</span><span>BUILD</span><i /><span>03</span><span>REVIEW</span></div>
      </header>

      <section className="faq-browser section-pad" aria-labelledby="faq-list-heading">
        <div className="faq-tools">
          <label className="faq-search">
            <span>Search questions</span>
            <input onChange={(event) => setQuery(event.target.value)} placeholder="Try “timeline” or “approvals”" type="search" value={query} />
          </label>
          <div className="faq-filters" role="group" aria-label="Filter questions by category">
            {(['All questions', ...faqCategories] as const).map((item) => (
              <button
                aria-pressed={category === item}
                className={category === item ? 'faq-filter is-active' : 'faq-filter'}
                key={item}
                onClick={() => setCategory(item)}
                type="button"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="faq-results">
          <div className="faq-results-heading">
            <div><p className="eyebrow">THE RESOURCE DESK</p><h2 id="faq-list-heading">{category === 'All questions' ? 'Frequently asked' : category}<br /><em>questions.</em></h2></div>
            <span aria-live="polite" role="status">{visibleFaqs.length} {visibleFaqs.length === 1 ? 'answer' : 'answers'}</span>
          </div>
          {visibleFaqs.length ? (
            <div className="faq-accordion">
              {visibleFaqs.map((item, index) => (
                <details className="faq-item" key={item.question}>
                  <summary><span className="faq-number">{String(index + 1).padStart(2, '0')}</span><span className="faq-question">{item.question}</span><span className="faq-symbol" aria-hidden="true">+</span></summary>
                  <div className="faq-answer">
                    <p className="eyebrow">{item.category}</p>
                    <p>{item.answer}</p>
                    {item.link && <Link className="faq-answer-link" to={item.link.href}>{item.link.label} <ArrowIcon /></Link>}
                  </div>
                </details>
              ))}
            </div>
          ) : (
            <p className="faq-empty" role="status">No questions match those filters. Try another search or choose “All questions”.</p>
          )}
        </div>
      </section>
      <section className="faq-related">
        <div><p className="eyebrow eyebrow-light">NEXT STEPS</p><h2>Make your next<br /><em>decision clearer.</em></h2></div>
        <div className="faq-related-links">
          <Link to="/construction-guide"><span>01</span>Read the construction planning guide <ArrowIcon /></Link>
          <Link to="/construction-cost-estimator"><span>02</span>Prepare a construction requirement summary <ArrowIcon /></Link>
          <Link to="/home-configurator"><span>03</span>Shape a home project brief <ArrowIcon /></Link>
          <Link to="/contact#site-visit"><span>04</span>Discuss your project with the team <ArrowIcon /></Link>
        </div>
      </section>
    </PageShell>
  )
}
