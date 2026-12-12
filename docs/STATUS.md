# Status

Each entry gives the date, environment, what ran, and the result.

## Verified

- 2026-12-08, LOCAL, no database, on `claude/review-tab` (stacked on
  `claude/tags-and-ramble`): `npm run typecheck`, `npm run lint`, `npm run build`,
  `git diff --check`, and the seven pure specs in `docs/TESTING.md` passed. In the `/dev`
  preview at 390 and 1280px on made-up briefs: check-in showed "Making your review…", then
  the brief and today's goals; answers saved to today's note; a tag opened its own brief;
  a citation opened that day's note; no console errors or sideways scrolling.
  Not verified: the `dailyBrief` prompt against a model and the new queries against a
  database.
- 2026-12-08, LOCAL, no database, on `claude/tags-and-ramble`: `npm run typecheck`,
  `npm run lint`, `npm run build`, `git diff --check`, and the six pure specs in
  `docs/TESTING.md` passed. The build listed `/api/ai/ramble` and not `/dev`. In the `/dev`
  preview at 390px wide on made-up data: "Summarise ramble" showed a preview and "Use this"
  put the organised note above the dictated words; on a tag's page, merge asked to confirm,
  and delete removed the tag and returned to the Tags screen, with no console errors.
  Not verified: the real `summariseRamble` and `tagNote` prompts against a model, and the
  new store queries against a database.
- 2026-11-08, PRODUCTION: `prod` at `639a36b` deployed. The commit's Vercel status on
  GitHub reads "Deployment has completed".
- 2026-11-11, LOCAL, no database, on the agent-kit 1.3.0 adoption branch (`dev` at
  `0282484` plus the kit files): `npm run typecheck`, `npm run lint`, `npm run build`,
  `git diff --check`, `node .agent/repository-scan.mjs`, and
  `npx playwright test tests/stats.spec.ts` passed. `/dev` was not in the build's route
  list. The kit's `check` passed against kit 1.3.0, and `.agent/freshness.mjs` ran.

- 2026-11-11, LOCAL, no database, on `feature/ai-notes` (stacked on the agent-kit 1.3.0
  adoption branch): `npm run typecheck`, `npm run lint`, `npm run build`,
  `git diff --check`, and
  `npx playwright test tests/stats.spec.ts tests/ai-core.spec.ts tests/glossary.spec.ts`
  (32 tests) passed. The build listed the six `/api/ai/*` routes and not `/dev`. In the
  `/dev` preview at 390px wide, the tag editor, the spelling suggestions with Accept, the
  tag cleanup list, and the usage table rendered and worked on made-up data.
- 2026-11-11, LOCAL, read-only query on Neon branch `dev`: `bjj_migrations` lists only
  `001_entries.sql` and `002_attire.sql`. `003_ai.sql` was therefore rewritten in place
  for several tags per note before its first apply.
- 2026-11-11, LOCAL, no database, on `feature/ai-notes` after the multi-tag and Tags
  screen work: `npm run typecheck`, `npm run lint`, `npm run build`, `git diff --check`,
  `node .agent/repository-scan.mjs`, and
  `npx playwright test tests/stats.spec.ts tests/ai-core.spec.ts tests/glossary.spec.ts tests/tag-index.spec.ts`
  (40 tests) passed. The build listed `/tags` and no `/dev` route. Without a session,
  `/tags` redirected and `GET /api/ai/tags` and `PUT /api/ai/tag` answered 401.
- 2026-11-11, LOCAL, `/dev` and `/dev/tags` previews on made-up data, in Chrome at 320,
  390 and 1280px wide: opening a tag from the list and from a chip, Back, note text
  search, the empty search state, adding tags up to the limit of five, removing one,
  one-tap suggestions, tagging a note twice on the Untagged tab, the auto-tag button,
  "Open in journal", and the Journal / Tags navigation all worked, with no horizontal
  overflow and no page errors.
- 2026-11-12, LOCAL, Neon branch `dev`, on `feature/ai-notes`: `003_ai.sql` applied with
  `npm run db:migrate`; `bjj_migrations` lists three files and the five new tables exist.
  A count and aggregate hash of `bjj_entries` were identical before and after everything
  below, so no test changed a note.
- 2026-11-12, LOCAL, Neon branch `dev`, server from `npm run build` and `npm start` on
  port 3002, no `ANTHROPIC_API_KEY`: 50 checks through the `/api/ai/*` routes passed.
  They cover 401 when signed out, 403 on a cross-origin write, input validation, tagging
  by hand, the limit of five, the hand-edit lock, text-match tagging with no model call
  (including a misspelled term matching its tag), the merge cases, and an empty usage
  view. In Chrome the journal and `/tags` worked, hand tagging was offered, and the
  grammar button and model tools were absent or marked as needing a key.
