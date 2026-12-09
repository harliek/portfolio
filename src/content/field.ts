import type { ImageId } from './media'
import { projectById, projectPath, type ProjectId } from './projects'

/**
 * The homepage's projects, in Harlie's order of 2026-12-03 and 2026-12-04, which is the grid's rows (ProjectGrid): Creative
 * Portfolio (opens /creative/, marked as a link to another site), About me (opens the About page), Creative
 * Production; Extended Cognition, Rivian Applied Intelligence Case (PDR Control), AI Leasing Agent; AI Spreadsheet
 * Agent, Merchandising Platform, IXL Design Challenge; and Jumpstart Finance and CafePress UK Market Strategy, centred
 * under them. Rows 2 to 4 are grouped by colour (Harlie, 2026-12-04): the dark tiles (navy brain, charcoal car, chat
 * on black), then the white screens with green accents, then the green-and-white pair. The films sit in the rounded
 * frame and play muted; the Jumpstart phones grow and shrink a little in turn, and the leasing conversation arrives
 * message by message. The field is one flat strip that loops endlessly and turns by itself. The phone menu lists the
 * case studies in the same order (projects.ts); Previous and Next keep their own loop.
 *
 * The footage's posters are WebP, the same frames as the JPEGs they replaced and together about a third smaller
 * (Harlie's approval, 2026-09-29; performance audit C4/F7). A poster has no fallback: Safari without WebP (macOS 10.15
 * and older) shows none before the first frame, and under reduced motion none at all.
 *
 * `line` is one short caption per tile, a noun phrase without a full stop
 * like "Film and visual art" (Harlie's brief, 2026-09-28: six of them ended
 * with one), kept to what the case studies support (prototypes stay
 * prototypes; qualifiers such as simulated AI responses and synthetic data
 * are stated in the case studies). About me's names the About page's
 * sections; it had repeated the tagline printed just above the strip.
 * Copy brief of 2026-09-28: each project tile's line is Harlie's supporting description, a short noun phrase
 * (Creative Production's follows their pattern; Creative Portfolio's matches the About page's card line).
 * Copy brief of 2026-09-29: CafePress UK's is a storefront concept (the deck's concept image, not a coded prototype),
 * Creative Production's names the work rather than "support", and Creative Portfolio's follows Harlie's sentence.
 */
/** One turn of the leasing conversation: the renter (initials) or the assistant (an icon). */
export interface ChatLine {
  from: 'renter' | 'assistant'
  text: string
}

/**
 * A tile's picture: footage in the rounded frame, the Jumpstart phones, or the leasing conversation. (Stills, cutouts
 * and widget compositions were retired with the tiles that used them; Harlie's brief, 2026-09-28, code cleanup.)
 */
export type PlaneMedia =
  | { kind: 'video'; src: string; poster: string; position?: string }
  | { kind: 'screens'; screens: readonly ImageId[] }
  | { kind: 'chat'; initials: string; lines: readonly ChatLine[] }

/** Kinds shown as free-standing objects over the page (no card, frame or ground behind them). */
export const isFree = (m: PlaneMedia) => m.kind === 'screens' || m.kind === 'chat'

export interface FieldProject {
  /** A case study, 'about' for the About me tile (the /about page), or 'creative' for the creative portfolio. */
  id: ProjectId | 'about' | 'creative'
  title: string
  line: string
  /**
   * Featured tiles only (restructure of 2026-12-08): the organisation and year in small capitals above the title, and
   * one plain result or status line under the caption. Facts from the case pages and the résumé only.
   */
  context?: string
  outcome?: string
  /** Featured only: the capabilities this case is chosen to show (Harlie's brief of 2026-12-09). */
  shows?: readonly string[]
  media: PlaneMedia
  /** Accessible description of the plane's picture (for the link's name). */
  alt: string
}

