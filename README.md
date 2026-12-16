# Pre-launch Check

**Audit AI-built code before you ship it.** Drop a project folder into the page; the browser scans it locally and lists what will bite in the first week of real users: leaked keys, string-built SQL, tax that never made it into the total, stock read-then-written, charges that run twice on a retry, requests with no timeout, request bodies sitting in logs in plain text.

Live: <https://rapperism.github.io/ai-code-prelaunch-check/>

## How it works

- **Nothing is uploaded.** No backend, no account, no analytics. Files are read with the File API, scanned in JS, and dropped when the tab closes.
- **Big single-file builds are scanned, not skipped.** A file over 2 MB is read up to its first 2 MB and the result says so (a 1.6 MB self-contained HTML page is a normal AI build, not an edge case). A whole scan stops reading after 24 MB or 600 files.
- **Heuristics, not an audit.** Each finding points at a `file:line` with the line itself, a one-line reason and a concrete fix. A green score is not a safety claim.
- **Bilingual.** English by default, Korean toggle (bottom-right of the header).
- **Report out.** Copy a summary, or download a self-contained HTML report.
- **Try it without a project**: "Run it on a demo app" scans two fixture files with real mistakes planted in them.
- **Nothing to opt out of, and nothing to wonder about.** The first screen says in one line that the code is read in the tab and never sent anywhere, and offers "open in a new tab" for visitors arriving through a post, chat app or hackathon card — those preview frames often block the folder picker. When the page detects it is running inside a frame, it shows that link as a banner before the drop zone.
- **The free scan stays the free scan.** Results end with the score, the findings and the export buttons. The paid written report is a folded "Optional" row underneath, opened only on purpose.
- **Tests**: `node test/scan.test.js` (engine, rule coverage, and English/Korean dictionary parity) and `test/run.html` in a browser.

## Rule set (v3)

| Area | Rules |
| --- | --- |
| Secrets | hard-coded API key, private key block, password/token literal, `.env` committed |
| Data & SQL | SQL built by concatenation or f-string, md5/sha1 password hashing, list query with no `LIMIT`, query inside a loop |
| Money | tax computed but not added to the total, floating-point money, stock/balance read-then-written, payment call with no idempotency key |
| Failures | empty `catch` / `except: pass`, `fetch` with no timeout, `axios` with no timeout, retry loop with no ceiling |
| Logs & exports | request body or token logged in plain text, whole request object logged, CSV/XLSX export with no formula-injection guard |
| General | `eval` / `new Function` / `dangerouslySetInnerHTML`, CORS `*`, debug mode on, placeholder names, TODO/FIXME left |

The money, log and export rules come from real review notes on AI-generated code: plain-text request logging, a tax field that was filled in but left out of the amount charged, `.xlsx` cells that run as formulas, `0` overwriting a value, stock read-modify-write, and missing timeouts/indexes.

## Files

- `index.html`, `audit.css`, `app.js` — the page (i18n + rendering)
- `engine.js` — scanning engine (shared with the test page)
- `rules.js` — rule definitions and their explanations (EN/KO)
- `demo.js` — demo fixtures
- `test/run.html` — opens the engine tests in a browser (`PASS` in the title bar)
- `checklist.html` — the original 10-point manual checklist (Korean), kept as-is

## Starting point (Merry Shipmas 2026)

This project started as a static Korean self-check page: ten items a builder ticks by hand, with a shareable result (commit `8577dcd`, deployed 2026-12-12). Everything above — the scanner, the rule set, the bilingual UI, the report export, the tests — was built during the hackathon (2026-12-13 → 2026-12-20), starting from that page.

## License

MIT for the code. The rule text and explanations are ours.

## Before / After fix preview

Every finding under **Fix these first** opens a Before / After pair: the flagged line, and the line a reviewer would write instead (parameterized SQL in the same statement shape, env lookup for a pasted key, an explicit timeout, a logged error, bcrypt instead of md5). Rules where the fix needs judgement show the written guidance only.
