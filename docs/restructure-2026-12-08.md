# Portfolio restructure and Extended Cognition platform: audit and decisions

Date: 2026-12-08. Branch: `restructure/featured-work` (from `main` at 5dbb7b7). Not deployed.

## 1. Portfolio audit (before changes)

| Problem | Evidence | Effect on a hiring manager |
|---|---|---|
| No positioning before the work | Hero said "Harlie Katz / PORTFOLIO / AI Product Development, Strategy, & Prototyping", then went straight to tiles | Background, degree and target roles were only on About, one click away |
| Eleven tiles at equal weight | `field.ts` FIELD: Creative Portfolio, About me, Creative Production first; the four strongest pieces were tiles 4 to 8 | The first row a visitor saw was films and an About tile, not product work |
| No result on any tile | Tile caption = title + one line | The one deployed result (18 properties, 95% faster responses) sat in the fourth section of a case page |
| Header split the site into "About" and "Creative Portfolio" | `Header.tsx` | Creative work had the same navigation weight as everything professional |
| Phone menu listed nine projects | `WorkShelf.tsx` | Same overload on phones |

The case pages themselves were already compact (introduction plus four sections each, one recording or picture
held beside them). They cover problem, approach, decisions and result. I did not rewrite them.

## 2. Which four case studies

Requested: Merch Console (Merchandising Platform), Valiance AI Assistant (AI Leasing Agent), Extended Cognition,
Spreadsheet Agent.

| Project | Real-world result | Technical depth | Verdict |
|---|---|---|---|
| AI Leasing Agent (Valiance) | Adopted across 18 properties, response times reduced by 95% (résumé) | Requirements, boundaries, handoffs, scenario testing | Feature, first. The only deployed result in the portfolio |
| Merchandising Platform (PlanetArt) | Presented to PlanetArt's product and engineering teams. No usage or business metric exists in any source | Data model joined by SKU, reorder logic, margin-at-risk ranking | Feature. Problem found inside a real company, built independently |
| Extended Cognition | None yet (research prototype, synthetic data) | Highest: typed epistemic records, separate cognitive modules, an evaluation harness, 204 tests (README) | Feature. It becomes the product case study once real users arrive |
| **Rivian Applied Intelligence Case (PDR Control)** | None (case challenge) | Scan, rules, simulated instrument telemetry, verification by second scan; reports "no measurable improvement" instead of a false success | **Feature, in place of the Spreadsheet Agent** |
| AI Spreadsheet Agent | None | A **deterministic rule engine**, no language model (`content/pages/spreadsheet-agent.tsx` header; prototype source) | Move to Playground |

**Why I swapped the Spreadsheet Agent out.** The brief describes it as "an AI agent capable of performing
structured spreadsheet tasks, demonstrating ... an understanding of AI reliability". The prototype has no model in
it: the plan, the unmatched-terms list and the cell provenance are rules over a 1,200-record synthetic catalogue. A
technical reviewer who opens it would find that, and the "AI agent" framing would cost more credibility than the
tile earns. PDR Control is the stronger applied-AI piece and was built for a named company's case challenge. The
swap is one line in `src/content/field.ts` (`FEATURED_ORDER`) plus `group` and `next` in `projects.ts` if you
want the Spreadsheet Agent back. If it later gets a real model and an evaluation set (accuracy of plan vs. intent
over N requests), it becomes a strong fourth case.

**Merchandising Platform has no measurable business impact in any source.** The brief asks for it; I did not
invent one. The tile says what is true: a working prototype presented to PlanetArt's product and engineering
teams. If you have any follow-up (adopted, piloted, a number the team estimated), it goes in `FEATURED_DETAILS`.

## 3. What changed

* Homepage: hero kept (film, name, PORTFOLIO, subtitle). Under it, three sentences: degree and three-year
  completion; what Harlie does; target roles. Then "Selected work": four larger tiles, two to a row, each with
  organisation and year, title, one line, and one result or status line with the rose rule. Then one link band to
  the Playground.
