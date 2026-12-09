# Demo library and changelog (DS ids)

**Source:** Chris, Dec 2026. "Everything we change now must go into the changelog, with delta, component breakdowns and scenarios." Built our own (no Jira). Ideas used to land on the demo untracked; front end needs to know what changed, where, why, and every state to build.

## Where
- App: `/changelog` — the demo library. Versions (V1 live site · V2 · V3 · V5 ideas) → Elements (isolated components) and Changes (list or board). Item URLs: `/changelog/DS-0014` (a change), `/changelog/v1-cashier` (an element).
- Changes data: `apps/live-site/lib/changelog/entries.ts` (`CHANGES`, oldest first).
- Change components: `components/lumen/changelog/change-components.tsx` (`CHANGE_COMPONENTS`, keyed by DS id). V5 elements are derived from it.
- Scenarios: `components/lumen/changelog/change-scenarios.tsx` (bench, controls, scripted runs that check themselves; `SCENARIOS`).
- V1 elements: `components/lumen/changelog/library-v1.tsx` (Lumen gallery stories + overlays, motion and loaders from the running site; `LibraryHosts` mounts the real sheets).
- Sample data: `change-samples.ts` (demo data only — never invented).
- BRD ids (once product's BRDs flow in): a change built from a BRD takes the BRD's id as its changelog id and commit prefix, so design work traces back to the BRD; DS-#### stays for changes with no BRD. Ask for the format with the first BRD — don't invent one.
- Journey feedback: notes left on journey steps are **knowledge first — never actioned on their own**. They live in the site's private Vercel Blob store (`design-agent/journey-feedback/`; local dev without a token: `apps/live-site/.agent-kit/feedback/journeys.jsonl`). Lifecycle: **new → suggested → accepted / declined → done**. At the start of a session run `node apps/live-site/scripts/journey-feedback.mjs list`. For each **new** Issue/Idea: research it (read the journey, the code, the live demo) and write a suggestion with `suggest <id> "…"` — change nothing on the site. Chris accepts or declines on `/journeys/inbox` (badge in the Journeys header and Intercom). Build **only accepted** notes, each as its own DS change, then `done <id> DS-####`. **Good** notes are taste: `keep <id> "<the rule>"` learns them into the brain in one step. Declined notes stay as knowledge. **Every decision is learned**: once Chris accepts, declines or keeps a note, run `node apps/live-site/scripts/journey-feedback.mjs learn <id> "<the rule, said generally>"` so the brain gets the rule (JOURNEYS.md, FEEDBACK_LOG, learned rules); `list` keeps showing a decision until it is learned.
- Journey comms (marketing layer): `lib/journeys/comms.ts` — per journey step, what reaches the player today (`today: true`, read from the code) and suggested email/SMS/push/on-site/Intercom with timing and draft copy. Keep it honest: only mark `today` what the demo actually does; suggestions are drafts.
- Journeys (their own platform, not the changelog — never add journey content to the changelog): data `lib/journeys/journeys.ts` (`JOURNEYS`), app `components/lumen/journeys/journeys-app.tsx` → `/journeys` (lifecycle map) and `/journeys/sign-up` (step by step). Intercom Home links to `/changelog` and `/journeys`.

## Rules for every change (no exceptions)
1. **DS id + entry:** next `DS-####`, appended at the end of `entries.ts`. Never reuse or renumber. A follow-up fix to the same feature updates that entry (add to `delta`, `states`, `commits`) instead of a new id, unless it's a new feature.
2. **Fill every field:** title, date, version (`v5`, or `all` for the live site / every version), area, status, one-line summary, why (the problem or Chris's feedback, in his words where useful), delta (before → after), user cases ("As a … I want … so that …"), states and edge cases, demo links (V5 links carry `?v=5`), files, commits, related ids.
3. **Component breakdown:** every component the change adds or changes goes in `CHANGE_COMPONENTS[id]` — name, New or Changed, file, what changed, and its **states** as variants (empty / filled / error, default / pressed, 1 / few / many, phone width…). Real component + demo sample data. Export a private component if needed (optional export only). Behaviour-only changes still get the live demo frame.
4. **Scenarios:** anything that loads, talks to an API, animates or grows gets a scenario set in `change-scenarios.tsx`: API OK / slow / fails / offline, adding more (and removing), replaying animations, phone width. Each scenario has an expected result and checks it in code. Behaviour we're specifying for engineering (no real API on the demo) is marked `spec`. If a component needs a new state to make a scenario possible, add it behind an optional prop the demo doesn't pass (e.g. `sandbox`, `pendingResetKey`).
5. **Run them:** open the element in `/changelog`, Scenarios → Run all. Everything must pass before reporting. A failure is either a bug to fix or a scenario to correct — never ignore it.
6. **V1 elements:** a change to the live site (V1) adds or updates its element in `library-v1.tsx` (group: Overlays & modals, Motion & celebrations, Loaders, Shell navigation, Docks, …).
7. **Journeys:** if the change alters a flow (sign up, deposit, rewards, low balance, betting…), update its map in `lib/journeys/journeys.ts` in the same change — steps, fields and rules, what the site does, watch-outs, elements. New flow → new journey. Read it from the code; never guess.
8. **Commit messages start with the ids:** `DS-0027 · Short title`. After committing, add the short hash to the entry's `commits`.
9. **Status:** `exploring` while iterating → `review` once it's on the shared Vercel link → `signed-off` only when Chris says so → `with-engineering` once handed over → `parked` if dropped.
10. **Report with the id and link:** `DS-#### · /changelog/DS-####`, plus the element links for its components.
11. Plain language (engineers and PMs read it), no real people's names, no brand name in the DesignAgent copy (the clean script handles it).

## Learned rules

_Added by the design agent from feedback; the Owner keeps or undoes each one on the Studio Taste page._
- **Do:** Every change gets a changelog entry with an id, the delta, the changed components isolated in their key states, and scenarios that run. Words alone are not a delta. _(learned 2026-12-03 from journeys-and-changelog)_ <!-- rule:a60503e7 -->
- **Do:** Organise the changelog to scale: versions on top (V1 = the live site broken into elements, V5 = future ideas), then sections, grouping, filters and a board. The demo runs inside the entry, never in a new tab. _(learned 2026-12-03 from journeys-and-changelog)_ <!-- rule:741f3fab -->
- **Don’t:** Don't put journeys inside the changelog. Journeys are their own platform. _(learned 2026-12-03 from journeys-and-changelog)_ <!-- rule:38afd861 -->
- **Do:** Every view has its own URL (version, section, item, journey, step) and a Copy link, so anything can be shared. _(learned 2026-12-03 from journeys-and-changelog)_ <!-- rule:5a35384b -->
- **Do:** Once BRDs flow, a change takes the BRD's id as its changelog id; DS ids only for changes without a BRD. _(learned 2026-12-03 from journeys-and-changelog)_ <!-- rule:b7ab897b -->
- **Do:** Each changed component gets a Scenarios tab: controls for API OK/slow/fails/offline, add/remove items, replay and phone width, plus scripted runs that check themselves (Passed/Failed). _(learned 2026-12-03 from journeys-and-changelog)_ <!-- rule:b6c06965 -->
- **Do:** User stories get their own page in the demo library, built like the changelog: a list of stories for every section of the site (sports, casino, my account … every page), filterable by section, each with its own URL. _(learned 2026-12-09 from demo-site-user-stories)_ <!-- rule:8afb7bd6 -->
