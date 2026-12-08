# Browser tests

Procedures are in the [testing guide](../docs/TESTING.md). Run everything on LOCAL, with
the server using Neon branch `dev`.

| Group | Files | Requirements and effects |
|---|---|---|
| Training stats | `stats.spec.ts` | Pure function tests with made-up dates. No server, browser, or database. Always safe |
| Journal store | `journal-store.spec.ts` | Pure function tests with made-up notes: versions, the collection tag, merging, and draft parsing. No server, browser, or database. Always safe |
| AI core | `ai-core.spec.ts` | Pure function tests with a fake provider and an in-memory store. No server, browser, database, or model call. Always safe |
| Tag index | `tag-index.spec.ts` | Pure function tests with made-up notes: the tag index, note search, and tag suggestions. No server, browser, or database. Always safe |
| Ramble and tag names | `ramble.spec.ts` | Pure function tests with made-up notes: ramble formatting and splitting, the `summariseRamble` validator, and tag name folding. No server, browser, database, or model call. Always safe |
| Review | `review.spec.ts` | Pure function tests with made-up notes: goal lines, brief validation and citations, the `dailyBrief` input and validator, and recent tags. No server, browser, database, or model call. Always safe |
| Glossary | `glossary.spec.ts` | Pure function tests with made-up sentences. No server, browser, or database. Always safe |
| Layout | `layout.spec.ts` | Needs a running server, `BJJ_PASSWORD`, and Chrome. Mocks `/api/entries` and `/api/ai/*`, so it doesn't read or write journal data or call a model. Sets test notes in browser localStorage only. Checks the navigation on all five screens |
| Access control | `storage.spec.ts`, first test | Needs a running server, `BJJ_PASSWORD`, and Chrome. Requests are rejected before any write, so no data changes |
| **Storage (writes data)** | `storage.spec.ts`, second test | **Creates, edits, imports, and deletes rows in the server's database.** Cleans up after itself. Run only after the [target check](../docs/TESTING.md#browser-tests) |

`npm run test:e2e` runs every group, including the one that writes data.
