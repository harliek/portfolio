/**
 * Extended Cognition (added 2026-12-02, on a branch; not published until Harlie approves it): the told cases' format
 * and length, the introduction and four sections beside the recording; the second section holds one diagram over it.
 * The words are Harlie's (brief of 2026-12-02). Sources: docs/content-provenance.md.
 *
 * The recording (2026-12-03) uses synthetic data only; the person in it, Selin, is a fictional researcher whose records
 * follow one question: whether AI help builds understanding or mainly performance. It runs at its own speed; the one thing
 * shortened is the guide's wait, a real captured answer replayed after 2.6s (live 12s), as the caption says.
 * Chapters (seconds, take of 2026-12-03, 62s): the brain with one thread lit 0, the thread traced across regions with her
 * own words 7.6, asking the guide 19.2, the chapter where her view turned 34.8, a belief revised with its source message
 * 43.1, the concepts and how they relate 52.6, end 62.3. One 1.3s moment was cut (the home view switching back to the
 * same thread after the guide closed); the cut is logged with the take.
 */
export const EC = {
  title: 'Extended Cognition',
  meta: ['Independent Research and Development · 2026'],
  lede: (
    <p>
      An interactive AI architecture inspired by the functional organization of the human brain, designed to augment human memory, reasoning, and learning.
    </p>
  ),
  /** One part of the recording per section (seconds); under the diagram the recording is hidden. */
  segments: [
    [0, 7.5],
    [0, 7.5],
    [7.6, 34.7],
    [34.8, 62.2, 'hold'],
  ] as const,
  stills: [4, 4, 26, 47],
  note: 'Brain-inspired prototype, not a validated model · Fictional person, synthetic data · Guide wait shortened',
  steps: [
    {
      title: 'Concept',
      text: 'My fascination with intelligence led me to study Cognitive Science and Data Science. I wanted to explore how artificial intelligence could strengthen human cognition while preserving intellectual autonomy.',
    },
    {
      title: 'Cognitive architecture',
      text: 'I translated principles of episodic and semantic memory, emotional processing, executive reasoning, and learning into interconnected computational systems, allowing users to explore how experiences shape knowledge, beliefs, and identity.',
    },
    {
      title: 'Intelligent exploration',
      text: 'An interactive cognitive environment and contextual AI assistant enable users to explore relationships across the mind. Each AI-generated interpretation is linked to the recorded experiences that support it and kept distinct from them.',
    },
    {
      title: 'Development',
      text: 'I independently conceptualized and designed the architecture, knowledge representation, and interaction experience, developing a functional prototype through AI-assisted software development.',
    },
  ],
}
