/**
 * Site copy in one place. Edit freely: the components read everything here.
 * Lines marked PLACEHOLDER are stand-ins until the real value is known.
 */
export const profile = {
  firstName: 'Divine',
  lastName: 'Ofeh',
}

/** Text under the ring in the first section, top to bottom. */
export const heroText = {
  headline: 'Engineering, AI & Systems',
  subline:
    'that work together for your day-to-day digital life and beyond code. Automate and watch your business sell for you while you find customers.',
  /**
   * A terminal under the text: each command types itself, its answer
   * appears, then it clears for the next one, round and round. Keep each
   * pair short (about 30 characters together) so it fits on a phone.
   */
  terminal: [
    { command: 'whoami', output: 'tech nerd' },
    { command: 'ls ~/builds', output: '3 projects, 0 sleep' },
    { command: 'ping ai', output: 'hello, human' },
    { command: 'git push origin main', output: 'shipped ✓' },
    { command: 'sudo make coffee', output: 'brewing...' },
    { command: 'uptime', output: 'always building' },
  ],
}

/**
 * The navigation, in order. "#…" scrolls to a section of the main page;
 * "codestore/" opens a page of its own (a folder from the site's root);
 * links that start with http open in a new tab.
 */
export const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'Projects', href: '#projects' },
  { label: 'Beta Testing', href: '#beta-testing' },
  { label: 'Mentorship', href: '#mentorship' },
  { label: 'Consulting', href: '#consulting' },
  { label: 'Community', href: '#community' },
  { label: 'IDE', href: '#ide' },
  { label: 'CodeStore', href: 'codestore/' },
]

/** Roddy Technologies, your startup: the top-right "My Startup" button and its project row. */
const roddyTechnologiesUrl = 'https://roddytechnologies.com'

/** WhatsApp numbers in international format, digits only (country code first, no + or spaces). */
const whatsappNumbers = {
  /** Yours: every "Contact Roddy", plan and booking button. */
  me: '237676700173',
  /** The team: "Contact Team" under the projects. */
  team: '19402386229',
}

const whatsappTo = (number: string, message: string) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`

/** A link that opens a WhatsApp chat with you, this message already typed. */
export const whatsapp = (message: string) => whatsappTo(whatsappNumbers.me, message)

/**
 * A link that opens Apple Messages (iMessage on iPhone, iPad and Mac) to the
 * team's number, this message already typed. "?&body=" works on iPhone and Android.
 */
export const imessage = (message: string) => `sms:+${whatsappNumbers.team}?&body=${encodeURIComponent(message)}`

/** The team's number as people read it, shown beside the iMessage buttons. */
export const teamNumberShown = '+1 940 238 6229'

/** The MoMo account the CodeStore's "Buy Now" pays, and the name buyers see when they confirm. */
export const momo = { number: '650955500', name: 'Roddy Pluto' }

/** The MoMo code that pays this many XAF: *126*14*650955500*75000# */
export const momoCode = (amount: number) => `*126*14*${momo.number}*${Math.round(amount)}#`

/** A link that opens the phone's dialer with the MoMo code typed in (# must be written %23 in a link). */
export const momoDialHref = (amount: number) => `tel:${momoCode(amount).replaceAll('#', '%23')}`

/** The button at the top right of the nav. */
export const primaryCta = {
  label: 'My Startup',
  href: roddyTechnologiesUrl,
}

/**
 * Projects in the second section, in order. A project without a web address
 * shows but is not a link. PLACEHOLDER: RoddyLabs has no public address yet.
 */
export const projects = [
  { name: 'Roddy Technologies', url: roddyTechnologiesUrl },
  { name: 'RoddyLabs', url: 'https://roddylabs.com' },
  { name: 'RShopRefill', url: 'https://rshoprefill.com' },
]

/** Under the projects: a question, then a button to the team and one to you. */
export const projectsCta = {
  question: 'Have an app to list on the Play Store or App Store, or a project to build?',
  team: {
    label: 'Contact Team',
    href: whatsappTo(whatsappNumbers.team, "Hi, I'd like to list an app on the Play Store or App Store, or build a project."),
  },
  build: { label: 'Contact Roddy', href: whatsapp("Hi Divine, I'd like to build a project with you.") },
}

