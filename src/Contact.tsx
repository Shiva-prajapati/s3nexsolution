import { useRef, useState, type FormEvent } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Copy,
  Mail,
  MessageCircle,
  Instagram,
  Check,
} from 'lucide-react'
import {
  BUSINESS_EMAIL,
  COMPANY_NAME,
  INSTAGRAM_URL,
  WHATSAPP_NUMBER,
  industries,
  services,
  type Enquire,
} from './config'
import { Brand, Modal, external } from './ui'

export type Request = { service?: number; subject?: string; industry?: string }
const whatsapp = WHATSAPP_NUMBER.replace(/\D/g, '')
function Channels({ compact = false }: { compact?: boolean }) {
  return (
    <>
      {whatsapp && (
        <a {...external} href={'https://wa.me/' + whatsapp}>
          <MessageCircle />
          {compact ? 'WhatsApp' : 'Contact on WhatsApp'}
        </a>
      )}
      {!compact && INSTAGRAM_URL && (
        <a {...external} href={INSTAGRAM_URL}>
          <Instagram />
          Connect on Instagram
        </a>
      )}
      {BUSINESS_EMAIL && (
        <a href={'mailto:' + BUSINESS_EMAIL}>
          <Mail />
          {compact ? 'Business Email' : BUSINESS_EMAIL}
        </a>
      )}
    </>
  )
}

export function Contact({ request, select }: { request: Request; select: (value: Request) => void }) {
  const [message, setMessage] = useState('')
  const [review, setReview] = useState(false)
  const [status, setStatus] = useState('')
  const preview = useRef<HTMLTextAreaElement>(null)
  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const get = (name: string) => String(fields.get(name) ?? '').trim()
    const text = [
      'Hello ' + COMPANY_NAME + ',',
      '',
      request.subject || 'I am interested in discussing a digital solution for my business.',
      '',
      'Name — ' + get('name'),
      'Business — ' + get('business'),
      'Phone — ' + get('phone'),
      'Email — ' + get('email'),
      'Industry — ' + get('industry'),
      'Required Service — ' + get('service'),
      ...(get('budget') ? ['Estimated Budget — ' + get('budget')] : []),
      'Requirements — ' + get('requirements'),
      '',
      'Please share the available solutions, demonstration and pricing details.',
    ]
    setStatus('')
    setMessage(text.join('\n'))
    setReview(true)
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(message)
      setStatus('Enquiry copied')
    } catch {
      preview.current?.select()
      setStatus(document.execCommand?.('copy') ? 'Enquiry copied' : 'Select and copy the text above.')
    }
  }
  return (
    <section id="contact" className="section">
      <div className="wrap split">
        <div>
          <div className="kicker">Contact</div>
          <h2>
            Let's Build <em>What's Next.</em>
          </h2>
          <p>
            Discuss your project requirements with S3NEX Technologies and discover the right digital
            solution for your business.
          </p>
          <div className="channels">
            <Channels />
            <button
              onClick={() => {
                select({ ...request, subject: 'I would like to request a product demonstration.' })
                document.getElementById('project-form')?.scrollIntoView()
              }}
            >
              Request a Demo <ArrowDown />
            </button>
          </div>
        </div>
        <form
          id="project-form"
          className="project-form"
          onSubmit={prepare}
          onInput={(e) => (e.target as HTMLInputElement).setCustomValidity('')}
          onSubmitCapture={(e) => {
            const details = e.currentTarget.querySelector('textarea')!
            if (!details.value.trim()) {
              details.setCustomValidity('Please describe your project.')
              details.reportValidity()
              e.preventDefault()
              e.stopPropagation()
            }
          }}
        >
          <h3>Start a Project</h3>
          {request.subject && (
            <div className="purpose" role="status">
              {request.subject}{' '}
              <button type="button" onClick={() => select({ ...request, subject: undefined })}>
                Clear
              </button>
            </div>
          )}
          <label>
            Full Name
            <input
              required
              name="name"
              autoComplete="name"
              pattern=".*\S.*"
              placeholder="Your name"
              maxLength={80}
            />
          </label>
          <label>
            Business Name
            <input
              required
              name="business"
              autoComplete="organization"
              pattern=".*\S.*"
              placeholder="Company or brand"
              maxLength={120}
            />
          </label>
          <label>
            Phone Number
            <input
              required
              name="phone"
              type="tel"
              pattern="(?=(?:\D*\d){7,15}\D*$)[+0-9 \(\)\-]+"
              title="Enter a phone number with 7 to 15 digits"
              autoComplete="tel"
              placeholder="Include country code"
              maxLength={25}
            />
          </label>
          <label>
            Email Address
            <input
              required
              name="email"
              type="email"
              autoComplete="email"
              maxLength={150}
              placeholder="Your business email"
            />
          </label>
          <label>
            Industry
            <select
              required
              name="industry"
              value={request.industry ?? ''}
              onChange={(e) => select({ ...request, industry: e.target.value })}
            >
              <option disabled value="">
                Select industry
              </option>
              {industries.map(([title]) => (
                <option key={title}>{title}</option>
              ))}
              <option>Other</option>
            </select>
          </label>
          <label>
            Required Service
            <select
              required
              name="service"
              value={request.service === undefined ? '' : services[request.service].title}
              onChange={(e) =>
                select({
                  ...request,
                  service: e.target.selectedIndex - 1,
                  subject: request.subject?.includes('product demonstration')
                    ? request.subject
                    : undefined,
                })
              }
            >
              <option disabled value="">
                Select a service
              </option>
              {services.map((s) => (
                <option key={s.title}>{s.title}</option>
              ))}
            </select>
          </label>
          <label className="wide">
            Estimated Budget (Optional)
            <input name="budget" placeholder="Amount or range, including currency" maxLength={70} />
          </label>
          <label className="wide">
            Project Requirements
            <textarea
              required
              name="requirements"
              placeholder="What would you like to build?"
              maxLength={1800}
              rows={4}
            />
          </label>
          <p className="wide">
            Review your enquiry, then send it to S3NEX through WhatsApp or email.
          </p>
          <button className="button primary wide">
            Prepare Enquiry <ArrowRight size={17} />
          </button>
        </form>
      </div>
      {review && (
        <Modal title="Review your enquiry" close={() => setReview(false)}>
          <p>Edit your message, choose WhatsApp or email, then press Send in the app.</p>
          <textarea
            className="draft"
            ref={preview}
            aria-label="Editable enquiry"
            rows={12}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value)
              setStatus('')
            }}
          />
          <div className="enquiry-actions">
            {whatsapp && message.trim() && (
              <a
                className="button primary"
                {...external}
                href={'https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(message)}
              >
                Open WhatsApp <ArrowUpRight size={16} />
              </a>
            )}
            {BUSINESS_EMAIL && message.trim() && (
              <a
                className="button subtle"
                href={
                  'mailto:' +
                  BUSINESS_EMAIL +
                  '?subject=Project%20enquiry&body=' +
                  encodeURIComponent(message)
                }
              >
                Open Email <Mail size={16} />
              </a>
            )}
            <button className="text-link" disabled={!message.trim()} onClick={copy}>
              Copy Enquiry {status === 'Enquiry copied' ? <Check size={18} /> : <Copy size={18} />}
            </button>
          </div>
          <p className="enquiry-status" role="status">{status}</p>
        </Modal>
      )}
    </section>
  )
}

