import '../../styles/pages/extended-cognition.css'
import { CasePage } from '../../components/case/CasePage'
import { CaseStory } from '../../components/case/CaseStory'
import { EC as C } from '../../content/pages/extended-cognition'
import { projectById } from '../../content/projects'

const project = projectById('extended-cognition')

/**
 * Each idea from cognitive science beside what the prototype does with it (`short` where the picture is small).
 * "3 of 31" and "19": the judged pairs in the demonstration's interpretation layer (one model, not verified).
 */
const IDEAS = [
  { idea: 'Episodic memory', region: 'Hippocampus', does: 'Events keep her exact words, when she told them and when they happened.', short: 'her words, dated' },
  { idea: 'Semantic memory', region: 'Neocortex', does: 'What she claims and knows is held by subject, apart from single events.', short: 'held by subject' },
  { idea: 'Emotional association', region: 'Amygdala', does: 'A feeling stays tied to its message; said and inferred are kept apart. No scores or diagnoses.', short: 'said, or inferred' },
  { idea: 'Executive reasoning', region: 'Prefrontal', does: 'Beliefs stay distinct from facts, with what supports them, cuts against them and revised them.', short: 'for and against' },
  { idea: 'Cognitive conflict', region: 'Anterior cingulate', does: 'Opposed statements are judged. Of 31 candidate pairs, one model judged 3 conflicts and 19 changes of mind.', short: 'conflict or change' },
  { idea: 'Identity', region: 'Default mode', does: 'Preferences, aims and open questions; patterns are tentative, never fixed traits.', short: 'tentative patterns' },
  { idea: 'Learning', region: 'Cerebellum', does: 'Saying you know something is not showing it: claimed and demonstrated are separate. Nothing here is yet marked demonstrated.', short: 'claim is not proof' },
  { idea: 'Metacognition', region: 'Coordinator', does: 'Answers say how sure they are, and their claims are checked before they are shown.', short: 'how sure, and why' },
] as const

