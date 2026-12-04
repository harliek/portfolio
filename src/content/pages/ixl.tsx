/**
 * IXL Design Challenge (added 2026-12-02; Harlie's request of 2026-12-03: use the most recent version): Harlie's
 * response to IXL Learning's Associate Product Manager design challenge (August 2026), in the other told cases' format:
 * the introduction and four sections on the left, a recording of the interactive presentation fixed beside them. The
 * presentation is its final Netlify deployment of 26 August 2026 (v211); the recording scrolls it in a browser at
 * 1920×1200 (IXL Design Challenge/ixl-walkthrough-master.mp4). The 19 August version, with the learner model, is kept
 * beside it as ixl-walkthrough-aug19-master.mp4 and is no longer used.
 *
 * Copy: Harlie's text of 2026-12-03, condensed the same day at Harlie's request ("more concise and intellectual");
 * feature names in italics as Harlie set them.
 *
 * Recording chapters (seconds): cover 0, what IXL is 3.8, three users 9.6, Ask a question 15.4, Talk it out 20.7,
 * Pin it for later 26, school-linked parent view 31.3, homework assignments 36.5 (data 44.9, review and completion
 * 53.3, grades and exceptions 61.7), end 68.75.
 */
export const IXL = {
  title: 'IXL Design Challenge',
  meta: ['Educational Product Design · 2026'],
  lede: (
    <p>
      For IXL Learning’s Associate Product Manager design challenge, I proposed four features and a unified homework system to make learning progress legible to students, teachers, and parents.
    </p>
  ),
  /** One part of the recording per section (seconds; the last plays once and holds). */
  segments: [
    [0, 14.0],
    [14.1, 24.6],
    [24.7, 35.2],
    [35.3, 68.6, 'hold'],
  ] as const,
  /** One still per section, under reduced motion. */
  stills: [6, 17, 28, 38],
  steps: [
    {
      title: 'Understanding the Learning Experience',
      text: 'I mapped the distinct needs of students, teachers, and parents. Each draws on the same learning evidence but needs different context to interpret progress and act on it.',
    },
    {
      title: 'Supporting Students',
      text: (
        <>
          <em>Ask a Question</em> routes unresolved questions to the teacher with the underlying practice evidence. <em>Talk It Out</em> accepts spoken answers where verbal production is part of the skill being assessed.
        </>
      ),
    },
    {
      title: 'Connecting Teachers and Parents',
      text: (
        <>
          <em>Pin It for Later</em> lets teachers preserve evidence of a student’s difficulty and return to it. A school-linked parent view brings assignments, progress, and teacher feedback into the parent account.
        </>
      ),
    },
    {
      title: 'Rethinking Homework',
      text: 'One assignment model unifies skills, lessons, and videos. I specified its data model, completion criteria, publishing workflow, and grade-level variations.',
    },
  ],
}