* `/playground` (new): the six other pieces in the existing tile grid over the Orb shader, which until now only
  showed on the 404 page. "Creative Portfolio" becomes the "Films and Drawings" tile inside it; the original
  `/creative/` static site is unchanged and still reachable at its URLs.
* Header: About and Playground (Creative Portfolio link removed). Phone menu: the four featured cases, then About,
  Playground.
* Previous and Next: two loops. Featured cases cycle among themselves (so a hiring manager is never handed on to
  secondary work); Playground cases cycle among themselves. Back from a Playground case opened directly goes to
  `/playground`.
* About tile removed from the grid (About is in the header).

New copy (drafted by Claude, needs Harlie's review, `src/content/pages/home.tsx`, `playground.tsx`,
`FEATURED_DETAILS` in `field.ts`). All facts come from the case pages and the résumé.

### Acceptance criteria

| Criterion | Status |
|---|---|
| Degree, what Harlie does and target roles readable before the first case tile | Met (first scroll on desktop and phone) |
| At most four primary case studies on the homepage, each with organisation, role-level line and one result | Met |
| No unsupported metric; prototypes labelled as prototypes | Met (every outcome line traced to a case page or the résumé) |
| All non-featured work reachable in one click from header and homepage | Met (Playground) |
| Old URLs still work (`/creative/*`, `/work/planetart`, `/work/shift`, `/art`, `/film`) | Covered by `tests/routes.spec.ts` |
| No horizontal overflow at 375, 390, 768, 1440 | See test results below |

## 4. Extended Cognition: architecture audit

There are two codebases.

**A. Salesforce "Harlie's Mind"** (`~/Downloads/Extended Cognition`): an Agentforce employee agent (Mind Guide), LWC
UI, custom objects with private sharing, Apex services, a Developer Edition org. It holds Harlie's real data
(`seed/private`). It has uncommitted changes in five files.

**B. External Mind** (`~/External Mind`): Python FastAPI backend (about 17,000 lines), React + Three.js frontend,
SQLite files on disk, Anthropic models (Haiku 5.5 for extraction, Sonnet 5.5 for the guide and verification), an
evaluation harness and a per-call cost ledger. Data is synthetic only (README: "Private workspace: not started").
This is the one the portfolio recording shows.

### Salesforce is not the right base for a consumer product

* External consumer users need Experience Cloud licences (paid per member or login); Developer Edition orgs are
  not licensed for production use and have small storage limits.
* Agentforce actions run as the signed-in internal user; giving outside users their own agent context means
  either internal licences or a guest/community pattern with much weaker isolation guarantees.
* Iteration speed: every UI change is an LWC deploy into an org.

Recommendation: keep the Salesforce org as Harlie's private instance, untouched. Do not migrate its data. Build the
beta on External Mind.

### External Mind: what is multi-user ready and what is not

| Component | Ready? | Notes |
|---|---|---|
| Epistemic record types, modules (affect, attention, learning, relations, synthesis, reconsider...) | Yes | Pure functions over a `Repository`; no global user assumption |
| `Repository` (one SQLite file per workspace, `secure_delete`, immutable sources) | Mostly | Physical isolation per file is a good property; it is keyed by a 3-value enum |
| Export (`/api/{ws}/export`), source deletion | Yes | Already returns everything stored; deletion overwrites free pages |
| Egress guard and cost ledger | Yes | Records counts and sizes, never content: the right base for usage and cost analytics |
| `Workspace` enum (`public_demo`, `synthetic_research`, `private`) | **No** | Every route takes `{workspace}` from the URL; must become a server-side user id from the session, never from the path |
| Auth (`security/auth.py`) | **No** | One passphrase per workspace, private workspace only; no accounts, email verification or reset |
| `only_local_hosts` middleware | **No** | Rejects any non-localhost Host header by design |
| One global `RLock` serialising all requests | **No** | Fine for one person; blocks every user while one guide answer streams |
| Process-level caches keyed by workspace (`repos`, `orchs`, `structs`, `subj_cache`, `integrated`) | **Risk** | Must be keyed by user id and bounded; the main cross-account leak path to test |
| `/api/lab/*` | **No** | Unauthenticated and switches a process-wide extractor (`active`) for every workspace |
| `person.NAME` from `EC_PERSON` env | **No** | One name for the whole process; must come from the user's profile |
| Private workspace forbids external models | Conflict | Correct for Harlie's data. A hosted beta needs explicit, informed consent to send text to Anthropic |
| Cost | Measured | Ledger shows about $0.02 to $0.03 per guide or verify call on Sonnet; needs per-user daily caps |

