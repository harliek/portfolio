import type { ImageId } from './media'

/**
 * The six work entries, in the homepage's order (field.ts, Harlie's order of 2026-10-12; About me and Creative
 * Portfolio, tiles there, are not case studies): Creative Production, AI Spreadsheet Agent, CafePress UK Market
 * Strategy, Merchandising Platform, AI Leasing Agent, Jumpstart Finance. The array's order is the phone menu's
 * (WorkShelf.tsx). `order` numbers it and `next` makes the Previous and Next loop in the same order (Jumpstart Finance
 * loops back to Creative Production; Harlie's approval, 2026-10-12); `order` also sets which side each told page's
 * stage stands on (caseSide.ts), alternating along the loop.
 * Page copy lives in src/content/pages/<id>.ts(x).
 *
 * Verified facts only (résumé and project sources; see
 * docs/content-provenance.md). CafePress UK and Merchandising Dashboard are
 * separate: the first is PlanetArt internship work, the second an
 * independent prototype with synthetic data.
 */

export type ProjectId =
  | 'cafepress-uk'
  | 'merchandising-platform'
  | 'spreadsheet-agent'
  | 'ai-leasing-agent'
  | 'jumpstart-finance'
  | 'client-work'
  | 'pdr-control'
  | 'ixl-adaptive-learning'
  | 'extended-cognition'

/**
 * An image a case study shows first beside its heading, with the `sizes` its
 * component passes, so the route transition fetches and decodes the very
 * file the page will pick.
 */
export interface OpeningImage {
  image: ImageId
  sizes: string
}

export interface Project {
  id: ProjectId
  /** Route segment under /work/. */
  slug: string
  order: number
  /**
   * Restructure of 2026-12-08: the four case studies on the homepage, or the Playground (/playground). Each group keeps
   * its own Previous and Next loop, so a featured page never hands the visitor on to secondary work.
   */
  group: 'featured' | 'playground'
  /** Case study name (the case H1 and document title; accurate project naming). */
  name: string
  /**
   * The project's name in the Work shelf and the mobile menu: the same
   * identity the homepage field uses (brief v16: Jumpstart Finance, never
   * the role; CafePress UK; Creative Production).
   */
  displayName: string
  /** Display subtitle matching the cover PNG's embedded subtitle (read nowhere since the homepage carousel was removed). */
  displaySubtitle: string
  /** Supporting label (carousel caption, case subtitle when none is given). */
  label: string
  /**
   * Very short context for the Work shelf and menu, as on the case page (employer or internship). None for the
   * Spreadsheet Assistant and the Merchandising Dashboard (Harlie's request, 2026-09-29: delete "Independent
   * prototype"); their menu entries show the name alone.
   */
  category?: string
  /** One short factual sentence for the Selected work index. */
  summary: string
  /** Year or timeframe for lists. */
  year: string
  dateRange: string
  role: string
  org: string
  status: string
  /** Exact carousel description (revealed on hover/focus; always visible on touch). */
  description: string
  /** Compact case metadata ("Company:", "Role:", "Dates:", "Project status:"). */
  meta: { company: string; role: string; dates: string; status: string }
  /** Transparent PNG object from `final png tiles/`: the project's thumbnail in the Work shelf and the small-screen menu. */
  cover: ImageId
  /**
   * What the case study shows first in its media stage, beside the heading
   * (the storefront, the three prototype phones, the listing), with the
   * `sizes` its component passes; empty when that is a video poster (a plain
   * URL, not a registered image). The route transition fetches and decodes
   * these while the page being left stays (on hover or focus of a project
   * link, at the latest on the click), so the heading and its media arrive
   * together (src/components/transition/warm.ts). Keep in step
   * with the page's media and its `sizes`: a mismatch costs a short wait
   * before the change starts (capped by TRANSITION.mediaWaitMs), and the
   * page's picture may still be decoding as it arrives.
   */
  hero: readonly OpeningImage[]
  next: ProjectId
  seo: { title: string; description: string }
}

/**
 * The `sizes` a told case study's pictures use (CaseStory reads them from here), and so the `sizes` the route
 * transition warms them with: one definition for both, so the files fetched ahead are the files the page picks
 * (Harlie's QA pass, 2026-09-28: the phones were warmed at 290px and 50vw, and a phone waited for, then did not use,
 * the 901px files). Screens: the whole stage, about 810px at its widest, 58% of the window beside the words (on wide
 * screens and landscape phones), the full width in the phones' band. Phones: a third of the stage each.
 */
