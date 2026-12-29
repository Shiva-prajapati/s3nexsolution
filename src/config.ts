import { Globe2, ShoppingBag, Dumbbell, ChartNoAxesCombined, CodeXml, Workflow } from 'lucide-react'

export const COMPANY_NAME = 'S3NEX Technologies'
export const INSTAGRAM_URL = 'https://www.instagram.com/s3.nex.soution/'
export const BUSINESS_EMAIL = 'S3nexsoution4545@gmail.com'
export const ENQUIRY_ENDPOINT = 'https://shipmyform.com/to/' + BUSINESS_EMAIL
export const CLIENT_WEBSITE = 'https://warriorsgym.me/'

export const projects = [
  {
    name: 'Warriors Gym',
    industry: 'Health & Fitness',
    category: 'Website Development & Digital Fitness Platform',
    url: CLIENT_WEBSITE,
    desktop: 'warriors-desktop.webp',
    mobile: 'warriors-phone.webp',
    desktopSmall: 'warriors-sm.webp',
    mobileSmall: 'warriors-phone-sm.webp',
    description:
      "A digital fitness experience designed to strengthen the gym's online presence and connect members with its services.",
    features: ['Membership plans', 'Member login', 'Owner portal'],
    service: 2,
  },
]

export const services = [
  {
    title: 'Website Development',
    icon: Globe2,
    copy: 'Show visitors what you do and give them a clear way to get in touch, whether they find you on Instagram or through search.',
    features: [
      'Corporate websites',
      'Business websites',
      'Professional landing pages',
      'Responsive design',
      'Search engine optimization',
      'Customer enquiry forms',
      'Google Maps integration',
      'WhatsApp integration',
    ],
  },
  {
    title: 'E-Commerce Solutions',
    icon: ShoppingBag,
    copy: 'Let customers explore your catalogue, compare products and place orders. Manage stock, track payments and review sales in one place.',
    features: [
      'Online stores',
      'Product management',
      'Shopping cart',
      'Secure payment integration',
      'Order management',
      'Inventory management',
      'Customer accounts',
      'Sales analytics',
    ],
  },
  {
    title: 'Gym Management Systems',
    icon: Dumbbell,
    copy: 'Bring your gym online with a public website, a dashboard for staff and a personal space for each member to check their progress.',
    features: [
      'Professional gym websites',
      'Owner dashboard',
      'Member portal',
      'Membership management',
      'Expiry tracking',
      'Automatic renewal reminders',
      'Attendance records',
      'Online payment integration',
      'Trainer management',
      'Digital membership cards',
      'Revenue reports',
    ],
  },
  {
    title: 'Business Management Software',
    icon: ChartNoAxesCombined,
    copy: 'Follow an order from first enquiry to final invoice. Give staff a shared view of customer history, stock and outstanding payments.',
    features: [
      'Customer relationship management',
      'Employee management',
      'Billing and invoicing',
      'Inventory tracking',
      'Sales management',
      'Payment tracking',
      'Business analytics',
      'Administrative dashboards',
    ],
  },
  {
    title: 'Custom Software Development',
    icon: CodeXml,
    copy: 'Build around the way your team works. Define access for each role, connect existing systems and tailor each step to the people who use it.',
    features: [
      'Custom web applications',
      'ERP solutions',
      'Appointment systems',
      'Booking platforms',
      'Customer portals',
      'Education management systems',
      'Industry-specific software',
    ],
  },
  {
    title: 'Business Automation',
    icon: Workflow,
    copy: 'Connect the steps between an enquiry, a booking and a follow-up. Automate routine updates and keep exceptions visible for your team.',
    features: [
      'Automated customer communication',
      'Lead management',
      'WhatsApp automation',
      'Business workflow automation',
      'Customer reminders',
      'Digital process management',
      'API integrations',
    ],
  },
]
export const demos = ['E-Commerce', 'Gym Management', 'Business Management']
export const industries: [string, string, number][] = [
  [
    'Fitness & Gyms',
    'Publish plans, record visits and send renewal reminders as memberships approach expiry.',
    2,
  ],
  [
    'Retail & E-Commerce',
    'Connect a searchable catalogue to inventory, secure checkout and order tracking.',
    1,
  ],
  ['Restaurants & Cafés', 'Keep menus up to date, accept table bookings and organize pickup orders.', 0],
  [
    'Education & Institutes',
    'Manage admissions, class schedules, attendance and fee records in a student portal.',
    4,
  ],
  [
    'Healthcare & Clinics',
    'Display practice information, accept appointment requests and schedule visit reminders.',
    4,
  ],
  [
    'Hotels & Hospitality',
    'Show available rooms, collect booking requests and organize guest communication.',
    4,
  ],
  [
    'Real Estate',
    'Publish searchable listings, schedule property visits and track enquiries by agent.',
    0,
  ],
  [
    'Local Businesses',
    'Help people find opening hours, get directions and request a quote from a phone.',
    0,
  ],
  [
    'Professional Services',
    'Keep client documents, project updates and invoices together in a private portal.',
    3,
  ],
  [
    'Startups & Enterprises',
    'Connect tools through APIs, automate approvals and give teams a shared reporting dashboard.',
    5,
  ],
]
export const processSteps = [
  [
    'Discovery',
    'We identify your goals, the people who will use the product and the tasks they need to complete.',
  ],
  ['Strategy', 'We agree on features, technology, scope, milestones and pricing before work begins.'],
  ['Design', 'We map the main user journeys and review layouts together on mobile and desktop.'],
  ['Development', 'We build the interfaces, data models and integrations in stages you can review.'],
  ['Testing', 'We check key workflows, usability, performance and layouts across screen sizes.'],
  [
    'Deployment',
    'We prepare the production environment, launch the product and verify the live experience.',
  ],
  ['Support', 'We plan maintenance, updates and improvements according to your agreed support plan.'],
]
export type Enquire = (service?: number, subject?: string, industry?: string) => void
