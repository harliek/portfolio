import '../../styles/pages/extended-cognition.css'
import { CasePage } from '../../components/case/CasePage'
import { CaseStory } from '../../components/case/CaseStory'
import { EC as C } from '../../content/pages/extended-cognition'
import { projectById } from '../../content/projects'

const project = projectById('extended-cognition')

const FUNCTIONS = [
  ['Experience', 'Hippocampus'],
  ['Knowledge', 'Neocortex'],
  ['Emotion', 'Amygdala'],
  ['Reasoning', 'Prefrontal'],
  ['Identity', 'Default mode'],
  ['Skills', 'Cerebellum'],
] as const

/** The architecture, top to bottom: words in, routed to functions, one memory with sources, two ways to explore it. */
function Architecture() {
  return (
    <figure className="ec-fig ec-arch">
      <figcaption className="visually-hidden">
        Architecture: a conversation is routed to functions for experience, knowledge, emotion, reasoning, identity and skills. They write to one memory in which every record keeps its source. A model reads across that memory for threads and patterns, which are interpretations. The person explores it as a visual mind or by asking a guide, and can correct it.
      </figcaption>
      <div aria-hidden="true" className="ec-arch__flow">
        <p className="ec-node">What she says</p>
        <p className="ec-node ec-node--quiet">Routed (Thalamus)</p>
        <ul className="ec-arch__functions">
          {FUNCTIONS.map(([name, region]) => (
            <li key={name} className="ec-node">
              {name}
              <small>{region}</small>
            </li>
          ))}
        </ul>
        <p className="ec-node ec-node--record">One memory · every record keeps its source</p>
        <p className="ec-node ec-node--reading">A model’s reading: threads, patterns, conflicts</p>
        <div className="ec-arch__ways">
          <p className="ec-node">The Mind: explore</p>
          <p className="ec-node">The guide: ask</p>
        </div>
      </div>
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
      <p>13 questions, one run, judged by an AI model. Not human validation. About one sentence in ten is still not fully supported.</p>
    </figure>
  )
}

/** Extended Cognition: the recording follows one thread; two sections hold a figure over it. */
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
          figures: [null, null, null, <Architecture key="a" />, null, null, <Grounding key="g" />, null],
          label: 'A walkthrough of the Extended Cognition prototype with synthetic data: one thread drawn through a brain, followed step by step, a question asked of the guide, the processing behind the answer, and a tentative pattern',
          play: true,
          action: 'Play Extended Cognition walkthrough',
        }}
      />
    </CasePage>
  )
}