export const FIELD: readonly FieldProject[] = [
  {
    id: 'creative',
    title: 'Creative Portfolio',
    line: 'Original films, drawings, and visual studies',
    // The paint video from the About page's Creative Portfolio card (art-portfolio-960.mp4), muted; it loops.
    media: { kind: 'video', src: '/media/video/art-portfolio-960.mp4', poster: '/media/img/art-portfolio-poster-960.webp' },
    alt: 'Wet pink, violet and orange paint in motion, from the art portfolio',
  },
  {
    id: 'about',
    title: 'About me',
    line: 'Cognitive science, applied AI, and product development',
    // Harlie's video for the tile (about tile.m4v, 1280x720, 18.2s), muted at normal speed; it loops at its end.
    media: { kind: 'video', src: '/media/video/about-tile-960.mp4', poster: '/media/img/about-tile-poster-960.webp', position: '50% 40%' },
    alt: 'Harlie Katz speaking to the camera in front of a bookshelf',
  },
  {
    id: 'client-work',
    title: 'Creative Production',
    line: 'Client campaigns, film production, and photography',
    // The film's first 35.6s, ending at a scene cut (nickleby-tile-cut-640.mp4: the start of nickleby-640.mp4's video
    // stream, without the audio the muted tile never plays; scripts/prepare-media.mjs, task `video`), muted at normal
    // speed; it continues where it left off and loops at its end. It replaced the whole 1:40 film, 5.6 MB and the homepage's largest download, mostly never seen
    // (Harlie's approval, 2026-09-29; performance audit F9). The film dialog on the Creative Production page keeps the
    // whole film, nickleby-640.mp4, with its sound.
    media: { kind: 'video', src: '/media/video/nickleby-tile-cut-640.mp4', poster: '/media/img/nickleby-poster-1138.webp', position: '40% 45%' },
    alt: 'The Nickleby Capital interview film',
  },
  {
    // Added 2026-12-02; after AI Leasing Agent, opening the third row (Harlie, 2026-12-04: "End of row 2"). The
    // recording's opening (0 to 7.5s): the prototype's brain with synthetic data and one thread drawn through it, its
    // steps lighting in turn, with the caption saying the person is fictional and the data synthetic. New filename
    // (2026-12-04) so browsers fetch the new cut.
    id: 'extended-cognition',
    title: 'Extended Cognition',
    line: 'A brain-inspired AI architecture for extending human cognition',
    media: { kind: 'video', src: '/media/video/ec-tile-thread-960.mp4', poster: '/media/img/ec-tile-thread-poster-960.webp', position: '50% 50%' },
    alt: 'The Extended Cognition prototype with synthetic data: a luminous point-cloud brain with its regions labelled and one thread drawn through it',
  },
  {
    // Added 2026-11-04. Since 2026-12-04 the Rivian Applied Intelligence case (Harlie's request), the product named in
    // the line. The walkthrough's beginning on the car (the first 11s of Harlie's recording), muted, looping (Harlie's choice).
    id: 'pdr-control',
    title: 'Rivian Applied Intelligence Case',
    line: 'PDR Control: measured, technician-guided paintless dent repair',
    media: { kind: 'video', src: '/media/video/pdr-tile-car-960.mp4', poster: '/media/img/pdr-tile-car-poster-960.webp', position: '50% 50%' },
    alt: 'The PDR Control prototype opening on a Rivian R1S, the vehicle turning before the damaged door is chosen',
  },
  {
    id: 'ai-leasing-agent',
    title: 'AI Leasing Agent',
    line: 'Defining and testing an assistant for recurring leasing questions',
    // Shortened from the messages in the case study's illustrative conversation (valiance-messages): general questions
    // answered, the fee waiver and the unit hold routed to the leasing staff. No availability, price or appointment is
    // confirmed.
    media: {
      kind: 'chat',
      initials: 'J',
      lines: [
        { from: 'renter', text: 'Hi! I’m looking for a two-bedroom near campus for August. I have one cat.' },
        { from: 'assistant', text: 'Thanks for reaching out! I can help with floor plans, pet policies, and the application process.' },
        { from: 'renter', text: 'Can you waive the application fee and hold unit 2B?' },
        { from: 'assistant', text: 'Requests to waive the fee or hold a unit need review by our leasing staff. I’ll connect you with a team member.' },
      ],
    },
    alt: 'An illustrative leasing conversation: a renter asks about a two-bedroom, a fee waiver and a unit hold, and the assistant answers the general questions and passes the requests to the leasing staff',
  },
  {
    id: 'spreadsheet-agent',
    title: 'AI Spreadsheet Agent',
    line: 'Written requests into reviewable plans and editable sheets',
    // Harlie's choice (Spreadsheet Agent/Spreadsheet Video.mov from 24s, the sheet built and scrolled, then All Sheets;
    // ends at 36.6s, before the screen-capture toolbar appears), muted at normal speed; it loops at its end.
    media: { kind: 'video', src: '/media/video/spreadsheet-tile-960.mp4', poster: '/media/img/spreadsheet-tile-poster-960.webp', position: '50% 0%' },
    alt: 'A recording of the AI Spreadsheet Agent: a finished sheet of B2B products with vendor, cost, retail price and margin, then the list of saved sheets',
  },
  {
    id: 'merchandising-platform',
    title: 'Merchandising Platform',
    line: 'Connecting product, supplier, sales, and promotion data',
    // The merchandising dashboard recording (Harlie's request; PlanetArt/Merchandising Dashboard/Dashboard Video.mov
    // through its site encode, merch-console-960.mp4, 56.3s): the whole walkthrough, muted at normal speed, looping.
    media: { kind: 'video', src: '/media/video/merch-console-960.mp4', poster: '/media/img/merch-console-poster-960.webp', position: '30% 50%' },
    alt: 'A recording of the Merchandising Platform prototype: the overview, the product catalog, a product’s reorder calculation, the inventory and the vendors',
  },
  {
    // Added 2026-12-02. A continuous scroll from the cover through the four ideas (2026-12-03). On the last row, beside
    // PDR Control, in Merchandising Platform's former place (Harlie, 2026-12-04).
    id: 'ixl-adaptive-learning',
    title: 'IXL Design Challenge',
    line: 'Feature ideas and homework assignments for IXL',
    media: { kind: 'video', src: '/media/video/ixl-tile-960.mp4', poster: '/media/img/ixl-tile-poster-960.webp', position: '50% 50%' },
    alt: 'A scroll through the IXL design challenge presentation: the cover, a teacher’s class overview, the three users, and mockups of the four feature ideas',
  },
  {
    id: 'jumpstart-finance',
    title: 'Jumpstart Finance',
    line: 'Financial education for students through interactive learning',
    media: {
      kind: 'screens',
      // Harlie's three phones (PNG Tiles/jumpstart tile 1 to 3), made free-standing.
      screens: ['jf-tile-profile', 'jf-tile-home', 'jf-tile-third'],
    },
    alt: 'Three Jumpstart Finance phone screens, redrawn in 2026 from the 2024 prototype: the learning journey, the home screen, and the community forum',
  },
  {
    id: 'cafepress-uk',
    title: 'CafePress UK Market Strategy',
    line: 'UK market strategy and localized storefront concepts',
    // Harlie's video for the tile (cafepress uk tile.mov, 2330x1234, 10.3s): 1.0 to 5.3s at its own speed, then the
    // same in reverse, so the page scrolls down and back up in one seamless loop (8.5s; Harlie's requests). In the
    // rounded frame like Creative Production, muted. Kept to the left so the CafePress logo stays in the frame.
    media: { kind: 'video', src: '/media/video/cafepress-tile-960.mp4', poster: '/media/img/cafepress-tile-poster-960.webp', position: '25% 0%' },
    // The recording shows the live US site, the model the UK research assessed (the case study's opening); it was
    // described as if it were Harlie's UK prototype (Harlie's brief, 2026-09-28).
    alt: 'A recording scrolling through CafePress Business’s US storefront, the model the UK research started from: custom products, categories, featured brands and customer reviews',
  },
]

