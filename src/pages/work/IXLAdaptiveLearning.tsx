import { CasePage } from '../../components/case/CasePage'
import { CaseStory } from '../../components/case/CaseStory'
import { IXL as C } from '../../content/pages/ixl'
import { projectById } from '../../content/projects'

const project = projectById('ixl-adaptive-learning')

/** IXL Design Challenge: four sections on the left; the recording of the presentation fixed beside them. */
export default function IXLAdaptiveLearning() {
  return (
    <CasePage project={project} className="page-ixl">
      <CaseStory title={C.title} meta={C.meta} lede={C.lede} steps={C.steps} stage={{
          kind: 'video',
          src: '/media/video/ixl-recording-1440.mp4',
          dialogSrc: '/media/video/ixl-recording-1920.mp4',
          poster: '/media/img/ixl-recording-poster-1440.webp',
          width: 1440,
          height: 900,
          segments: C.segments,
          stills: C.stills,
          label: 'A walkthrough of the IXL design challenge presentation: the three users, four feature ideas, and homework assignments',
          play: true,
          action: 'Play IXL walkthrough',
        }} />
    </CasePage>
  )
}