export const STAGE_SIZES = '(min-width: 1296px) 810px, (min-width: 900px) 58vw, (orientation: landscape) and (max-height: 540px) 58vw, 100vw'
export const PHONE_SIZES = '(min-width: 1100px) 250px, (min-width: 900px) 20vw, (orientation: landscape) and (max-height: 540px) 20vw, 30vw'

export const PROJECTS: Project[] = [
  {
    id: 'ai-leasing-agent',
    slug: 'valiance',
    order: 1,
    group: 'featured',
    name: 'AI Leasing Agent',
    displayName: 'AI Leasing Agent',
    displaySubtitle: 'Requirements, workflow design, and testing for an AI leasing assistant',
    label: 'Workflow requirements and testing',
    category: 'Valiance Capital',
    summary: 'Workflow requirements and testing for a third-party leasing assistant adopted across 18 properties.',
    year: '2024–2025',
    dateRange: 'Oct 2024–Jun 2025',
    role: 'Leasing & Operations Associate',
    org: 'Valiance Capital',
    status: 'Adopted across 18 properties',
    description: 'Requirements and testing for recurring leasing questions.',
    meta: { company: 'Valiance Capital', role: 'Leasing & Operations Associate', dates: 'October 2024 to June 2025', status: 'Adopted across 18 properties' },
    cover: 'obj-ai-leasing-agent',
    // The listing with its assistant, the first of the three pictures beside the introduction.
    hero: [{ image: 'valiance-listing', sizes: STAGE_SIZES }],
    next: 'merchandising-platform',
    seo: {
      title: 'AI Leasing Agent',
      description: 'A proposed AI leasing assistant at Valiance Capital, with workflow requirements and response testing, adopted across 18 properties.',
    },
  },
  {
    id: 'merchandising-platform',
    slug: 'merchandising-platform',
    order: 2,
    group: 'featured',
    name: 'Merchandising Platform',
    displayName: 'Merchandising Platform',
    displaySubtitle: 'A centralized merchandising platform prototype from a PlanetArt internship',
    label: 'Merchandising platform prototype',
    category: 'PlanetArt internship',
    summary: 'A centralized merchandising platform prototype for reviewing product, pricing, inventory, and vendor information, from a PlanetArt internship.',
    year: '2026',
    dateRange: '2026',
    role: 'Product Development',
    org: 'PlanetArt',
    status: 'Prototype',
    description: 'Product, inventory, and replenishment information in one prototype.',
    meta: { company: 'PlanetArt', role: 'Designed and built the prototype', dates: '2026', status: 'Working prototype' },
    cover: 'obj-merchandising-platform',
    // The walkthrough's poster is a plain video poster URL (not a registered image): nothing to warm.
    hero: [],
    next: 'extended-cognition',
    seo: {
      title: 'Merchandising Platform',
      description: 'A merchandising platform prototype from a PlanetArt internship that connects product information with reorder calculations and ranks replenishment by estimated contribution margin at risk.',
    },
  },
  {
    // Added 2026-12-02 (branch case/extended-cognition; unpublished). Last in the list; after IXL in the Previous and Next loop.
    id: 'extended-cognition',
    slug: 'extended-cognition',
    order: 3,
    group: 'featured',
    name: 'Extended Cognition',
    displayName: 'Extended Cognition',
    displaySubtitle: 'A brain-inspired AI architecture for extending human cognition',
    label: 'Cognitive architecture research prototype',
    category: 'Independent research',
    summary: 'A brain-inspired functional prototype for augmenting memory, reasoning and learning, using synthetic data.',
    year: '2026',
    dateRange: '2026, ongoing',
    role: 'Independent project',
    org: 'Independent',
    status: 'Research prototype',
    description: 'A brain-inspired AI architecture for extending human cognition.',
    meta: { company: 'Independent research', role: 'Concept, research, interaction design and prototype development', dates: 'November 2026, ongoing', status: 'Evolving prototype using synthetic data' },
    cover: 'obj-extended-cognition',
    // The opening is the walkthrough's poster (a plain URL, not a registered image): nothing to warm.
    hero: [],
    next: 'pdr-control',
    seo: {
      title: 'Extended Cognition',
      description: 'An interactive, brain-inspired AI architecture designed to augment human memory, reasoning and learning: a functional prototype shown with synthetic data.',
    },
  },
  {
    // Added 2026-11-04. Last in the Previous and Next loop (Jumpstart Finance → PDR Control → Creative Production), so
    // no other page's order, side or neighbours change; first among the case studies on the homepage (field.ts).
    // Framed as Harlie's response to Rivian's Applied Intelligence case challenge (Harlie, 2026-12-04), as the
    // presentation itself is titled (Rivian/rivian-pdr-keynote-case); the product keeps its name, PDR Control.
    id: 'pdr-control',
    slug: 'pdr-control',
    order: 4,
    group: 'featured',
    name: 'Rivian Applied Intelligence Case',
    displayName: 'Rivian Applied Intelligence Case',
    displaySubtitle: 'PDR Control: technician-guided paintless dent repair',
    label: 'Applied AI case challenge',
    category: 'Applied AI case challenge',
    summary: 'A response to Rivian’s Applied Intelligence case challenge: PDR Control, an interactive prototype of a technician-guided repair system for paintless dent repair, using synthetic scan data, simulated hardware and rule-based decisions.',
    year: '2026',
    dateRange: 'Nov 2026',
    role: 'Applied Intelligence case candidate',
    org: 'Rivian Applied Intelligence case challenge',
    status: 'Interactive prototype',
    description: 'Surface measurement, repair rules and connected-tool guidance for paintless dent repair.',
    meta: { company: 'Rivian Applied Intelligence (case challenge)', role: 'Concept, product strategy, interaction design and prototype development', dates: 'November 2026', status: 'Interactive prototype with synthetic data and simulated hardware' },
    cover: 'obj-pdr-control',
    // The opening is the walkthrough's poster (a plain URL, not a registered image): nothing to warm.
    hero: [],
    next: 'ai-leasing-agent',
    seo: {
      title: 'Rivian Applied Intelligence Case',
      description: 'A response to Rivian’s Applied Intelligence case challenge. PDR Control: an interactive prototype of technician-guided paintless dent repair, with surface measurement, rule-based planning, a simulated connected instrument and verification by a second scan.',
    },
  },
  {
    id: 'spreadsheet-agent',
    slug: 'spreadsheet-agent',
    order: 5,
    group: 'playground',
    name: 'AI Spreadsheet Agent',
    displayName: 'AI Spreadsheet Agent',
    displaySubtitle: 'A rule-based prototype for generating editable spreadsheets from written requests',
    label: 'Request-to-spreadsheet prototype',
    summary: 'A rule-based prototype for generating editable spreadsheets from written requests, using synthetic data.',
    year: '2026',
    dateRange: '2026',
    role: 'Independent project',
    org: 'Independent',
    status: 'Independent prototype',
    description: 'A request, a reviewable plan, and an editable spreadsheet.',
    meta: { company: 'Independent project', role: 'Designed and built the prototype', dates: '2026', status: 'Rule-based prototype using synthetic data' },
    cover: 'obj-spreadsheet-agent',
    // The opening is the recording's poster (a plain URL, not a registered image): nothing to warm.
    hero: [],
    next: 'client-work',
    seo: {
      title: 'AI Spreadsheet Agent',
      description: 'An AI spreadsheet agent that turns written instructions into structured, editable spreadsheets, with a planning step before generation and cell details that trace values to their source.',
    },
  },
  {
    id: 'client-work',
    slug: 'creative-production',
    order: 6,
    group: 'playground',
    name: 'Creative Production',
    displayName: 'Creative Production',
    displaySubtitle: 'Client film production at Shift Content',
    label: 'Client film production at Shift Content',
    category: 'Shift Content internship',
    summary: 'Production work on client films and related agency work during an internship at Shift Content in London.',
    year: '2026',
    dateRange: 'Jan–May 2026',
    role: 'Creative Strategy and Client Solutions Intern',
    org: 'Shift Content, London',
    status: 'Agency client work',
    description: 'Production preparation, filming, and coordination at Shift Content.',
    meta: { company: 'Shift Content, London', role: 'Creative Strategy & Client Solutions Intern', dates: 'January to May 2026', status: 'Three completed client films' },
    cover: 'obj-creative-production',
    // The opening is a moving frame (a video poster, not a registered image): nothing to warm.
    hero: [],
    next: 'ixl-adaptive-learning',
    seo: {
      title: 'Creative Production',
      description: 'Production preparation, filming, and coordination on fashion, interview, and event projects at Shift Content in London.',
    },
  },
  {
    // Added 2026-12-02. After PDR Control in the list and in the Previous and Next loop (PDR Control → here → Extended Cognition).
    id: 'ixl-adaptive-learning',
    slug: 'ixl',
    order: 7,
    group: 'playground',
    name: 'IXL Design Challenge',
    displayName: 'IXL Design Challenge',
    displaySubtitle: 'Feature ideas and homework assignments for IXL',
    label: 'Product design challenge',
    category: 'Product design challenge',
    summary: 'A design challenge response proposing four features for students, teachers and parents, and a homework assignment for IXL.',
    year: '2026',
    dateRange: 'Aug 2026',
    role: 'Associate Product Manager applicant',
    org: 'IXL Learning design challenge',
    status: 'Concept',
    description: 'Feature ideas and homework assignments for IXL.',
    meta: { company: 'IXL Learning (design challenge)', role: 'Research, product proposal and interactive presentation', dates: 'August 2026', status: 'Concept' },
    cover: 'obj-ixl',
    // The opening is the walkthrough's poster (a plain URL, not a registered image): nothing to warm.
    hero: [],
    next: 'jumpstart-finance',
    seo: {
      title: 'IXL Design Challenge',
      description: 'A response to IXL Learning’s Associate Product Manager design challenge: features for students, teachers and parents, and a homework assignment that combines skills, lessons and videos.',
    },
  },
  {
    id: 'jumpstart-finance',
    slug: 'jumpstart',
    order: 8,
    group: 'playground',
    name: 'Jumpstart Finance',
    displayName: 'Jumpstart Finance',
    displaySubtitle: 'Product development for a financial education app concept',
    label: 'Financial education venture concept',
    category: 'Student venture',
    summary: 'A financial education concept and mobile prototype developed at the European Innovation Academy in Porto.',
    year: '2024',
    dateRange: 'Jun–Jul 2024',
    role: 'Founder & Product Lead',
    org: 'European Innovation Academy, Porto',
    status: 'Venture concept and prototype',
    description: 'A student venture exploring mobile financial education.',
    meta: { company: 'Jumpstart Finance (student venture)', role: 'Founder & Product Lead', dates: 'June to July 2024', status: 'Program concept and prototype' },
    cover: 'obj-jumpstart-finance',
    // The three original prototype screens beside the introduction (Profile, Home, Community).
    hero: [
      { image: 'jf-tile-profile', sizes: PHONE_SIZES },
      { image: 'jf-tile-home', sizes: PHONE_SIZES },
      { image: 'jf-tile-third', sizes: PHONE_SIZES },
    ],
    next: 'cafepress-uk',
    seo: {
      title: 'Jumpstart Finance',
      description: 'A five-person student venture at the European Innovation Academy in Porto, from customer interviews to a financial education app prototype and investor pitch.',
    },
  },
  {
    id: 'cafepress-uk',
    slug: 'cafepress-uk',
    order: 9,
    group: 'playground',
    name: 'CafePress UK Market Strategy',
    displayName: 'CafePress UK Market Strategy',
    displaySubtitle: 'Market research, supplier evaluation, and a localized UK storefront concept',
    label: 'UK market research and storefront concept',
    category: 'PlanetArt internship',
    summary: 'UK market research and a localized storefront concept during a PlanetArt internship.',
    year: '2026',
    dateRange: 'Jun–Aug 2026',
    role: 'Product Operations & Merchandising Intern',
    org: 'PlanetArt',
    status: 'Research and storefront concept',
    description: 'UK market research and a localized storefront concept.',
    meta: { company: 'PlanetArt (CafePress)', role: 'Product Operations & Merchandising Intern', dates: 'June to August 2026', status: 'Research and storefront concept' },
    cover: 'obj-cafepress-uk',
    // The storefront concept beside the introduction.
    hero: [{ image: 'cp-storefront', sizes: STAGE_SIZES }],
    next: 'spreadsheet-agent',
    seo: {
      title: 'CafePress UK Market Strategy',
      description: 'UK market research and recommendations for adapting CafePress’s business offer, with a storefront concept, from a PlanetArt internship.',
    },
  },
]

export const projectById = (id: ProjectId): Project => {
  const p = PROJECTS.find((x) => x.id === id)
  if (!p) throw new Error(`Unknown project ${id}`)
  return p
}

export const projectPath = (p: Pick<Project, 'slug'>) => `/work/${p.slug}`

export const projectBySlug = (slug: string | undefined) => PROJECTS.find((p) => p.slug === slug)

/** Legacy slugs that redirect to a current case study. */
const LEGACY_SLUGS: Record<string, string> = { planetart: 'cafepress-uk', shift: 'creative-production' }

/** The project whose case study is at `pathname` (legacy /work/planetart and /work/shift count too). */
export const projectForPath = (pathname: string) => {
  const slug = pathname.replace(/\/+$/, '').split('/')[2]
  if (!pathname.startsWith('/work/')) return undefined
  return projectBySlug(LEGACY_SLUGS[slug] ?? slug)
}