/** Where a tile leads: its case study, or the About page. */
export const fieldPath = (item: FieldProject) =>
  item.id === 'about' ? '/about' : item.id === 'creative' ? '/creative/' : projectPath(projectById(item.id))

/** The creative portfolio is a separate build outside the router: its tile opens with a full page load. */
export const isExternalTile = (item: FieldProject) => item.id === 'creative'

/**
 * What each tile does, at the end of its link's name (a case study's otherwise). The Creative Portfolio tile loads
 * the separate creative site; it was announced as a case study (Harlie's brief, 2026-09-28, accessibility).
 */
const ACTION: Partial<Record<FieldProject['id'], string>> = {
  about: 'Open the About page',
  creative: 'Open films and drawings (a separate site)',
}

/** A tile link's accessible name: its title, its picture's description and what it opens. */
export const tileLabel = (item: FieldProject) =>
  [item.context, item.title, item.line, item.outcome, item.shows?.join(', '), item.alt].filter(Boolean).join('. ') + `. ${ACTION[item.id] ?? 'View case study'}`

/**
 * The restructure of 2026-12-08 (feedback from a product leader: too much competing for attention). The homepage shows
 * four case studies, with their organisation, what Harlie did and the result; everything else lives in the Playground
 * (/playground), which also opens the original creative site. About is in the header, not a tile.
 *
 * Order: the deployed result first (Valiance), then the PlanetArt platform, then the two built systems.
 */
