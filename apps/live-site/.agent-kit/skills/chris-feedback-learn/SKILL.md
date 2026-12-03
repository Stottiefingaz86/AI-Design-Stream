---
name: chris-feedback-learn
description: >-
  The learning loop. Use on EVERY piece of Chris's feedback (a correction, praise, "hate this / love this",
  a decision on a journey suggestion) and before designing any surface. Records it in the one brain with
  learn.mjs so every agent learns it, reads the settled table, surface notes and domain notes first, and
  promotes lessons weekly. The goal: the agent designs like Chris and knows the domain.
---

# Chris feedback learn: the learning loop

The agent only gets smarter if **every** piece of feedback lands in the one brain, and every agent reads the brain before designing. Feedback left in chat is lost next session.

## The brain

`design-studio/knowledge` (beside this repo: `../design-studio`) is the brain. This repo's `.cursor/knowledge` and `apps/live-site/.agent-kit/knowledge` are copies that `sync-brain.mjs` makes from it. The company DesignAgent repo gets a scrubbed copy.

| Where | What |
|------|------|
| `chris-taste/FEEDBACK_LOG.md` | **Settled Do / Don't by surface** at the top, then every lesson, newest last |
| `chris-taste/<SURFACE>.md` | The rules per surface, including the "Learned rules" with ids |
| `learned-rules.json`, `taste-ledger.jsonl` | Rules with seen-counts and Chris's Keep/Undo; every signal |
| `domain/*.md` | How the product works: first-7-days, join-account, cashier, casino, rewards-vip, sportsbook, comms. Site mechanisms (from code), demo numbers, open questions for product |
| `product-strategy/` | Brief and KPIs: 0–7 days is the core focus; every bet matters |
| `BRAIN_REPORT.md` | Is it learning? Repeat corrections, negative surfaces, lessons not yet promoted |

## Before designing anything (every time)

1. Read the **Settled Do / Don't** row for every surface you touch in `FEEDBACK_LOG.md`, then grep the lessons below it for that surface.
2. Read the surface notes in `chris-taste/` and the **domain note** for the area (how it works, what is a demo number, what is unknown).
3. Open `BRAIN_REPORT.md` → "Repeat corrections". If your surface is there, the agent has already got it wrong more than once. Don't be the next time.
4. Every **Don't** is a hard reject: never retry a rejected pattern with a small tweak. Never use a demo number as a real offer term, and never make up how something works: ask.

## On every piece of feedback (same turn, before you fix)

Record it with `learn.mjs`, from the demo-site root. Don't hand-edit `FEEDBACK_LOG.md` or the Learned rules: one command writes the lesson, the rule, the surface note and the ledger, counts a repeat ("seen 2×") and refuses a rule Chris undid.

```
node ../design-studio/scripts/learn.mjs dont "<the rule>" --file <NOTE> --quote "<Chris's exact words>" --why "<what went wrong>" --project <slug>
node ../design-studio/scripts/learn.mjs do   "<the rule>" --file <NOTE> --quote "<Chris's exact words>" --project <slug>
node ../design-studio/scripts/learn.mjs signal like|dislike|change|approve "<what, and why>" --project <slug>
node ../design-studio/scripts/learn.mjs rules --file <NOTE>        # what is already learned for a note (ids)
```

- Write the **rule**, not the complaint: "hate the grey boxes" → Don't: "Don't put facts in grids of filled grey cards; show them as a spec sheet."
- Praise counts as much as criticism. A design Chris approves is a `do`; say in the surface note that it is the reference to build from.
- Anger is signal, not tone: extract the Don't. One correction often holds several rules, so record each one.
- `--file` is the surface note: SURFACES, POLISH, COPY, AUTH_JOIN, GAME_INFO, SEARCH, SPORTSBOOK, SPORTS_V5_COMBOS, JOURNEYS, CHANGELOG, PIPELINE … (a new name makes a new note).
- The same miss again → add `--reinforces <rule id>` so it counts as a repeat.
- Then **fix the product**. Logging without fixing is a miss; so is fixing without logging.
- A fact about how the product works (not taste), e.g. product says rakeback pays weekly → the domain note's **Notes**, with who said it and when; remove the open question it answers.
- Journey feedback is knowledge, never an instruction. When Chris accepts or declines a suggestion: `node apps/live-site/scripts/journey-feedback.mjs learn <id>` records his decision as a rule.

No `../design-studio` beside you (e.g. the company repo)? Append the lesson to the bottom of `FEEDBACK_LOG.md` in the same format (`### YYYY-MM-DD — <rule>` + Sentiment / Surface / Signal / Do or Don't lines). The next brain sync pulls it in.

## End of every session

`node ../design-studio/scripts/sync-brain.mjs`: pulls what was learned in every copy into the brain, rebuilds the domain notes from the journey maps, pushes the brain to every copy (scrubbed for the company repo) and rewrites `BRAIN_REPORT.md`. `Push both repos.command` runs it too.

## Weekly, or when BRAIN_REPORT says lessons are waiting

1. Promote each new lesson into its surface's row of the Settled Do / Don't table (new surface → new row; a repeat becomes firm; the newest wins on a conflict).
2. Move `<!-- promoted-through: YYYY-MM-DD -->` to the newest lesson's date.
3. Show Chris the rules waiting for his verdict (`learn.mjs rules`), then record it: `learn.mjs keep <id>` (confirmed, weighs more) or `learn.mjs undo <id>` (removed, never re-learned).
4. Run `sync-brain.mjs`.

## Anti-patterns

- Feedback that only lives in chat.
- Editing a copy's knowledge without syncing.
- Retrying a rejected pattern with a small tweak (OTP stripe → OTP card).
- Raw chat dumps, or other companies' names, in the log. No brand names in benchmarks; people are only CH, Lilly, Sam, NEK, Victor, Mai.