/** Third section: the beta testers group. */
export const betaTesting = {
  title: 'Become a tester',
  points: [
    { tag: 'Early access', text: 'Be among the first to test my apps before they launch.' },
    { tag: 'Test together', text: "If you're a developer, we'll all test your projects together." },
  ],
  // PLACEHOLDER: opens your WhatsApp chat for now. Swap in a WhatsApp group
  // invite or a sign-up form link when you have one.
  cta: { label: 'Join RoddyLabs Testers', href: whatsapp("Hi Divine, I'd like to join RoddyLabs Testers.") },
}

/** A slider: its range, step and where it starts. */
type Range = { min: number; max: number; step: number; start: number }
/** An extra the visitor can switch on, and what it adds to the estimate. */
type AddOn = { label: string; price: number }

/** A plan or session you sell. Shown by OffersSection (components/Offers.tsx). */
export type Offer = {
  name: string
  price: string
  currency: string
  /** "month" shows "XAF / month". Leave out for a one-time price. */
  period?: string
  /** One line under the price: who it's for, or how long it runs. */
  description: string
  features: string[]
  cta: { label: string; href: string }
  /** Highlighted: cyan border and the solid blue button. */
  featured: boolean
}

/** The lowest estimate either "Customize" builder shows, in XAF, however low the sliders go. */
export const customMinPrice = 10_000

/** Fourth section: the two mentorship plans. Each button opens WhatsApp with the plan named. */
export const mentorship: {
  title: string
  lead: string
  perk: string
  plans: Offer[]
  custom: {
    perMinute: number
    lengthDays: Range
    daysPerWeek: Range
    minutes: Range
    premium: AddOn & { detail: string }
    focus: string[]
  }
} = {
  title: 'Need a tech mentor in the AI world?',
  lead: "Let's get started.",
  /** Comes with every plan, shown on each one. */
  perk: 'Free learning hosting for 30 days',
  plans: [
    {
      name: 'Essential',
      price: '25,000',
      currency: 'XAF',
      period: '30 days',
      description: 'For aspiring and junior developers.',
      features: [
        '30 days of private sessions, 3 days a week (45 minutes each)',
        'Personalized learning roadmap',
        'Programming and development guidance',
        'Project reviews and feedback',
        'Direct messaging support',
        'Career and portfolio guidance',
      ],
      cta: { label: 'Get Started', href: whatsapp("Hi Divine, I'd like to start the Essential mentorship plan.") },
      featured: false,
    },
    {
      name: 'Premium',
      price: '75,000',
      currency: 'XAF',
      period: '30 days',
      description: 'For developers and aspiring tech founders ready to build real products.',
      features: [
        '30 days of private sessions, 3 days a week (60 minutes each)',
        'Personalized technical roadmap',
        'Hands-on project development guidance',
        'Code and system architecture reviews',
        'Database design and deployment guidance',
        'Startup and product development guidance',
        'Priority messaging support',
        'End-of-month progress assessment',
      ],
      cta: { label: 'Apply for Premium', href: whatsapp("Hi Divine, I'd like to apply for the Premium mentorship plan.") },
      featured: true,
    },
  ],
  /**
   * "Customize": visitors drag sliders to build their own mentorship (how many
   * days, how many days a week, how long each day) and see an estimate,
   * rounded to the nearest 1,000 XAF. Every 30 days counts as 4 weeks. These
   * rates land exactly on the plans above: 30 days, 3 days a week × 45 min
   * = 25,000 (Essential); the same with 60 min and Premium extras = 75,000
   * (Premium). Change them freely.
   */
  custom: {
    /** XAF per minute of session time. */
    perMinute: 46,
    lengthDays: { min: 30, max: 90, step: 30, start: 30 },
    daysPerWeek: { min: 1, max: 7, step: 1, start: 3 },
    minutes: { min: 30, max: 120, step: 15, start: 45 },
    /** What Premium adds over Essential. The price is per 30 days. */
    premium: {
      label: 'Premium extras',
      detail: 'Architecture reviews, deployment and startup guidance, priority support, progress assessment',
      price: 42000,
    },
    /** Topics they can pick. They don't change the price; they go in the WhatsApp message. */
    focus: [
      'Web Development',
      'Mobile Development',
      'Web Apps',
      'Frontend Development',
      'Backend',
      'DevOps',
      'Fullstack',
    ],
  },
}