### Options for the beta

| | A. SQLite per user on one small server | B. Postgres with row-level security (managed) | C. Stay local, invite testers to run it |
|---|---|---|---|
| Code change | Small: user id replaces enum, per-user locks, auth layer | Large: rewrite `store/sqlite.py`, `atlas.py`, `structures.py` (about 1,600 lines) | None |
| Isolation | Physical (one file per user) plus an auth check | Logical (RLS policies), easy to get subtly wrong | Total |
| Export and deletion | Copy or delete one file | Queries per table | N/A |
| Scale | Comfortable to a few hundred beta users | Thousands | One |
| Cost | About $5 to $7 a month for a VM, plus model usage | Free tier possible, then about $25 a month | $0 |
| Reversible | Yes; B later is a migration of the store layer only | Harder | Yes |

**Recommendation: A**, with a managed auth provider for accounts (email magic link), the FastAPI app behind it
reading the user id from a verified session token, one SQLite file per user, per-user locks instead of the global
one, the Lab routes disabled in the hosted build, and a per-user daily model budget enforced from the existing
ledger. It keeps the cognitive core untouched and is the smallest change that gives real isolation. Moving to B
is a store-layer migration if the beta outgrows one server.

Both A and B need your approval: they create a hosting account, a public URL and a paid model bill.

### Smallest beta worth testing

Strongest first use case: **"make sense of a decision or question you keep coming back to."** The person writes
or pastes a few entries about one open question (a career choice, a research question, a recurring conflict).
Within the first session the system separates what happened, what they believe and what it infers, draws the
thread across entries, and offers one hypothesis with its evidence and a confidence they can accept, reject or
correct. That is the differentiator (structure, provenance and correction over time) and it gives value before any
questionnaire.

| Essential for first testers | Next iterations | Long-term / experimental |
|---|---|---|
| Account, sign-in, delete account, export | Learning region (concepts, retention) | 3D brain as the primary navigation |
| Write or paste entries; extraction into typed records | Goals and tracking | Trained adapters, local models |
| One thread view across entries with sources | Import of journals and notes at scale | Calendar and external integrations |
| Guide answers that cite records | Weekly "what changed" digest | Model Lab |
| Hypotheses kept separate from facts, with accept / reject / correct | Region views beyond the thread | Multi-modal input |
| In-product feedback button; consented analytics events | Sharing a thread | |

Product metrics (no vanity counts): activation = first hypothesis reviewed in session one; week-2 and week-4
return rate; hypotheses accepted vs. rejected vs. corrected; entries per returning user; model cost per weekly
active user. Analytics events carry ids and counts, never text.

## 5. Not done, needing a decision

1. The hosting and auth choice above (A recommended), before any multi-user code.
2. Landing page for Extended Cognition with a beta waitlist: needs a decision on where sign-ups are stored (Netlify
   Forms, already used by the contact form, is the zero-cost option) and on the product's public name and domain.
3. Feedback and analytics system: designed above, built with the beta.
4. Portfolio: Harlie's review of the new copy, then merge and deploy (`main` auto-deploys on push).
