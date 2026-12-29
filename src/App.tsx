import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Header, Hero } from './Hero'
import { Work, Services, Growth, Company } from './Sections'
import { Contact, Footer, type Request } from './Contact'
import { demos, type Enquire } from './config'
import { Brand, Start } from './ui'
import './sections.css'

const Demo = lazy(() => import('./demos/Demo'))
function visit(id: string) {
  if (location.hash !== '#' + id) history.pushState(null, '', '#' + id)
  const target = document.getElementById(id)!
  target.tabIndex = -1
  target.focus({ preventScroll: true })
  target.scrollIntoView()
}
function brandReveal() {
  if (location.hash || matchMedia('(prefers-reduced-motion:reduce)').matches) return false
  try {
    if (sessionStorage.getItem('s3nex-visited')) return false
    sessionStorage.setItem('s3nex-visited', '1')
    return true
  } catch {
    return false
  }
}
export default function App() {
  const [intro, show] = useState(brandReveal)
  const [request, select] = useState<Request>({})
  const [demo, setDemo] = useState(0)
  const [ready, load] = useState(false)
  const solutions = useRef<HTMLElement>(null)
  const enquire: Enquire = (service, subject, industry) => {
    if (service !== undefined) select({ service, subject, industry })
    requestAnimationFrame(() => visit('contact'))
  }
  function showDemo(index: number) {
    setDemo(index)
    load(true)
    requestAnimationFrame(() => visit('solutions'))
  }
  useEffect(() => {
    const sections = document.querySelectorAll('.section')
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add('view')
            reveal.unobserve(entry.target)
          }
      },
      { rootMargin: '0px 0px 10%' },
    )
    sections.forEach((s) => reveal.observe(s))
    const prepare = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          load(true)
          prepare.disconnect()
        }
      },
      { rootMargin: '750px' },
    )
    prepare.observe(solutions.current!)
    if (location.hash)
      requestAnimationFrame(() =>
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }),
      )
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const button = (e.target as Element).closest<HTMLElement>('.button')
      if (!button) return
      const rect = button.getBoundingClientRect()
      button.style.setProperty('--mx', (e.clientX - rect.left - rect.width / 2) * 0.04 + 'px')
      button.style.setProperty('--my', (e.clientY - rect.top - rect.height / 2) * 0.1 + 'px')
    }
    document.addEventListener('pointermove', move)
    return () => {
      reveal.disconnect()
      prepare.disconnect()
      document.removeEventListener('pointermove', move)
    }
  }, [])
  return (
    <>
      {intro && (
        <div
          className="intro"
          inert
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget) show(false)
          }}
        >
          <Brand />
        </div>
      )}
      <Header enquire={enquire} />
      <main id="main">
        <Hero enquire={enquire} showDemo={showDemo} intro={intro} />
        <Work enquire={enquire} />
        <Services enquire={enquire} showDemo={showDemo} />
        <section id="solutions" ref={solutions} className="section">
          <div className="wrap">
            <div className="section-head">
              <div>
                <div className="kicker">Interactive demos</div>
                <h2>Explore Our Solutions.</h2>
              </div>
              <p>Experience how our technology can simplify your business operations.</p>
            </div>
            <div className="options demo-select">
              {demos.map((title, i) => (
                <button
                  key={title}
                  aria-pressed={i === demo}
                  onClick={() => {
                    load(true)
                    setDemo(i)
                  }}
                >
                  {title}
                </button>
              ))}
            </div>
            <div className="demo">
              <div className="notice">
                Interactive demo · Sample data only · No payments or messages sent
              </div>
              <Suspense fallback={<p role="status">Loading demo…</p>}>
                {ready && <Demo index={demo} />}
              </Suspense>
            </div>
            <div className="request">
              <Start
                onClick={() =>
                  enquire(demo + 1, 'I would like to discuss the ' + demos[demo] + ' platform demo.')
                }
              >
                Request This Solution
              </Start>
            </div>
          </div>
        </section>
        <Growth />
        <Company enquire={enquire} />
        <Contact request={request} select={select} />
      </main>
      <Footer enquire={enquire} />
    </>
  )
}