/** Fifth section: the two startup sessions. Each button opens WhatsApp with the session named. */
export const consulting: {
  title: string
  lead: string
  sessions: Offer[]
  custom: { perMinute: number; minutes: Range; actionPlan: AddOn; followUp: Range & { perDay: number }; focus: string[] }
} = {
  title: 'Have a startup idea?',
  lead: "Let's plan it together.",
  sessions: [
    {
      name: 'Startup Consultation',
      price: '15,000',
      currency: 'XAF',
      description: '60-minute private session',
      features: [
        'Business idea evaluation',
        'Product feasibility assessment',
        'MVP planning',
        'Technology recommendations',
        'Development cost estimation',
        'Questions and personalized recommendations',
      ],
      cta: { label: 'Book a Consultation', href: whatsapp("Hi Divine, I'd like to book a Startup Consultation.") },
      featured: false,
    },
    {
      name: 'Startup Strategy',
      price: '50,000',
      currency: 'XAF',
      description: '120-minute private session',
      features: [
        'Business model assessment',
        'Product and technical architecture',
        'MVP development roadmap',
        'Infrastructure and deployment strategy',
        'Payment gateway and API integration guidance',
        'Pricing and monetization strategy',
        'Written action plan',
        '7-day follow-up support',
      ],
      cta: { label: 'Book a Strategy Session', href: whatsapp("Hi Divine, I'd like to book a Startup Strategy session.") },
      featured: true,
    },
  ],
  /**
   * "Customize", as in mentorship. These rates land exactly on the sessions
   * above: 60 min = 15,000 (Consultation); 120 min with the written plan and
   * 7 days of follow-up = 50,000 (Strategy). Change them freely.
   */
  custom: {
    /** XAF per minute of session time. */
    perMinute: 250,
    minutes: { min: 30, max: 240, step: 30, start: 60 },
    actionPlan: { label: 'Written action plan', price: 10000 },
    /** Days of follow-up support after the session, and XAF per day. */
    followUp: { min: 0, max: 14, step: 1, start: 0, perDay: 1400 },
    focus: [
      'Idea evaluation',
      'MVP planning',
      'Technical architecture',
      'Infrastructure and deployment',
      'Payments and APIs',
      'Pricing and monetization',
      'Cost estimation',
    ],
  },
}

/** Sixth section: where to find you. Each link opens in a new tab. */
export const community = {
  title: 'Join the community',
  lead: "I'm @onlyroddytech everywhere.",
  links: [
    { name: 'Discord', detail: 'Join the server', href: 'https://discord.gg/nppG3GAt9v' },
    { name: 'WhatsApp', detail: 'Chat with me', href: whatsapp("Hi Divine, I found you through your website.") },
    { name: 'TikTok', detail: '@onlyroddytech', href: 'https://www.tiktok.com/@onlyroddytech' },
    { name: 'Instagram', detail: '@onlyroddytech', href: 'https://www.instagram.com/onlyroddytech/' },
    { name: 'Facebook', detail: 'Roddy Technologies', href: 'https://www.facebook.com/Roddytechnologies' },
    { name: 'LinkedIn', detail: 'onlyroddytech', href: 'https://www.linkedin.com/in/onlyroddytech/' },
    { name: 'GitHub', detail: 'onlyroddytech', href: 'https://github.com/onlyroddytech' },
  ],
}

/**
 * Seventh section: an IDE on the right playing a small SaaS at work, its APIs
 * calling each other to deliver a digital product. Visitors pick the IDE on
 * the left. PLACEHOLDER: the title and lead are mine; change them freely.
 */
export const ide = {
  title: 'APIs talking to each other',
  lead: 'A SaaS delivering digital products, live in the editor.',
  editors: [
    { id: 'vscode', name: 'VS Code', detail: 'The classic editor' },
    { id: 'antigravity', name: 'Antigravity', detail: 'The agent-first IDE' },
  ],
  github: { label: 'View my GitHub', href: 'https://github.com/onlyroddytech' },
} as const

export type EditorId = (typeof ide.editors)[number]['id']

/** Who a CodeStore license is for. */
export type LicenseId = 'personal' | 'commercial'

/** A demo account people can sign in with. */
export type DemoLogin = { role: string; username: string; password: string }

/** One website or web app for sale on the CodeStore. */
export type CodeKit = {
  /** Its page: /codestore/<slug>/. Lowercase letters, numbers and dashes. */
  slug: string
  /** The website or web app's name. */
  name: string
  /** Kits are filtered by this. */
  category: 'Web apps' | 'Websites'
  /** A line or two under the name, on its card and at the top of its page. */
  summary: string
  /** More about it, on its page. */
  about: string
  /** Screenshots in public/kits/. The first is the card's image. 1600 × 1000 looks best. */
  images: string[]
  /** The live demo and the accounts to try it with (none if it needs no sign-in). */
  demo: { href: string; logins: DemoLogin[] }
  features: string[]
  /** What it's built with. */
  stack: string[]
  /** A peek at the code: folders end with "/", two spaces per level in. */
  files: string[]
  /** XAF, per license. */
  price: Record<LicenseId, number>
}