- 2026-11-12, LOCAL, Neon branch `dev`, same server with a key and model
  `claude-haiku-5-5`: in headless Chrome at 1280 and 390px wide, the first load tagged
  five notes, tags showed on the entry and in Recent entries, a tag was added and
  removed by hand, spelling and grammar suggestions were accepted and rejected and
  Cancel left the saved note unchanged, saving a new note tagged it once, clearing it
  removed the entry and its tag rows, and on `/tags` the tag list, one tag's notes,
  "Open in journal", note search, the auto-tag bar over every note, one accepted merge
  and the usage table (equal to `bjj_ai_runs`) all worked with no horizontal overflow.
  A repeat tag or grammar call on unchanged text made no model call. Tagging every note
  once cost about 700 input and 65 output tokens per model call.
  `TEST_BASE_URL=http://localhost:3002 npx playwright test tests/layout.spec.ts` passed.
- 2026-11-12, real-note testing found and fixed four defects, each with a regression test
  on made-up text: the glossary suggested "ankle pick" for the correct "ankle lock"; the
  `tagNote` output cap of 80 tokens cut replies short, so some notes answered 503; the
  `tagNote` prompt attached existing tags that did not fit and chose wrong buckets; and
  `extractJson` failed when a reply had text or brackets after the JSON. The `cleanNote`
  and `tagCleanup` caps were raised for the same reason. After the fixes
  `npm run typecheck`, `npm run lint`, `npm run build`, `git diff --check`,
  `node .agent/repository-scan.mjs` and
  `npx playwright test tests/stats.spec.ts tests/ai-core.spec.ts tests/glossary.spec.ts tests/tag-index.spec.ts`
  (48 tests) passed.
- 2026-11-12, LOCAL, no database, on `feature/designated-screens` (based on
  `feature/ai-notes` at `82e16c8`): the Journal / Tags switch, the
  Tags / Untagged switch and "Expand month" were replaced by four screens with one
  navigation. `npm run typecheck`, `npm run lint`, `npm run build`, `git diff --check`
  and the four pure specs (48 tests) passed. The build listed `/`, `/calendar`, `/tags`,
  `/tags/[tag]` and `/untagged`, and no `/dev` route. Against `npm start` with a
  throwaway password and no database settings, `tests/layout.spec.ts` passed (2 tests),
  and a signed-out request to each of the five screens redirected to `/login`. On the
  `/dev` previews at 320, 390, 768 and 1280px: no sideways scroll, the selected day kept
  across screens, a tag opened from its row and Back returned, a calendar day opened the
  journal, and leaving an unsaved draft asked first.

- 2026-11-12, LOCAL, no database, on `feature/ai-data-flow` (stacked on
  `feature/ai-notes`): `npm run typecheck`, `npm run lint`, `npm run build`,
  `git diff --check`, `node .agent/repository-scan.mjs`, and
  `npx playwright test tests/stats.spec.ts tests/ai-core.spec.ts tests/glossary.spec.ts tests/tag-index.spec.ts`
  (50 tests) passed. `/dev` and `/dev/tags` rendered at 390px wide with no error other
  than the known `/favicon.ico` 404.

- 2026-11-12, LOCAL, no database, on `feature/screens-data-flow`: the screens branch with
  the commits of `feature/ai-data-flow` and `feature/data-flow` applied on top. Their
  changes to `Journal.tsx` moved into `lib/useJournal.tsx`: `JournalProvider` now reads
  `lib/journalStore.ts` instead of fetching entries itself, saves send `baseVersion`, and
  the preview's two "another device" controls moved into `dev/PreviewProvider.tsx`.
  `npm run typecheck`, `npm run lint`, `npm run build`, `git diff --check` and the five
  pure specs (60 tests) passed. `tests/layout.spec.ts` passed (2 tests) against
  `npm start` with a throwaway password and no database settings. On the `/dev` preview:
  a draft survived a reload and Cancel removed it, a refused save kept the draft and
  "Use the other version" took the other copy, a background change left an open draft
  alone, leaving through the navigation removed the draft after the prompt, and the
  browser's Back button kept it. No sideways scroll at 320, 390, 768 and 1280px.
- 2026-11-12, LOCAL, no database, on `fix/tag-passing-mentions` (based on `dev` at
  `03cc24a`): a note about one technique that compared it to another in passing was
  tagged with the other. Tag matching now accepts plural and verb endings and ignores a
  mention after a comparison cue, and `POST /api/ai/tag` asks the model when a glossary
  technique with no tag outweighs the matched tags. `npm run typecheck`, `npm run lint`,
  `npm run build`, `git diff --check` and the five pure specs (65 tests) passed.
- 2026-11-12, LOCAL, Neon branch `dev`, server from that build with a key and model:
  the three notes tagged by text match and never edited by hand were cleared (3 state
  rows, 5 tag rows) and sent to `POST /api/ai/tag` again. The note behind the fix got
  the right tags from text alone with no model call; the other two made one model call
  each and saved text matches together with model tags.
