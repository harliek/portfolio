/**
 * Extended Cognition (added 2026-12-02, on a branch; not published until Harlie approves it): the told cases' format
 * and length, the introduction and four sections beside the recording; the second section holds one diagram over it.
 * The words are Harlie's (brief of 2026-12-02). Sources: docs/content-provenance.md.
 *
 * The recording uses synthetic data only; the person in it is fictional. It runs at its own speed; the one thing
 * shortened is the guide's wait, a real captured answer replayed after 2.6s (live 13.7s), as the caption says.
 * Chapters (seconds): the brain and a thread 0, following the thread 10.4, asking the guide 39.9, how an answer and a
 * message are processed 60.7, a tentative pattern 77, end 95.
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
    [0, 10.3],
    [0, 10.3],
    [10.4, 60.6],
    [60.7, 95, 'hold'],
  ] as const,
  stills: [3, 3, 54, 90],
  note: 'Brain-inspired prototype, not a validated model · Synthetic data · Guide wait shortened',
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
