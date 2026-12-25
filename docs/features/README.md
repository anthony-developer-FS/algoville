# Feature checklist and release reports

This folder is the record of everything Algoville has shipped, is building and plans to build.

| File | What it is | Edit it? |
|---|---|---|
| [`features.json`](features.json) | The single source of truth: every feature, its description, status history, parts and flow diagrams, plus every release. | **Yes.** This is the only file you edit. |
| [`CHECKLIST.md`](CHECKLIST.md) | The checklist for reading on GitHub. | No, generated. |
| [`checklist.html`](checklist.html) | The same checklist as a styled page with a town route map and status filters. | No, generated. |
| [`../releases/release-<version>.html`](../releases/) | One stakeholder report per release. Opens in any browser, prints cleanly to PDF. | No, generated. |

After any change to `features.json`, run:

```bash
npm run features            # validate, then rebuild the checklist and every release report
npm run features -- --check # validate only
```

The script (`scripts/features.mjs`) has no dependencies and runs locally. It never needs GitHub Actions, so it costs no GitHub compute.

## The rule for new features

**Every new feature, anywhere in the app, starts with a grill-me session with John** (the `grilling` skill) before it is designed or added here. The goal is a clear shared understanding of what the feature is for, what success looks like and what would make it a failure. Only after that session is the feature added to `features.json`, usually as `planned` (or `idea` if John wants to park it). Then it goes through design approval (mockups) before any UI code, as the full-town design (§10) requires.

Features in the approved sprint 1 scope were agreed before this rule and are not re-grilled.

## Statuses

| Status | Means | Ticked in the checklist |
|---|---|---|
| `shipped` | Released to players: merged from `develop` into `main`. | Yes |
| `built` | Done and merged into `develop`, waiting for the next release. | Yes |
| `in-progress` | Being built right now (a branch or PR is open). | No |
| `designed` | Design or mockups approved by John. Ready to build. | No |
| `planned` | In an approved design, not started. | No |
| `idea` | Mentioned, not committed to. Needs a grill-me session before it moves on. | No |
| `on-hold` | Paused on purpose. Say why in the note. | No |
| `removed` | Dropped or taken out of the app. Never delete the entry: it is the record. | No |

The usual path is `idea → planned → designed → in-progress → built → shipped`.

## How to add a feature

1. Run the grill-me session with John (see the rule above).
2. Add an entry to `features` in `features.json`, next to the others in its area:

```json
{
  "id": "TOWN-12",
  "area": "TOWN",
  "name": "Short name a stakeholder understands",
  "description": "One to three plain sentences: what the player sees or can do, and why it matters.",
  "target": "Sprint 3",
  "spec": "Where the decision lives, e.g. Full-town design §5.2",
  "history": [
    { "date": "2026-12-05", "status": "planned", "note": "Grill-me session with John" }
  ]
}
```

- **id**: the area prefix plus the next free number. Never reuse or renumber an id, even for removed features.
- **area**: one of `TOWN`, `LESSON`, `STOP`, `GAME`, `BIGO`, `PROG`, `PAY`, `A11Y`, `SHIP`. A new area goes into `areas` first.
- **status** is not a field. It is always the last entry in `history`.
- Optional fields:
  - `note`: anything a reader should know (what replaces it, why it is on hold).
  - `parts`: for features with separate pieces, such as a stop's Scene, Game, Speed panel and Quiz: `[{ "name": "Game", "status": "planned" }]`.
  - `flows`: user or data flow diagrams drawn in the release report: `[{ "kind": "user", "title": "Unlocking the town", "steps": ["Tap a locked stop", "See preview", "..."] }]`. Use `"kind": "data"` for how data moves through the app. Keep each step to a few words, 3 to 6 steps. Add a flow to any feature where seeing the path helps a stakeholder.
  - For stops (`STOP`): `topic`, `kind` (`DS`, `AL` or `Intro`), `hood` (the neighborhood, e.g. `"1. Downtown"`) and `free`.
3. Run `npm run features` and commit `features.json` with the regenerated files.

## How to change a status

Append a history entry, oldest first. Never edit or delete old entries.

```json
{ "date": "2026-12-08", "status": "in-progress", "note": "Sprint 1, PR #4" }
```

When to append:

- A design or mockup is approved by John → `designed`.
- Work starts on a branch → `in-progress`.
- The PR merges into `develop` → `built`. Update `parts` too if the feature has them.
- A release merges into `main` → `shipped` (see below).
- Scope is cut or a feature is taken out → `removed` or `on-hold`, with the reason in the note.

Each sprint PR should include the `features.json` changes for the features it touches.

## How to make a release report

A release is a merge from `develop` into `main` (which also publishes the web version). First read [`../releases/next-release-notes.md`](../releases/next-release-notes.md) and carry each note into the release's `summary` or `highlights`, then clear that file. Then, in that release PR:

1. For every feature that is `built` and included in the release, append `{ "date": "<release date>", "status": "shipped", "note": "Release <version>" }`. Do the same for any `parts`.
2. Add the release to `releases` in `features.json`:

```json
{
  "version": "0.2",
  "name": "Foundations",
  "headline": "One sentence a stakeholder remembers, e.g. Photo Day is now a game",
  "date": "2026-12-20",
  "commit": "<short sha of the merge into main>",
  "branch": "main",
  "platforms": ["Web (GitHub Pages)"],
  "link": "https://anthony-developer-fs.github.io/algoville/",
  "summary": "Two or three sentences on what changed for players.",
  "highlights": ["Up to four short wins"],
  "next": "Sprint 2",
  "features": ["GAME-01", "..."]
}
```

   - `features` lists every feature shipped in this release. The script checks that each one has a `shipped` history entry on or before the release date.
   - `next` names the upcoming sprint; the report's "Coming next" section lists every feature whose `target` mentions it.
3. Run `npm run features`. It writes `docs/releases/release-<version>.html`.
4. Open the report in a browser and check it. To share it: publish it as an Artifact, attach it, or print it to PDF from the browser (the page has print styles).
5. Commit everything in the release PR.

Reports read each feature's status on the release date from its history, so an old report can be regenerated at any time and still shows the town as it was. Features added to the plan after a release show as planned in that report's map and totals.