- 2026-12-12, LOCAL, no database, on `fix/model-outage-tags` (based on `dev` at
  `96aa1de`), issue #14: when `POST /api/ai/tag` needed the model and the key was
  missing or the call failed, it answered 503 and dropped the code matches. It now saves
  them with `RETRY_HASH`, so the note stays pending and is asked about again; with no code
  match it still answers 503. Regression test on made-up text in `tests/ai-core.spec.ts`.
  `npm run typecheck`, `npm run lint`, `npm run build` (from a copy with no `.env.local`;
  no `/dev` route listed), `git diff --check` and the seven pure specs (78 tests) passed.

## Unverified

- On `fix/model-outage-tags`, the route change has not run against a database or a
  server: that `saveJobTags` stores the empty hash, that the note then shows as pending,
  and that a later request with the model up replaces the code-only tags. A note saved
  this way leaves the Untagged list (it has tags) but stays in the pending set, so the
  page-load catch-up retries it; during a long outage it counts each such retry as a
  success, because the route answers 200 (inferred from `lib/useJournal.tsx`).

- On `feature/screens-data-flow`, nothing has run against a database: the SQL in
  `app/api/entries/route.ts` and `lib/ai/store.ts`, versioned saves, the 409 answer, the
  304 recheck, and `tests/storage.spec.ts`. The checks above used made-up or mocked data.
- The four screens have not been seen signed in with real data: the checks above used
  made-up data or mocked routes. The bottom tab bar's safe-area padding was not checked on
  a phone. `docs/images/journal.png` shows the earlier layout.
- `/tags?tag=...` and `/tags?view=untagged` no longer select anything; both open the
  Tags screen. No redirect was added, because neither address was released.
- Tag chips in the tag editor are under 24px tall, below the usual touch-target size.
  They predate the screens.
- On `feature/ai-data-flow`, the rewritten SQL in `lib/ai/store.ts` (`getTagState`,
  `loadTagContext`, the array inserts in `saveJobTags` and `saveUserTags`) has not run
  against a database. Load `/tags`, add and remove a tag, and auto-tag a note on LOCAL.
- Notes tagged before the `fix/tag-passing-mentions` fix are not re-checked, because
  their text is unchanged. On LOCAL the three text-matched notes were cleared by hand
  and re-tagged; nothing does this elsewhere.
- Tag quality on real notes is only partly good. With the version 3 prompt every note got
  plausible tags, but two things were seen and not fixed: the
  model sometimes returns no tags for a note it tagged on another run, and an empty
  result is saved; and tag names multiply ("collar choke", "gi choke", "lapel choke").
- Tag cleanup suggestions were poor on the one real list tried: two of three proposed
  merges joined different techniques. Nothing merges without Accept.
- The grammar check found most apostrophe and word errors but missed some plain typos.
- Leaving the journal while the first-load catch-up is running, then loading it again,
  can send the same note to the model twice. Seen once; a save tags exactly once.
- `/favicon.ico` answers 404. It predates the tag work.
- Sign-in fails at `http://127.0.0.1:<port>` with 403; use `http://localhost:<port>`.
- `tests/ai-sample.spec.ts` was not run; the cost was measured on the real notes instead.
- Nothing here has run on PRODUCTION. `003_ai.sql` is applied on Neon `dev` only, and
  PRODUCTION has no `ANTHROPIC_API_KEY`.
- `feature/ai-notes` is stacked on `feature/agent-kit-1.3.0`, which is not in `dev` yet.
  It needs a rebase on `origin/dev` once the adoption lands.
- The `delegate` module ran on this branch: seven briefs on 2026-11-11 and four on
  2026-11-12, each merged after its done-check passed on the task branch. One brief was
  sent back once because two of its steps contradicted each other.

- The `ci`, `kit-check`, `agent-brief`, and `agent-tripwire` workflows have not run on
  GitHub yet. They first run on the pull request that adds them.
- `kit-check` clones the kit at tag `v1.3.0`. On 2026-11-11 the newest kit tag was
  `v1.2.0`, so `kit-check` can't finish until `v1.3.0` is tagged.
- Browser tests (`tests/layout.spec.ts`, `tests/storage.spec.ts`) were not run for the
  adoption: they need a development database, and the change touches no app code.
- `dev` at `0282484` (the `/dev` preview page) is not released. `prod` is one pull request
  behind it.

## Blocked

Nothing recorded.

## Next

Tag kit `v1.3.0`, open the adoption pull request into `dev`, and confirm all four
workflows report on it.

For tags and the AI features: decide whether a text match should still skip the model
when a key is set, then land `feature/ai-notes` after the adoption branch. Releasing it
needs `003_ai.sql` applied on PRODUCTION and a production `ANTHROPIC_API_KEY`; ask for
the runbook first.
