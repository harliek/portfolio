/**
 * Extended Cognition (added 2026-12-02, on a branch; not published until Harlie approves it): the told cases' format,
 * the introduction and the sections on one side and the recording held beside them. Four sections hold a figure over
 * the recording (ExtendedCognition.tsx). Sources for every claim: docs/content-provenance.md.
 *
 * The recording uses synthetic data only; the person in it is fictional; its guide answer is a real captured answer,
 * replayed with a shorter wait (2.6s; live 13.7s). Chapters (seconds): the brain and a thread 0, following the thread
 * 10.4, asking the guide 39.9, how an answer and a message are processed 60.7, a tentative pattern 77, end 95.
 */
export const EC = {
  title: 'Extended Cognition',
  meta: ['Independent Research and Development · 2026 · Ongoing', 'Synthetic demonstration data'],
  lede: (
    <p>
      A research prototype that connects what a person experiences, knows, feels and believes, so they can explore and question it. I originated the concept, designed its cognitive architecture and interaction, and developed it with AI-assisted software development.
    </p>
  ),
  /** One part of the recording per section (seconds); under a figure the recording is hidden. */
  segments: [
    [0, 10.3],
    [10.4, 39.8],
    [10.4, 39.8],
    [10.4, 39.8],
    [39.9, 60.6],
    [77, 95, 'hold'],
    [60.7, 76.9],
    [60.7, 76.9],
    [0, 10.3],
  ] as const,
  /** The whole recording's length (s): the last section's part is not the recording's end. */
  duration: 95,
  stills: [3, 14, 14, 14, 54, 90, 66, 66, 3],
  steps: [
    {
      title: 'Why I built it',
      text: 'A fascination with intelligence led me to study cognitive science and data science. Can AI strengthen human intelligence rather than replace it, supporting memory, reasoning, metacognition, self-understanding and self-directed learning while people keep their intellectual autonomy?',
    },
    {
      title: 'One thread through a mind',
      text: 'Nadia, a fictional teacher, says she wants to lead her department. Over 17 months the thread runs through events, feeling, knowledge, belief and identity, with her words behind each step. It does not reach skill learning.',
    },
    {
      title: 'From cognitive science to software',
      text: 'I borrowed distinctions, not anatomy: each idea became a rule the software follows. Some links are loose; conflict research mostly studies competing responses, not clashing beliefs. This is inspiration, not neurological fidelity or scientific validation.',
    },
    {
      title: 'Recorded, then interpreted',
      text: 'Her messages are kept word for word and every record points back to them, an idea borrowed from source monitoring. A model’s readings sit in a separate layer, and answers are checked against the original words.',
    },
    {
      title: 'Asking beside the evidence',
      text: 'Each sentence of an answer is marked recorded, inferred, possible or can’t tell. In this recording, the guide’s real answer is replayed with a shorter wait: 2.6 seconds instead of 13.7.',
    },
    {
      title: 'The person stays the judge',
      text: 'A pattern is offered as tentative, with occasions for and against it and what would change it. Nadia can mark it fair or say she reads it differently. This is where reflection and self-directed learning begin.',
    },
    {
      title: 'Engineering choices',
      text: 'Models extract records, propose readings and draft answers; ordinary code keeps the source links. Small models I trained missed much of the rarer material, so the demo uses larger external ones. I set the epistemic rules, directed the build and evaluated it.',
    },
    {
      title: 'Testing the reasoning',
      text: 'A real citation does not make a claim true, so a second pass checks each claim’s meaning. In a single AI-judged run of 13 questions, without independent human validation, sentences not fully supported fell from 26.3% (20 of 76) to 9.6% (7 of 73).',
    },
    {
      title: 'Built, and not yet',
      text: 'This is a working prototype, not evidence that it improves anyone’s thinking. Testing that, with real people and human-checked labels, is the next research step.',
    },
  ],
}