/** The demo accounts the placeholder kits share. PLACEHOLDER. */
const demoLogin = (role: string, user: string): DemoLogin => ({ role, username: `${user}@demo.test`, password: 'demo1234' })

/**
 * The CodeStore (/codestore/): websites and web apps whose code you sell,
 * each with a page of its own. "Buy Now" dials the MoMo code for the
 * chosen license's price (momoCode); contact buttons open iMessage to the team.
 * PLACEHOLDER: every kit, screenshot, demo, price and step below is a
 * stand-in until you send your real products.
 */
export const codeStore: {
  label: string
  title: string
  lead: string
  licenses: { id: LicenseId; name: string; detail: string }[]
  included: string[]
  kits: CodeKit[]
  steps: { title: string; text: string }[]
  custom: { title: string; lead: string }
} = {
  label: 'CodeStore',
  title: 'Code, ready to ship.',
  lead: 'Websites and web apps from my builds. Buy the code once, run it, make it yours.',
  licenses: [
    { id: 'personal', name: 'Personal', detail: 'One project of your own' },
    { id: 'commercial', name: 'Commercial', detail: 'Unlimited projects, client work included' },
  ],
  /** Comes with every kit, listed on each kit's page. */
  included: ['Full source code', 'Setup guide', '30 days of support', 'Free updates for a year'],
  kits: [
    {
      slug: 'digital-store',
      name: 'Digital Store',
      category: 'Web apps',
      summary: 'Sell airtime, data bundles, gift cards and eSIMs online, delivered the moment payment clears.',
      about:
        'A complete online shop for digital products. Customers pick a product, pay with mobile money or card, and get it by SMS or email in seconds. You run products, suppliers, orders and refunds from one dashboard.',
      images: ['digital-store.webp'],
      demo: { href: 'https://demo.example.com/digital-store', logins: [demoLogin('Admin', 'admin'), demoLogin('Customer', 'customer')] },
      features: [
        'Product catalog with live supplier prices',
        'Checkout with mobile money and card payments',
        'Supplier API connections with automatic retries',
        'Instant delivery by SMS and email',
        'Admin dashboard for orders, refunds and margins',
        'Customer accounts with order history',
      ],
      stack: ['Laravel', 'React', 'MySQL'],
      files: ['app/', '  Services/Payments.php', '  Services/Suppliers.php', '  Jobs/DeliverOrder.php', 'resources/js/Checkout.tsx'],
      price: { personal: 150_000, commercial: 350_000 },
    },
    {
      slug: 'saas-starter',
      name: 'SaaS Starter',
      category: 'Web apps',
      summary: 'Sign-up, teams, subscriptions and an admin dashboard, so you start on your product, not the plumbing.',
      about:
        'Everything a subscription product needs before its first feature: sign-up and sign-in, teams with roles, monthly and yearly plans, and a dashboard to watch it grow.',
      images: ['saas-starter.webp'],
      demo: { href: 'https://demo.example.com/saas-starter', logins: [demoLogin('Owner', 'owner'), demoLogin('Member', 'member')] },
      features: [
        'Email and Google sign-in',
        'Teams with roles and invites',
        'Monthly and yearly subscriptions',
        'Dashboard with revenue and usage',
        'Transactional emails',
        'Light and dark themes',
      ],
      stack: ['Next.js', 'TypeScript', 'PostgreSQL'],
      files: ['app/', '  (auth)/sign-in/page.tsx', '  dashboard/page.tsx', 'lib/billing.ts', 'prisma/schema.prisma'],
      price: { personal: 75_000, commercial: 180_000 },
    },
    {
      slug: 'client-portal',
      name: 'Client Portal',
      category: 'Web apps',
      summary: 'One place for your clients to follow their projects, share files and pay invoices.',
      about:
        'Give every client a sign-in of their own. They see where each project stands, approve work, swap files with your team and pay invoices online, and you stop answering "any update?" messages.',
      images: ['client-portal.webp'],
      demo: { href: 'https://demo.example.com/client-portal', logins: [demoLogin('Admin', 'admin'), demoLogin('Client', 'client')] },
      features: [
        'Projects with milestones and progress',
        'File sharing with comments',
        'Invoices with online payment',
        'Messages between clients and your team',
        'Email alerts on every update',
        'Your logo and colours',
      ],
      stack: ['Laravel', 'Livewire', 'MySQL'],
      files: ['app/', '  Models/Project.php', '  Models/Invoice.php', '  Livewire/FileShare.php', 'resources/views/portal.blade.php'],
      price: { personal: 90_000, commercial: 220_000 },
    },
    {
      slug: 'portfolio-template',
      name: 'Portfolio Template',
      category: 'Websites',
      summary: 'This site: stacking sections, a 3D hero, a live IDE demo and WhatsApp booking.',
      about:
        'The site you are on. Sections slide over each other as you scroll, two 3D hands reach for each other in the hero, plans come with a drag-to-customize builder, and all the copy lives in one file.',
      images: ['portfolio-template.webp'],
      demo: { href: 'https://roddytechgroup.com/', logins: [] },
      features: [
        'Sections that stack as you scroll',
        '3D hands with a live spark',
        'Plans with a drag-to-customize builder',
        'A live IDE demo section',
        'All the copy in one file',
        'Deploys to any static host',
      ],
      stack: ['React', 'Three.js', 'Tailwind CSS'],
      files: ['src/', '  sections/hero/HandsScene.ts', '  sections/ide/IdeWindow.tsx', '  components/Nav.tsx', '  content.ts'],
      price: { personal: 25_000, commercial: 60_000 },
    },
    {
      slug: 'business-website',
      name: 'Business Website',
      category: 'Websites',
      summary: 'A fast company site with services, a blog, client logos and a contact form that lands in your inbox.',
      about:
        'A company website you can run yourself. Edit pages, services and blog posts from a simple admin, and every message from the contact form comes straight to your email.',
      images: ['business-website.webp'],
      demo: { href: 'https://demo.example.com/business-website', logins: [demoLogin('Editor', 'editor')] },
      features: [
        'Home, about, services and contact pages',
        'Blog with categories',
        'Admin to edit every page',
        'Contact form to your inbox',
        'Search-engine ready',
        'English and French',
      ],
      stack: ['Next.js', 'Tailwind CSS', 'Strapi'],
      files: ['app/', '  services/page.tsx', '  blog/[slug]/page.tsx', 'components/ContactForm.tsx', 'cms/schema.ts'],
      price: { personal: 35_000, commercial: 90_000 },
    },
    {
      slug: 'restaurant-website',
      name: 'Restaurant Website',
      category: 'Websites',
      summary: 'Show your menu, take orders and table bookings online, with every order sent to WhatsApp.',
      about:
        'A restaurant site that takes orders. Guests browse the menu, order for pickup or delivery, or book a table, and each order arrives on your WhatsApp with everything you need.',
      images: ['restaurant-website.webp'],
      demo: { href: 'https://demo.example.com/restaurant-website', logins: [demoLogin('Admin', 'admin')] },
      features: [
        'Menu with photos and prices',
        'Orders for pickup or delivery',
        'Table bookings',
        'Orders sent to WhatsApp',
        'Admin to edit the menu',
        'Opening hours and map',
      ],
      stack: ['React', 'Node.js', 'MongoDB'],
      files: ['src/', '  pages/Menu.tsx', '  pages/Book.tsx', 'server/', '  orders.ts', '  whatsapp.ts'],
      price: { personal: 45_000, commercial: 110_000 },
    },
  ],
  steps: [
    { title: 'Try the demo', text: 'Open any kit, try its live demo with the logins on its page.' },
    { title: 'Buy Now', text: 'Pick a license and press Buy Now. Your phone dials the MoMo payment with the price filled in.' },
    { title: 'Pay', text: 'Check the name reads Roddy Pluto, then confirm with your MoMo PIN.' },
    { title: 'Get the code', text: 'Send us your payment message on iMessage and you get the full source, with a setup guide.' },
  ],
  custom: {
    title: "Need a site that isn't here?",
    lead: "Tell us what you're building and we'll quote it.",
  },
}

/** The iMessage a CodeStore contact button opens with, about one kit or the store. */
export const codeStoreContactHref = (kit?: CodeKit) =>
  imessage(kit ? `Hi, I have a question about ${kit.name} on your CodeStore.` : "Hi, I'm looking for a website or web app that isn't on your CodeStore.")
