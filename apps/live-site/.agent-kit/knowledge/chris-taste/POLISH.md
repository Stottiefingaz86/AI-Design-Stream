# Polish — celebration, sound, glass, motion

**Source:** Chris, Nov 2026 — "we like confetti on claiming and celebration with sound, how sub navs are displayed with slight glass, everything is refined and polished." Recipes below are read from the live site (`apps/live-site`), not invented. Reuse them; never start a new celebration, sound or glass language.

The bar: every interaction feels finished. Rewards feel like a moment. Chrome stays quiet. Nothing is decorative for its own sake.

## 1. Claim = a moment (confetti + sound + toast + balance roll)

Any time the player **gets something** (cash claim, rakeback, mission, free spins, spin win, level-up), it celebrates. Route it through the shell — never a one-off.

- **Entry point:** `useShell()` → `claimVipReward(id, button)` / `claimMissionReward(amount, button)` → `runCashClaimCelebration` in `components/site/shell-context.tsx`. Pass the **clicked button** so confetti bursts from it.
- **The beat (keep these timings):**
  1. Button goes to claiming state — `CLAIM_PRELOAD_MS = 1400`
  2. `celebrateVipClaim(button)` (`lib/lumen/vip-celebrate.ts`) → **redeem sound** (`/sound/redeem.mp3`, vol 0.85) + **confetti from the button**
  3. Toast after `CLAIM_TOAST_AFTER_CELEBRATE_MS = 1100` → `VipClaimToast` (`components/lumen/vip-claim-toast.tsx`, own host with a draining timer bar `vip-claim-toast-timer`) — not a second Sonner toast
  4. Balance rolls up with **NumberFlow** in the header (`shell-ubc.tsx`) at `BALANCE_ROLL_MS = 3000`
  5. VIP crown does `vip-crown-wobble` (0.55s × 2) when there's something claimable
- **Confetti recipe (`fireVipConfetti`):** main burst 64 particles, velocity 36, spread 68, gravity 0.95, squares + circles, colours `--primary` + white + warm golds (`#fef3c7 #fde68a #fbbf24`) + soft red; then 100ms later two side bursts (28 each, angles 60° / 120°, ±0.12 from origin). `disableForReducedMotion: true`. Origin clamped inside the viewport (x 0.08–0.92, y 0.12–0.85).
- **Big wins (jackpot / wheel):** layered `fireConfetti` bursts (`lib/confetti.ts`, canvas above drawers) + the jackpot sound set. Reserve for genuinely big moments — a normal claim never gets jackpot treatment.
- **Scale it to the moment:** small/expected (favourite saved, settings saved) = Sonner toast only, no confetti, no sound. Real reward = full beat. Big win = jackpot layer.
- Success screens use the join success glyph (filled `bg-primary` disc, white check, spring in) — see `CONFIRMATION_STATES.md`.

## 2. Sound — short, soft, earned

- Files live in `public/sound/`; play them through `playSound(name, { volume })` in `lib/sounds.ts` (cached, rewinds, swallows autoplay blocks). Names: `redeem`, `button-click`, `spin`, `spin-now`, `highlight`, `highlight-2`, `jackpot-*`, `final-selection-win`.
- Sound only on **rewards, wins and reveal moments** (claim, spin, jackpot, inbox pop). Never on navigation, hovers, tabs or ordinary buttons.
- Volumes sit under 1: claim 0.85, wins ~0.9, transitions ~0.5, roll-up numbers 0.5 with a 420ms fade after ~1s. Long clips are trimmed + faded, never cut.
- Soft UI cues (e.g. messenger pop) are generated with Web Audio (two quiet sine tones) rather than new assets.
- Sound must never block or break the UI — always fire-and-forget inside try/catch.

## 3. Glass — slight, on chrome only

- **Sub-nav bar:** `[data-name='sub-menu'][data-glass='true']` → `background: color-mix(in srgb, var(--container) 72%, transparent)` + `backdrop-filter: blur(24px) saturate(1.2)` (dark: `--header-inverted` at 72%). Content must visibly blur through as it scrolls under. Don't strip `glass`, don't make it opaque.
- **Pill track + thumb:** track `h-12 rounded-full bg-[var(--surface-muted-5)] p-0.5`; active thumb slides with `transition-[left,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]`. Inactive pills `text-muted-foreground`, hover `bg-[var(--surface-muted-3)]`.
- **Desktop edge chevrons:** glass chips `border-border/60 bg-background/55 backdrop-blur-md`, only when the track is clipped and only on `(hover: hover) and (pointer: fine)`. Never on mobile.
- **Auth modal:** frost glass, page reads through — `color-mix(var(--background) 38%)` + `blur(28px) saturate(1.25)`.
- Glass is for **floating chrome** (sub-nav, sticky chrome, modals, edge arrows). Content cards stay solid (`bg-card` recipe). No glass panels in page content.

## 4. Motion — one family