const FEATURED_DETAILS: Partial<Record<FieldProject['id'], Pick<FieldProject, 'context' | 'outcome' | 'line' | 'shows'>>> = {
  'ai-leasing-agent': {
    context: 'Valiance Capital · 2024–2025',
    line: 'I defined what an AI leasing assistant could answer and where staff take over, then tested it and documented its failure cases',
    shows: ['AI implementation', 'Requirements and evaluation', 'Adoption'],
    outcome: 'Adopted across 18 properties, with response times reduced by 95%',
  },
  'merchandising-platform': {
    context: 'PlanetArt · 2026',
    line: 'I saw merchandising data scattered across systems during my internship, then designed and built one platform that ranks reorders by margin at risk',
    shows: ['Product development', 'Commercial reasoning', 'Initiative'],
    outcome: 'Working prototype presented to PlanetArt’s product and engineering teams',
  },
  'extended-cognition': {
    context: 'Independent · 2026–present',
    line: 'I designed and built an AI system that keeps what a person reported, what they believe and what the AI infers apart, with every inference tied to its evidence',
    shows: ['Original product', 'AI architecture', 'Evidence-based reasoning'],
    outcome: 'Functional research prototype, shown with synthetic data',
  },
  'pdr-control': {
    context: 'Case challenge response · 2026',
    line: 'I turned dent-repair expertise into a scan, coded eligibility rules and step-by-step guidance a less experienced technician can follow',
    shows: ['Technical problem solving', 'Interaction design', 'Domain translation'],
    outcome: 'Interactive prototype with synthetic scans and simulated hardware',
  },
}

const FEATURED_ORDER = ['ai-leasing-agent', 'merchandising-platform', 'extended-cognition', 'pdr-control'] as const

/** Everything that is not featured, in the order the Playground shows it. */
const PLAYGROUND_ORDER = ['creative', 'spreadsheet-agent', 'client-work', 'ixl-adaptive-learning', 'jumpstart-finance', 'cafepress-uk'] as const

const byId = (id: FieldProject['id']) => {
  const item = FIELD.find((f) => f.id === id)
  if (!item) throw new Error(`Unknown field item ${id}`)
  return item
}

export const FEATURED: readonly FieldProject[] = FEATURED_ORDER.map((id) => ({ ...byId(id), ...FEATURED_DETAILS[id] }))

/**
 * The Playground's tiles. The original creative site keeps its own build; here its tile is named for what it holds
 * (films and drawings), with the arrow that marks another site.
 */
export const PLAYGROUND: readonly FieldProject[] = PLAYGROUND_ORDER.map((id) =>
  id === 'creative' ? { ...byId(id), title: 'Films and Drawings' } : byId(id),
)

export const FEATURED_IDS: readonly ProjectId[] = FEATURED_ORDER
