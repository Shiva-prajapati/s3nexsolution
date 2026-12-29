import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Menu,
  Mouse,
  X,
  ShoppingBag,
  LayoutDashboard,
  Users,
  ChartSpline,
  Box,
  Check,
  Globe,
  MessageSquare,
  CalendarCheck,
} from 'lucide-react'
import { Brand, ProductPhoto, Start, money, pad } from './ui'
import { demos, type Enquire } from './config'
import Sculpture from './Sculpture'

export const nav = ['Home', 'Services', 'Solutions', 'Our Work', 'About', 'Contact']
export const toId = (item: string) => item.toLowerCase().replace('our ', '')
export function Header({ enquire }: { enquire: Enquire }) {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('home')
  const [active, setActive] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const targets = nav.map((item) => document.getElementById(toId(item))!)
    const scroll = () => {
      setActive(scrollY > 25)
      const nearest = targets
        .filter((el) => el && el.getBoundingClientRect().top <= innerHeight * 0.36)
        .sort((a, b) => b.offsetTop - a.offsetTop)[0]
      setCurrent(nearest?.id ?? 'home')
    }
    scroll()
    const esc = (e: KeyboardEvent) => {
      if (open && e.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('keydown', esc)
    }
  }, [open])
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {open && <div className="veil" onClick={() => setOpen(false)} />}
      <header
        className={(active ? 'scrolled ' : '') + (open ? 'menu-open' : '')}
        onClick={(e) => {
          if ((e.target as Element).closest('a')) setOpen(false)
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
        }}
      >
        <div className="wrap nav">
          <Brand />
          <div className="nav-actions">
            <Start
              subtle
              onClick={() => {
                setOpen(false)
                enquire()
              }}
            />
            <button
              className="toggle"
              ref={toggle}
              aria-expanded={open}
              aria-controls="navigation"
              aria-label={open ? 'Close navigation' : 'Open navigation'}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
          <nav id="navigation" aria-label="Main">
            {nav.map((item) => (
              <a
                key={item}
                aria-current={current === toId(item) ? 'location' : undefined}
                href={'#' + toId(item)}
              >
                {item}
              </a>
            ))}
          </nav>
        </div>
      </header>
    </>
  )
}

export function Preview({ type }: { type: number }) {
  const shop = type === 1,
    gym = type === 2
  return (
    <div className={'preview type-' + type} aria-hidden="true">
      <div className="preview-bar">
        <i />
        <i />
        <i />
        <span>
          {
            ['Website', 'Storefront', 'Club overview', 'Sales overview', 'Appointments', 'Workflow'][
              type
            ]
          }
        </span>
      </div>
      {type === 0 ? (
        <img src="./warriors-sm.webp" width="650" height="420" loading="lazy" alt="" />
      ) : shop ? (
        <div className="preview-shop">
          <b>
            Studio Collection <ShoppingBag size={16} />
          </b>
          {['Stereo headphones', 'Mechanical keyboard', 'Sport watch'].map((name, i) => (
            <div key={name}>
              <ProductPhoto name={name} index={i} />
              {name}
              <strong>{money([6490, 3950, 8500][i])}</strong>
            </div>
          ))}
        </div>
      ) : type < 4 ? (
        <div className="mock-chart">
          <div>
            <LayoutDashboard />
            <Users />
            <ChartSpline />
            <Box />
          </div>
          <span>
            Monthly revenue<b>{money(gym ? 84500 : 126400)}</b>
          </span>
          <div className="bars">
            {[24, 39, 35, 42, 56, 50, 62, 46, 70, 63, 67, 87, 66, 90, 81, 98].map((v, i) => (
              <i key={i} style={{ height: v + '%', animationDelay: i * 30 + 'ms' }} />
            ))}
          </div>
          <small>
            {gym ? 'Memberships' : 'Sales'} <b>Sample · 16 weeks</b>
          </small>
        </div>
      ) : (
        <div className="mock-flow">
          {(type === 4
            ? ['Consultation booked', 'Calendar updated', 'Customer confirmed']
            : ['Website enquiry', 'Lead assigned', 'Welcome message']
          ).map((v, i) => {
            const Icon = [Globe, CalendarCheck, MessageSquare][i]
            return (
              <div key={v}>
                <Icon />
                {v}
                <Check />
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
const headline = 'Technology That Moves Business Forward.'
function TypedHeadline({ delay }: { delay: number }) {
  const words = headline.split(' ')
  let character = 0
  return (
    <h1 aria-label={headline}>
      {words.map((word, i) => (
        <span key={word} className={'word word-' + i} aria-hidden="true">
          {[...word].map((letter, j) => {
            const index = character++
            const color =
              i < 3
                ? undefined
                : 'hsl(' + (213 + (index - 19) * 0.62) + ' 100% ' + (77 - (index - 19) * 1.16) + '%)'
            return (
              <span key={j} style={{ color, animationDelay: delay + index * 39 + 'ms' }}>
                {letter}
              </span>
            )
          })}
        </span>
      ))}
    </h1>
  )
}

export function Hero({
  enquire,
  showDemo,
  intro,
}: {
  enquire: Enquire
  showDemo: (n: number) => void
  intro: boolean
}) {
  const typingDelay = useRef(intro ? 680 : 120)
  const [slide, setSlide] = useState(0)
  const type = [0, 1, 3][slide]
  return (
    <section id="home" className="hero">
      <div className="wrap hero-inner">
        <div className="art">
          <div className="halo" />
          <div className="display" key={type}>
            {!slide ? (
              <Sculpture />
            ) : (
              <button className="show-demo" onClick={() => showDemo(type - 1)}>
                <Preview type={type} />
                <span>
                  Try {demos[type - 1]} Demo <ArrowUpRight size={16} />
                </span>
              </button>
            )}
          </div>
        </div>
        <div className="hero-copy">
          <TypedHeadline delay={typingDelay.current} />
          <p>
            S3NEX Technologies builds high-performance websites,{' '}
            <span style={{ whiteSpace: 'nowrap' }}>e-commerce</span> platforms and custom software that
            help businesses operate smarter and grow digitally.
          </p>
          <div className="actions">
            <Start onClick={() => enquire()} />
            <a className="button subtle" href="#work">
              Explore Our Work <ArrowDown size={18} />
            </a>
          </div>
        </div>
        <div className="hero-foot">
          <a href="#work" className="scroll-link">
            <Mouse strokeWidth={1.5} size={21} /> <span>Scroll to explore</span>
          </a>
          <div className="slide-controls">
            <div className="count" aria-live="polite">
              <span className="sr">
                {['S3NEX sculpture', 'Storefront preview', 'Sales dashboard preview'][slide]}
              </span>
              {pad(slide + 1)}
              <span className="track">
                <i style={{ transform: 'translateX(' + slide * 100 + '%)' }} />
              </span>
              <span>03</span>
            </div>
            <button
              className="circle"
              aria-label="Previous visual"
              onClick={() => setSlide((slide + 2) % 3)}
            >
              <ArrowLeft size={18} />
            </button>
            <button
              className="circle"
              aria-label="Next visual"
              onClick={() => setSlide((slide + 1) % 3)}
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
