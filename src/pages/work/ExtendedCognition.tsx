import '../../styles/pages/extended-cognition.css'
import { CasePage } from '../../components/case/CasePage'
import { CaseStory } from '../../components/case/CaseStory'
import { EC as C } from '../../content/pages/extended-cognition'
import { projectById } from '../../content/projects'

const project = projectById('extended-cognition')

/** The principles, each with the brain region it takes its name from in the prototype, and its height in the drawing. */
const PRINCIPLES = [
  { name: 'Episodic memory', region: 'Hippocampus', y: 58 },
  { name: 'Semantic memory', region: 'Neocortex', y: 138 },
  { name: 'Emotion', region: 'Amygdala', y: 218 },
  { name: 'Executive reasoning', region: 'Prefrontal cortex', y: 298 },
  { name: 'Learning', region: 'Cerebellum', y: 378 },
] as const

const SHAPED = [
  { name: 'Knowledge', y: 118 },
  { name: 'Beliefs', y: 218 },
  { name: 'Identity', y: 318 },
] as const

/** The architecture in one drawing: the principles meet in one memory, linked to its sources, which shapes the rest. */
function Architecture() {
  return (
    <figure className="ec-arch">
      <figcaption className="visually-hidden">
        Episodic memory, semantic memory, emotion, executive reasoning and learning feed one shared memory, linked to its sources, through which knowledge, beliefs and identity can be explored.
      </figcaption>
      <svg viewBox="0 0 800 436" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="ec-core">
            <stop offset="0" stopColor="#71d8ff" stopOpacity="0.75" />
            <stop offset="0.35" stopColor="#246bda" stopOpacity="0.4" />
            <stop offset="1" stopColor="#246bda" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="430" cy="218" r="130" fill="url(#ec-core)" />
        <circle cx="430" cy="218" r="62" className="ec-ring" />
        <circle cx="430" cy="218" r="44" className="ec-ring" />
        {PRINCIPLES.map((p) => (
          <g key={p.name}>
            <path className="ec-link" d={`M250 ${p.y}C330 ${p.y} 310 218 386 218`} />
            <circle className="ec-node" cx="250" cy={p.y} r="5" />
            <text className="ec-name" x="232" y={p.y + 2} textAnchor="end">
              {p.name}
            </text>
            <text className="ec-region" x="232" y={p.y + 22} textAnchor="end">
              {p.region}
            </text>
          </g>
        ))}
        {SHAPED.map((s) => (
          <g key={s.name}>
            <path className="ec-link ec-link--out" d={`M474 218C550 218 530 ${s.y} 610 ${s.y}`} />
            <circle className="ec-node ec-node--out" cx="610" cy={s.y} r="5" />
            <text className="ec-name" x="628" y={s.y + 7}>
              {s.name}
            </text>
          </g>
        ))}
        <circle className="ec-node ec-node--core" cx="430" cy="218" r="9" />
        <text className="ec-region ec-core-label" x="430" y="312" textAnchor="middle">
          Linked to evidence
        </text>
      </svg>
    </figure>
  )
}

/** Extended Cognition: the recording follows the story; one diagram stands over it for the architecture. */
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
          height: 810,
          segments: C.segments,
          stills: C.stills,
          figures: [null, <Architecture key="a" />, null, null],
          note: C.note,
          label: 'A walkthrough of the Extended Cognition prototype with a fictional researcher\'s synthetic records: a thread on whether AI help builds understanding, traced across regions with her own words, a question asked of the guide, her beliefs over time, and the concepts with the kind of relationship that joins them',
          play: true,
          action: 'Play Extended Cognition walkthrough',
        }}
      />
    </CasePage>
  )
}