function Science() {
  return (
    <figure className="ec-fig ec-science">
      <figcaption>What each idea does here</figcaption>
      <dl>
        {IDEAS.map((r) => (
          <div key={r.idea}>
            <dt>
              {r.idea}
              <small>{r.region}</small>
            </dt>
            <dd>
              <span className="ec-long">{r.does}</span>
              <span className="ec-short">{r.short}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p>After Squire (2004), Johnson et al. (1993), Miller &amp; Cohen (2001), Botvinick et al. (2001), Buckner et al. (2008), Flavell (1979). Inspiration only.</p>
    </figure>
  )
}

/** A labelled box of the architecture drawing. */
function Box({ x, y, w, h, title, sub, tone }: { x: number; y: number; w: number; h: number; title: string; sub: readonly string[]; tone?: 'reading' | 'record' }) {
  const top = y + h / 2 - (sub.length * 17) / 2
  return (
    <g className={tone ? `ec-box ec-box--${tone}` : 'ec-box'}>
      <rect x={x} y={y} width={w} height={h} rx={12} />
      <text x={x + w / 2} y={top + 3} className="ec-box__title">
        {title}
      </text>
      {sub.map((s, i) => (
        <text key={s} x={x + w / 2} y={top + 23 + i * 17} className="ec-box__sub">
          {s}
        </text>
      ))}
    </g>
  )
}

/** The relationships, as a list for small pictures. */
const LINKS = [
  ['Her words', 'quoted by typed records'],
  ['Records', 'read across for threads and patterns'],
  ['Records and readings', 'gathered into a drafted answer'],
  ['Each claim', 'checked against her original words'],
  ['Her judgment', 'saved beside a reading'],
] as const

/** The architecture: what points to what. Her judgment is saved but does not yet change the guide (stated in the figure). */
function Architecture() {
  return (
    <figure className="ec-fig ec-arch">
      <figcaption className="visually-hidden">
        Architecture. Nadia’s messages are kept word for word. Typed records quote them: experience, knowledge, emotion, reasoning, identity and skill. A model reads across the records for threads, patterns and judged conflicts, kept in a separate layer. A question gathers records and readings, a model drafts an answer, and a claim check compares each claim with her original words before the labelled answer reaches her. She can mark a reading fair or wrong; that is saved but does not yet change the guide.
      </figcaption>
      <svg viewBox="0 0 800 436" aria-hidden="true" focusable="false">
        <defs>
          <marker id="ec-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
            <path d="M0 0L8 4L0 8Z" />
          </marker>
        </defs>
        <g className="ec-links">
          <path d="M90 170V82H208" />
          <path d="M300 114V166" />
          <path d="M392 188H452V80H518" />
          <path d="M392 216H518" />
          <path d="M650 116V176" />
          <path d="M650 252V318" />
          <path d="M520 340H90V262" />
          <path d="M520 374H190V82H208" className="ec-links__check" />
          <path d="M60 170V22H650V42" className="ec-links__judge" />
        </g>
        <g className="ec-labels">
          <text x="98" y="104">
            says
          </text>
          <text x="308" y="145">
            quoted by
          </text>
          <text x="460" y="130">
            read across
          </text>
          <text x="424" y="208">
            evidence
          </text>
          <text x="658" y="151">
            context
          </text>
          <text x="658" y="290">
            claims
          </text>
          <text x="196" y="332">
            labelled answer
          </text>
          <text x="200" y="394">
            claims checked against her words
          </text>
          <text x="330" y="16">
            marks a reading fair or wrong (saved, not yet used by the guide)
          </text>
        </g>
        <Box x={20} y={172} w={140} h={88} title="Nadia" sub={['asks and judges']} />
        <Box x={210} y={50} w={182} h={64} title="Her words" sub={['kept verbatim']} tone="record" />
        <Box x={210} y={168} w={182} h={122} title="Typed records" sub={['experience · emotion', 'knowledge · reasoning', 'identity · skill']} tone="record" />
        <Box x={520} y={44} w={260} h={72} title="A model’s reading" sub={['threads · patterns · conflicts']} tone="reading" />
        <Box x={520} y={178} w={260} h={74} title="Drafted answer" sub={['to her question']} />
        <Box x={520} y={320} w={260} h={74} title="Claim check" sub={['keep · rewrite · remove']} />
      </svg>
      <dl className="ec-arch__list" aria-hidden="true">
        {LINKS.map(([from, to]) => (
          <div key={from}>
            <dt>{from}</dt>
            <dd>{to}</dd>
          </div>
        ))}
      </dl>
    </figure>
  )
}

/** docs/m-claim-checking.md: sentences an AI judge did not find fully supported, 13 questions. */
const RESULTS = [
  { label: 'Before the second pass', share: 26.3, count: '20 of 76' },
  { label: 'After claim checking', share: 9.6, count: '7 of 73' },
] as const

function Grounding() {
  return (
    <figure className="ec-fig ec-bars">
      <figcaption>Sentences not fully supported by the records</figcaption>
      <ul>
        {RESULTS.map((r) => (
          <li key={r.label}>
            <span>{r.label}</span>
            <strong>{r.share}%</strong>
            <i aria-hidden="true" style={{ width: `${(r.share / 30) * 100}%` }} />
            <small>{r.count} sentences</small>
          </li>
        ))}
      </ul>
      <p>13 questions, one run, judged by an AI model, with no independent human validation. The writer and the checker are the same model. Ten questions had been used to tune the answering prompt; on the other three, 6 of 17 fell to 2 of 17.</p>
    </figure>
  )
}

const STATUS = [
  {
    heading: 'Built',
    items: ['Records that quote their source', 'Threads and patterns, labelled as readings', 'Visual exploration and a guide', 'Claim checking on answers', 'Marking a reading fair or wrong'],
  },
  {
    heading: 'Not yet',
    items: ['Use with a real person’s life', 'Human-verified labels', 'Her judgment changing the guide', 'Practice and assessed learning', 'Proof that specialised parts beat one model', 'Reliable “nothing was recorded” claims'],
  },
] as const

function Status() {
  return (
    <figure className="ec-fig ec-status">
      <figcaption className="visually-hidden">Implemented capabilities and future research</figcaption>
      {STATUS.map((c) => (
        <div key={c.heading}>
          <p>{c.heading}</p>
          <ul>
            {c.items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </div>
      ))}
    </figure>
  )
}

/** Extended Cognition: the recording follows one thread; four sections hold a figure over it. */
export default function ExtendedCognition() {
  return (
    <CasePage project={project} className="page-extended-cognition">
      <CaseStory
        title={C.title}
        meta={C.meta}
        lede={C.lede}
        steps={C.steps}
        stage={{
          kind: 'video',
          src: '/media/video/ec-recording-1440.mp4',
          dialogSrc: '/media/video/ec-recording-1920.mp4',
          poster: '/media/img/ec-recording-poster-1440.webp',
          width: 1440,
          height: 784,
          segments: C.segments,
          stills: C.stills,
          duration: C.duration,
          figures: [null, null, <Science key="s" />, <Architecture key="a" />, null, null, null, <Grounding key="g" />, <Status key="n" />],
          label: 'A walkthrough of the Extended Cognition prototype with synthetic data: one thread drawn through a brain, followed step by step, a question asked of the guide (its real answer replayed with a shorter wait), the processing behind the answer, and a tentative pattern',
          play: true,
          action: 'Play Extended Cognition walkthrough',
        }}
      />
    </CasePage>
  )
}
