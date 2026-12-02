/**
 * Extended Cognition (added 2026-12-02, on a branch; not published until Harlie approves it): the told cases' format,
 * the introduction and the sections on one side and the recording held beside them. Two sections hold a figure over
 * the recording: the architecture and the grounding measurement (ExtendedCognition.tsx).
 *
 * Sources, all in the project's own repository ("External Mind"): the question is from Harlie's project brief; the
 * earlier Salesforce and Agentforce version is described there. The trained-classifier result is
 * docs/m3-adapter-run1.md and docs/m-trained-gate.md; the claim-checking figures are docs/m-claim-checking.md
 * (13 questions, one run, an AI judge, no human labels). The recording uses synthetic data only; the person in it is
 * fictional; its guide answer is a real captured answer, replayed with a shorter wait.
 *
 * Recording chapters (seconds): the brain and a thread 0, following the thread 10.4, asking the guide 39.9, how an
 * answer and a message are processed 60.7, a tentative pattern 77, end 95.
 */
export const EC = {
  title: 'Extended Cognition',
  meta: ['Independent Research and Development · 2026 · Ongoing', 'Synthetic demonstration data'],
  lede: (
    <p>
      Can artificial intelligence extend human cognition? My ongoing research prototype explores one route: an evolving, connected record of what a person experiences, knows, feels and believes, which they can walk through and question. I designed it and built it with AI coding assistance.
    </p>
  ),
  segments: [
    [0, 10.3],
    [10.4, 39.8],
    [39.9, 60.6],
    [60.7, 76.9],
    [77, 95, 'hold'],
    [60.7, 76.9],
    [39.9, 60.6],
    [0, 10.3],
  ] as const,
  /** The whole recording's length (s): the last section's part is not the recording's end. */
  duration: 95,
  stills: [3, 14, 54, 65, 90, 66, 54, 3],
  steps: [
    {
      title: 'The question',
      text: 'Notes and chat histories keep what someone said, but not how one thing changed another. I rebuilt an earlier brain-inspired version, made with Salesforce and Agentforce, to study that.',
    },
    {
      title: 'One thread through a mind',
      text: 'A wish to lead is followed for 17 months through experience, feeling, knowledge, belief and identity, with her own words behind each step.',
    },
    {
      title: 'Asking beside the evidence',
      text: 'The guide answers next to the thread. Each sentence is marked recorded, inferred, possible or can’t tell, and points to the records it rests on.',
    },
    {
      title: 'Functions that share one memory',
      text: 'Memory research treats events, facts and skills as partly separate. Here each statement keeps its source and goes to a function named after a brain region: a way to organise software, not a simulation.',
    },
    {
      title: 'The person stays the judge',
      text: 'Her words and a model’s reading of them are kept apart. A pattern is offered as tentative, with occasions for and against it, and she can reject it.',
    },
    {
      title: 'Choosing what to trust',
      text: 'The small classifiers I trained missed much of the rarer material, so the demonstration’s records come from a larger external model, given synthetic data only. Corrections and source links are ordinary code.',
    },
    {
      title: 'Testing the reasoning',
      text: 'Valid citations did not make claims true. A second pass now checks the meaning of each claim against the full messages, then keeps, rewrites or removes it.',
    },
    {
      title: 'Limits and next',
      text: 'No real person has used it with their own life, and no person has verified its labels. Next: human annotation, better checks on claims of absence, and testing whether specialised parts beat one model.',
    },
  ],
}