export function Footer({ enquire }: { enquire: Enquire }) {
  const [policy, setPolicy] = useState('')
  return (
    <footer>
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Brand />
            <p>Websites, e-commerce platforms and custom software for your business.</p>
          </div>
          <div>
            <b>Explore</b>
            <a href="#services">Services</a>
            <a href="#solutions">Solutions</a>
            <a href="#work">Our Work</a>
            <a href="#about">About</a>
          </div>
          <div>
            <b>Connect</b>
            <a href="#contact">Contact</a>
            <Channels compact />
            <button onClick={() => enquire()}>Start a Project</button>
            <a href="#solutions">Product Demos</a>
          </div>
          <div className="footer-icons">
            <a
              className="circle instagram"
              {...external}
              href={INSTAGRAM_URL}
              aria-label="S3NEX Technologies on Instagram"
              title="S3NEX Technologies on Instagram"
            >
              <Instagram size={21} />
            </a>
            <a className="circle" href="#home" aria-label="Back to top">
              <ArrowUp size={19} />
            </a>
          </div>
        </div>
        <img src="./wordmark.svg" width="736" height="118" alt="" loading="lazy" className="watermark" />
        <div className="legal">
          <span>
            © {new Date().getFullYear()} {COMPANY_NAME}. All rights reserved.
          </span>
          {['Privacy Policy', 'Terms of Use'].map((t) => (
            <button key={t} onClick={() => setPolicy(t)}>
              {t}
            </button>
          ))}
        </div>
        {policy && (
          <Modal title={policy} close={() => setPolicy('')}>
            {policy === 'Privacy Policy' ? (
              <>
                <p>
                  This website prepares your enquiry in your browser. It has no form submission server or
                  tracking scripts. The introduction sets a session flag to avoid replaying. Demo changes
                  and unsent form values are held in page memory.
                </p>
                <p>
                  Copying a message uses your device clipboard. Opening WhatsApp or email passes the
                  draft to that service. Press Send in the app to deliver it to us. We use details you share with us
                  to respond to your request. Please leave sensitive information out of forms and demos.
                </p>
                <p>
                  Our hosting provider may log standard connection details. External websites have their
                  own privacy policies.
                </p>
              </>
            ) : (
              <>
                <p>
                  Use this site to evaluate S3NEX services and discuss a project. Examples illustrate
                  potential functionality. Prices, scope, delivery and support are defined in a separate
                  project agreement.
                </p>
                <p>
                  Demo records are fictional. Orders, invoices, reminders and payments in the demos have
                  no real effect. Please use sample data only.
                </p>
                <p>
                  S3NEX and the respective owners retain rights to their work and trademarks. External
                  websites are managed by their owners.
                </p>
              </>
            )}
          </Modal>
        )}
      </div>
    </footer>
  )
}
