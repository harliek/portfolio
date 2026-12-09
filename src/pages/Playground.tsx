import '../styles/home.css'
import { ProjectGrid } from '../components/home/ProjectGrid'
import { PLAYGROUND } from '../content/field'
import { PLAYGROUND_PAGE } from '../content/pages/playground'
import { usePageMeta } from '../hooks/usePageMeta'

/**
 * The Playground (restructure of 2026-12-08; it replaces the header's Creative Portfolio link): the work that is not one
 * of the four featured case studies. Films and drawings (the original creative site), client production, design
 * challenges and smaller prototypes, in the homepage's tile grid, over Harlie's Orb shader (the 'other' stage route).
 */
export default function Playground() {
  usePageMeta(PLAYGROUND_PAGE.title, PLAYGROUND_PAGE.description)
  return (
    <div className="home playground">
      <header className="playground__head">
        <h1 className="playground__title">{PLAYGROUND_PAGE.title}</h1>
        <p className="playground__lede">{PLAYGROUND_PAGE.lede}</p>
      </header>
      <ProjectGrid items={PLAYGROUND} id="playground-work" heading="Playground projects" />
    </div>
  )
}
