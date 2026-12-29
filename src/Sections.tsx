import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Globe2,
  ShoppingBag,
  ContactRound,
  Layers,
  Minus,
  Plus,
  CircleCheck,
  Clock3,
} from 'lucide-react'
import { industries, processSteps, projects, services, type Enquire } from './config'
import { external, Modal, pad, Start } from './ui'
import { Preview } from './Hero'

export function Work({ enquire }: { enquire: Enquire }) {
  return (
    <section className="section" id="work">
      <div className="wrap">
        <div className="section-head">
          <div>
            <div className="kicker">Client projects</div>
            <h2>Selected Work</h2>
          </div>
          <p>Explore the digital platforms and business solutions developed by S3NEX Technologies.</p>
        </div>
        {projects.map((project) => (
          <article className="project" key={project.url}>
            <a href={project.url} {...external}>
              <div className="devices">
                <div className="desktop">
                  <img
                    width="1440"
                    height="930"
                    src={'./' + project.desktop}
                    srcSet={'./' + project.desktopSmall + ' 650w, ./' + project.desktop + ' 1440w'}
                    sizes="(max-width:740px) 72vw,40vw"
                    loading="lazy"
                    alt={project.name + ' desktop homepage'}
                  />
                </div>
                <div className="phone">
                  <img
                    width="780"
                    height="1688"
                    src={'./' + project.mobile}
                    srcSet={'./' + project.mobileSmall + ' 310w, ./' + project.mobile + ' 780w'}
                    sizes="(max-width:740px) 20vw,11vw"
                    loading="lazy"
                    alt={project.name + ' mobile homepage'}
                  />
                </div>
              </div>
              <div className="project-copy">
                <span className="project-industry">{project.industry}</span>
                <h3>
                  {project.name} <ArrowUpRight />
                </h3>
                <span className="domain">{new URL(project.url).host}</span>
                <h4>{project.category}</h4>
                <p>{project.description}</p>
                <div className="tags">
                  {project.features.map((f) => (
                    <span key={f}>{f}</span>
                  ))}
                </div>
                <span className="button subtle">
                  Visit Live Website <ArrowUpRight size={17} />
                </span>
              </div>
            </a>
            <button
              className="similar text-link"
              onClick={() =>
                enquire(project.service, 'I would like a solution similar to ' + project.name + '.')
              }
            >
              Request a Similar Solution <ArrowRight size={16} />
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}
export function Services({ enquire, showDemo }: { enquire: Enquire; showDemo: (n: number) => void }) {
  const [selected, set] = useState(0)
  const [detail, setDetail] = useState(false)
  const service = services[selected]
  return (
    <section className="section" id="services">
      <div className="wrap">
        <div className="kicker">Our services</div>
        <h2>
          Digital Solutions Built <br />
          Around Your Business.
        </h2>
        <div className="service-grid">
          <div className="feature-art">
            <div key={selected}>
              <Preview type={selected} />
            </div>
            <div className="feature-copy" key={'c' + selected}>
              <p>{service.copy}</p>
              <button className="text-link" onClick={() => setDetail(true)}>
                Explore Solution <ArrowRight size={16} />
              </button>
            </div>
          </div>
          <div>
            {services.map(({ title, icon: Icon }, i) => (
              <button
                key={title}
                className="service"
                data-active={selected === i}
                onMouseEnter={() => set(i)}
                onFocus={() => set(i)}
                onClick={() => {
                  set(i)
                  setDetail(true)
                }}
                aria-label={'Explore Solution — ' + title}
              >
                <Icon strokeWidth={1.5} />
                <span>{title}</span>
                <ArrowUpRight size={21} />
              </button>
            ))}
          </div>
        </div>
      </div>
      {detail && (
        <Modal title={service.title} close={() => setDetail(false)}>
          <p>{service.copy}</p>
          <div className="modal-preview">
            <Preview type={selected} />
          </div>
          <ul className="features">
            {service.features.map((text) => (
              <li key={text}>
                <Check size={16} />
                {text}
              </li>
            ))}
          </ul>
          <div className="actions">
            <Start
              onClick={() => {
                setDetail(false)
                enquire(selected)
              }}
            >
              Enquire About This Service
            </Start>
            {selected > 0 && selected < 4 && (
              <button
                className="button subtle"
                onClick={() => {
                  setDetail(false)
                  showDemo(selected - 1)
                }}
              >
                Try Demo <ArrowRight size={17} />
              </button>
            )}
          </div>
        </Modal>
      )}
    </section>
  )
}

const outcomes = [
  {
    icon: Globe2,
    name: 'Online presence',
    summary:
      'A consistent brand, service information and an enquiry form give visitors a clear next step from an Instagram post.',
    before: [
      'Answer messages about opening hours',
      'Resend a price list',
      'Collect contact details in chat',
    ],
    after: ['Business hours published', 'Service catalogue online', 'Enquiry saved to the dashboard'],
  },
  {
    icon: ShoppingBag,
    name: 'Online sales',
    summary:
      'Sell products online and let customers choose how to pay. Track each order and payment beside the relevant stock record.',
    before: ['Check the stockroom', 'Confirm an order by phone', 'Match a payment screenshot'],
    after: ['Stock reserved at checkout', 'Order confirmation prepared', 'Payment matched to invoice'],
  },
  {
    icon: ContactRound,
    name: 'Customer care',
    summary:
      'A shared customer history and automatic reminders reduce manual follow-up and help staff pick up the next conversation.',
    before: ['Find the last visit in a register', 'Check an expiry date', 'Type a renewal reminder'],
    after: ['Visit history updated', 'Renewal date flagged', 'Personalized reminder scheduled'],
  },
  {
    icon: Layers,
    name: 'Business operations',
    summary:
      'Centralize records for a clearer view of operations. Add staff, locations and integrations as your business grows.',
    before: [
      'Merge branch spreadsheets',
      'Ask staff for outstanding bills',
      'Rebuild the weekly report',
    ],
    after: ['Branch data synchronized', 'Outstanding invoices grouped', 'Weekly report ready to review'],
  },
]
export function Growth() {
  const [idx, set] = useState(0)
  const [after, toggle] = useState(true)
  const item = outcomes[idx]
  const Icon = after ? CircleCheck : Clock3
  return (
    <section className="section growth">
      <div className="wrap">
        <div className="kicker">Everyday operations</div>
        <h2>Designed for Business Growth.</h2>
        <div className="compare">
          <div>
            {outcomes.map(({ icon: Badge, name, summary }, i) => (
              <div key={name}>
                <button aria-pressed={i === idx} onClick={() => set(i)}>
                  <Badge size={22} /> {name}
                </button>
                {idx === i && <p>{summary}</p>}
              </div>
            ))}
          </div>
          <div className="comparison">
            <div className="segments" aria-label="Compare workflows" role="group">
              {['Manual', 'Digital'].map((mode, i) => (
                <button key={mode} aria-pressed={after === !!i} onClick={() => toggle(!!i)}>
                  {mode}
                </button>
              ))}
            </div>
            <div key={idx + String(after)} className="activity">
              <small>Sample workflow</small>
              <h3>{item.name}</h3>
              {(after ? item.after : item.before).map((v, i) => (
                <div key={v} style={{ animationDelay: i * 70 + 'ms' }}>
                  <Icon size={18} color={after ? '#62d9b1' : '#a1a1aa'} />
                  {v}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

const reasons = [
  [
    'Business first',
    'We start with the jobs your customers and staff need to do, then build custom technology around them.',
  ],
  [
    'Thoughtful interfaces',
    'We design clear navigation, readable screens and responsive layouts for phones, tablets and desktops.',
  ],
  [
    'Engineering quality',
    'We plan data access, secure development practices and scalable architecture from the start.',
  ],
  [
    'Speed on every screen',
    'We optimize images, limit unnecessary scripts and test the paths people use most.',
  ],
  [
    'Clear project planning',
    'You can review scope, milestones and costs, and communicate directly about decisions as the project develops.',
  ],
  [
    'Support after launch',
    'Choose maintenance and improvement options that fit your operations and budget.',
  ],
]
export function Company({ enquire }: { enquire: Enquire }) {
  const [industry, set] = useState(0)
  const [step, setStep] = useState(0)
  const [title, description, service] = industries[industry]
  const IndustryIcon = services[service].icon
  return (
    <>
      <section className="section">
        <div className="wrap">
          <div className="kicker">Why S3NEX Technologies</div>
          <h2>
            Built With Precision. <br />
            <span>Designed for Performance.</span>
          </h2>
          <div className="reasons">
            {reasons.map(([title, text], i) => (
              <div key={title}>
                <span>{pad(i + 1)}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section industries">
        <div className="wrap">
          <div className="kicker">Industries we serve</div>
          <h2>Solutions by Industry</h2>
          <div className="options">
            {industries.map(([name], i) => (
              <button key={name} aria-pressed={i === industry} onClick={() => set(i)}>
                {name}
              </button>
            ))}
          </div>
          <div className="industry-detail" key={title}>
            <IndustryIcon strokeWidth={1.2} />
            <div aria-live="polite">
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
            <Start
              subtle
              onClick={() => enquire(service, 'I am exploring solutions for ' + title + '.', title)}
            >
              Discuss a Project
            </Start>
          </div>
        </div>
      </section>
      <section className="section process">
        <div className="wrap split">
          <div>
            <div className="kicker">Development process</div>
            <h2>
              From Strategy <br />
              to Launch.
            </h2>
          </div>
          <div className="timeline">
            {processSteps.map(([name, text], i) => (
              <div key={name} className={step === i ? 'chosen' : ''}>
                <button aria-expanded={i === step} onClick={() => setStep(step === i ? -1 : i)}>
                  <span>{pad(i + 1)}</span>
                  {name}
                  {step === i ? <Minus /> : <Plus />}
                </button>
                {step === i && <p>{text}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section" id="about">
        <div className="wrap split">
          <div className="architecture" aria-hidden="true">
            <div className="stack">
              {[0, 1, 2, 3, 4].map((i) => (
                <i key={i} style={{ transform: 'translateZ(' + i * 35 + 'px)' }}>
                  {i === 4 && <img alt="" src="./mark.svg" width="570" height="515" loading="lazy" />}
                </i>
              ))}
            </div>
          </div>
          <div>
            <div className="kicker">Company</div>
            <h2>About S3NEX Technologies</h2>
            <p>
              S3NEX Technologies is a technology company specializing in website development, e-commerce
              platforms, business management systems and custom software solutions.
            </p>
            <p>
              We work with businesses to transform operational challenges into practical digital
              solutions. Our approach combines thoughtful design, modern engineering and a clear
              understanding of business requirements.
            </p>
            <p>
              From establishing an online presence to developing sophisticated management platforms, we
              create technology that supports businesses at every stage of their digital journey.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
