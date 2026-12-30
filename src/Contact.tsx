import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowDown, ArrowRight, ArrowUp, CircleCheck, Instagram, Mail } from 'lucide-react'
import {
  BUSINESS_EMAIL,
  COMPANY_NAME,
  INSTAGRAM_URL,
  ENQUIRY_ENDPOINT,
  industries,
  services,
  type Enquire,
} from './config'
import { Brand, Modal, external } from './ui'

const production = 'https://s3nexsolution.vercel.app'
function TelegramIcon() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M2.3 10.7 20.4 3c1.4-.57 2.05.17 1.78 1.7l-2.84 15.46c-.2 1.05-.93 1.35-1.84.74l-6.12-4.43c-.82-.59-.9-1-.2-1.7l6.97-6.54c.45-.42.13-.8-.43-.43l-9.46 6.15c-.61.4-1.25.47-1.97.24l-4.05-1.3c-1.45-.48-1.37-1.51.06-2.19Z" />
    </svg>
  )
}
const published = [production, 'https://shiva-prajapati.github.io'].includes(window.location.origin)
let publicLink: Promise<string> | undefined
function useTelegramLink() {
  const [link, setLink] = useState('')
  useEffect(() => {
    if (!published) return
    publicLink ??= fetch(production + '/api/inbox?action=telegram-link', {
      credentials: 'omit',
      redirect: 'error',
    })
      .then(async (response) => {
        if (!response.ok) return ''
        const { username } = await response.json()
        return typeof username === 'string' &&
          /^[a-z][a-z0-9_]{4,31}$/i.test(username) &&
          !/\d{10}/.test(username)
          ? 'https://t.me/' + username
          : ''
      })
      .catch(() => '')
    void publicLink.then(setLink)
  }, [])
  return link
}
// Keep the existing email delivery independent from the private production inbox.
async function saveEnquiry(form: FormData) {
  if (!published) return
  const body = JSON.stringify({ ...Object.fromEntries(form), id: crypto.randomUUID() })
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(production + '/api/inbox?action=submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        credentials: 'omit',
        keepalive: true,
        redirect: 'error',
        signal: AbortSignal.timeout(12000),
      })
      if (response.status < 500) return
    } catch {
      // Retrying only the private copy with the same ID avoids a second email.
    }
  }
}

export type Request = { service?: number; subject?: string; industry?: string }
const demoRequest = 'I would like to request a product demonstration.'
function Channels({ compact = false }: { compact?: boolean }) {
  const telegram = useTelegramLink()
  return (
    <>
      {!compact && INSTAGRAM_URL && (
        <a {...external} href={INSTAGRAM_URL}>
          <Instagram />
          Connect on Instagram
        </a>
      )}
      {!compact && telegram && (
        <a {...external} href={telegram}>
          <TelegramIcon />
          Chat on Telegram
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
  const [status, setStatus] = useState<'idle' | 'sending' | 'accepted' | 'error'>('idle')
  const inFlight = useRef(false)
  const sending = status === 'sending'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current || status === 'accepted') return
    const form = event.currentTarget
    const fields = new FormData(form)
    if (fields.get('_gotcha')) return
    const requirements = form.querySelector('textarea')!
    if (!requirements.value.trim()) {
      requirements.setCustomValidity('Please describe your project.')
      requirements.reportValidity()
      return
    }

    const body = new FormData()
    for (const key of [
      'name',
      'business',
      'phone',
      'email',
      'industry',
      'service',
      'budget',
      '_gotcha',
    ]) {
      body.set(key, String(fields.get(key) ?? '').trim())
    }
    body.set('request', request.subject || 'Project enquiry')
    body.set('message', requirements.value.trim())
    body.set('_subject', 'S3NEX enquiry | ' + body.get('service'))

    inFlight.current = true
    setStatus('sending')
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 15000)
    try {
      const response = await fetch(ENQUIRY_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body,
        credentials: 'omit',
        redirect: 'error',
        signal: controller.signal,
        keepalive: true,
      })
      if (!response.ok || (await response.json())?.ok !== true) {
        throw new Error('Enquiry acceptance was not confirmed')
      }
      void saveEnquiry(body)
      form.reset()
      select({})
      setStatus('accepted')
    } catch {
      setStatus('error')
    } finally {
      window.clearTimeout(timeout)
      inFlight.current = false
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
                select({ ...request, subject: demoRequest })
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
          action={ENQUIRY_ENDPOINT}
          method="post"
          aria-busy={sending}
          onSubmit={submit}
          onInput={(e) => (e.target as HTMLInputElement).setCustomValidity('')}
        >
          <fieldset disabled={sending}>
            <input type="text" name="_gotcha" hidden tabIndex={-1} autoComplete="off" />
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
                    subject: request.subject === demoRequest ? demoRequest : undefined,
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
              We use{' '}
              <a {...external} href="https://shipmyform.com/privacy">
                ShipMyForm
              </a>{' '}
              to receive your enquiry. Please leave out passwords and payment details.
            </p>
            {status === 'error' && (
              <p className="wide form-error" role="alert">
                We couldn’t confirm your submission. Your details are still here. Try again or email{' '}
                <a href={'mailto:' + BUSINESS_EMAIL}>{BUSINESS_EMAIL}</a>.
              </p>
            )}
            <button className="button primary wide" type="submit">
              {sending ? 'Submitting…' : status === 'error' ? 'Try Again' : 'Submit Enquiry'}
              <ArrowRight size={17} />
            </button>
          </fieldset>
        </form>
      </div>
      {status === 'accepted' && (
        <Modal title="Enquiry submitted" close={() => setStatus('idle')}>
          <p role="status">
            Thank you for contacting S3NEX Technologies. We’ll review your request and get in touch using
            the details you provided.
          </p>
          <button className="button primary" onClick={() => setStatus('idle')}>
            Done <CircleCheck size={18} />
          </button>
        </Modal>
      )}
    </section>
  )
}

export function Footer({ enquire }: { enquire: Enquire }) {
  const [policy, setPolicy] = useState('')
  const telegram = useTelegramLink()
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
            {telegram && (
              <a
                className="circle telegram"
                {...external}
                href={telegram}
                title="Chat on Telegram"
                aria-label="S3NEX Technologies on Telegram"
              >
                <TelegramIcon />
              </a>
            )}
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
                  When you submit an enquiry, we send your contact details, business information, service
                  selection, optional budget and project description to ShipMyForm. It filters spam,
                  stores submissions in our form inbox and notifies us by email. We also save a private
                  copy on Vercel to track enquiries and follow up.
                </p>
                <p>
                  We use your details to respond to your request. To ask about your information or
                  request deletion, email <a href={'mailto:' + BUSINESS_EMAIL}>{BUSINESS_EMAIL}</a>. See{' '}
                  <a {...external} href="https://shipmyform.com/privacy">
                    ShipMyForm’s privacy policy
                  </a>{' '}
                  for processing details. Demo changes stay in your browser. We use a session flag to
                  avoid replaying the introduction.
                </p>
                <p>
                  On our Vercel website, Vercel Web Analytics measures visits and page views. We exclude
                  URL queries and form fields from these reports. Our hosting provider may log standard
                  connection details. External websites have their own privacy policies.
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
