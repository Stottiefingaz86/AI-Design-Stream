# Casino search

**Source:** Chris, Dec 2026. One letter is enough to search, but search never loads the whole catalogue: it has performance guardrails so typing doesn't strain the API (the full catalogue is thousands of games).

## Guardrails (demo site, Dec 2026)
- Code: `components/lumen/casino-search-overlay.tsx` (the overlay) and `lib/lumen/casino-search.ts` (the search contract, with a stand-in for the API; swap its body for the real call).
- **Pages of 24** (Chris asked for about 25; 24 fills every row of the 2/3/4/6/8-column grid). "Showing 24 of 31" and a stroked **Load more** for the next page.
- **Wait for a pause in typing** (250 ms) before asking, and **cancel** the request no longer needed. Typing "a", deleting it and typing "b" sends one request; typing "roul" quickly sends one.
- **Cache** each query's pages for 5 minutes: going back to an earlier query is instant, with no request.
- While the next query loads, the last results stay on screen, dimmed (no flash). Skeleton tiles only on the first search. A count ("31 games") is read out to screen readers.
- Ranking: the title starts with the query, then a word in the title does, then it appears anywhere.
- Query trimmed, lower-cased, capped at 64 characters. Tile art loads lazily.
- **For the API:** `GET /casino/search?q=&offset=&limit=` returning `{ games, total }`; the server caps the limit (50), searches an index rather than scanning a table, and rate-limits per session.

## Learned rules

_Added by the design agent from feedback; the Owner keeps or undoes each one on the Studio Taste page._
- **Do:** Search answers from one letter but in pages of 24 with Load more; it waits for a pause in typing, cancels requests it no longer needs and caches recent queries, so it never loads the whole catalogue or fires on every keystroke. — Loading every match per keystroke would strain the API on a catalogue of thousands of games. _(learned 2026-12-01 from demo-site-search)_ <!-- rule:547665ba -->
- **Don’t:** Don't leave a search with no results as a blank box with one line. The no-results state says what was searched, gives a way forward (check the spelling, fewer letters, clear filters) and offers something to play instead. — The empty results card read as dead space _(learned 2026-12-09 from demo-site-casino-search)_ <!-- rule:c03173ad -->