- **Ease:** `cubic-bezier(0.22, 1, 0.36, 1)` (ease-out-quint) is the house curve — CSS and framer (`ease: [0.22, 1, 0.36, 1]`). Standard UI fallback `[0.4, 0, 0.2, 1]`.
- **Durations:** micro 180–250ms, standard 300–350ms, reveals ≤ 500ms. Anything longer is a deliberate moment (jackpot, roll-up).
- **Springs (framer-motion):** panels/sheets `stiffness 260, damping 28, mass 0.85`; snappy pops `stiffness 420, damping 28`; success glyph a bouncier `stiffness 400, damping 16`.
- **Press/hover:** buttons `active:scale-[0.97]` (small icons `active:scale-95`); tiles lift `whileHover={{ scale: 1.02, y: -4 }}`. Colour hovers `transition-colors duration-200`.
- **Numbers that change animate:** balance, progress %, jackpots, counts → `@number-flow/react`. Never snap a money value.
- **Loading:** skeleton/shimmer shaped like the destination (`tile-shimmer`, `lm-shimmer`), `TileSpinner` on the tapped tile before soft-nav. No blank flashes, no generic spinners in the middle of a page.
- **Reduced motion:** every new animation respects it (`useReducedMotion` / `@media (prefers-reduced-motion: reduce)`; confetti `disableForReducedMotion`). Sound is not motion — keep it.

## 5. Refined = restraint

- Shapes: `rounded-full` pills/avatars/chips, `rounded-lg` buttons and sheet close, `rounded-[10px]` content cards.
- Tokens only (`--primary`, `--surface-muted-*`, `--border`, `*-inverted` in the header). The few raw hex values in the site (e.g. sub-nav thumb `#ee3536`) are legacy — new work uses `var(--primary)`.
- When choosing between "more" and "less", choose less. Celebration lives in the moment of reward, not in permanent decoration.

## Never

- A claim with no celebration, or a celebration built from scratch (own confetti call, own toast, new sound file) instead of the shell beat.
- Confetti or sound on ordinary actions (save, copy, navigate, filter).
- Opaque sub-navs, heavy blur (> 32px), glass on content cards, glass chevrons on mobile.
- Linear easing, bouncy springs on chrome, animations over ~500ms outside a reward moment, snapping balances.
- **Don't (Chris, Nov 2026): text that jumps size after a token change.** Banner copy and game-tile tags went oversized and overlapping when `text-size-*` was dropped by `cn()`. After any typography/token change, screenshot the homepage banners and casino tiles (desktop + mobile) before calling it done.

## Learned rules

_Added by the design agent from feedback; the Owner keeps or undoes each one on the Studio Taste page._
- **Do:** Keep new UI simple, polished and compact: when a composition feels busy, remove elements before adding any. — Ideas mocks were judged not simple, polished and compact. _(learned 2026-11-07 from recommendations-2026-11-06)_ <!-- rule:3681d5b3 -->
- **Don’t:** Don’t give a status/tracker card a full-width, tall row on desktop. Use a compact card (e.g. a slim inline stepper) sized to its content. — Payout tracker took too much real estate on desktop. _(learned 2026-11-07 from recommendations-2026-11-06)_ <!-- rule:5b1d3c95 -->
- **Don’t:** Don’t crowd mobile cards with several text buttons. One primary action at most; secondary actions like Notify me or Copy become icon buttons. — Payout tracker on mobile looked crowded and messy. _(learned 2026-11-07 from recommendations-2026-11-06)_ <!-- rule:2b6feb20 -->
- **Do:** For layouts peers already do well (tournaments, leaderboards, lobbies), study the best peer compositions in Mobbin and the research folder first, and aim for one clear focal item with a calm hierarchy. — Tournaments composition looked messy; competitors do it better. _(learned 2026-11-07 from recommendations-2026-11-06)_ <!-- rule:5fe898c8 -->
- **Don’t:** Never red icons, red glows or black glyphs. Icons are foreground or muted; red is for CTAs, the live clock and picked chips only. — Repeated in V5 rounds 3 and 4. _(learned 2026-12-01 from demo-site-v5-combos)_ <!-- rule:a202cbef -->
- **Do:** Hover lights the surface up subtly (bg-accent); borders and strokes never change on hover, and light-mode hover is a whisper. — Stroke changes on hover looked cheap. _(learned 2026-12-01 from demo-site-game-info-page · seen 2×)_ <!-- rule:aae38fc0 -->
- **Don’t:** No native selects, scrollbars or hard-clipped carousels. Use styled dropdowns; scroll areas fade at the edge that has more; desktop gets glass chevrons and phones just swipe. — Repeated across V5 rounds 4 and 5. _(learned 2026-12-01 from demo-site-v5-combos)_ <!-- rule:1593c7a2 -->
- **Don’t:** Don't fill secondary buttons grey. A secondary action (Demo Play, a frame's play button) is a stroke only: transparent with a thin border. — The grey fill read as heavy next to the primary. _(learned 2026-12-01 from demo-site-game-info-page)_ <!-- rule:f086b78c -->
- **Don’t:** Don't put facts or checklists in grids of filled grey cards. Show facts as a spec sheet (hairline rule, small muted label, large value) and yes/no features as stroked pills. — Filled card grids look like AI slop. _(learned 2026-12-01 from demo-site-game-info-page)_ <!-- rule:99246a14 -->
- **Don’t:** Don't let page sections run into each other: give each section clear space (about 64–80px on desktop) and a heading, so it reads as its own block. — Overview, steps and details read as one run of text. _(learned 2026-12-01 from demo-site-game-info-page)_ <!-- rule:8901a667 -->
