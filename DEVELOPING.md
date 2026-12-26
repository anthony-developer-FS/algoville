# Developing Algoville

Technical notes for running, building, and extending the app. Looking for the friendly intro? See [README.md](README.md).

## Run it

```bash
npm install
npm run web       # opens in the browser
npm run android   # Android emulator, or scan the QR code with Expo Go
npm run ios       # iOS simulator (macOS), or scan the QR code with Expo Go
```

With `npm start` you can also scan the QR code with the **Expo Go** app on a real phone.

## Ship it

- **Web:** `npx expo export --platform web` writes a static site to `dist/`. Upload it to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages).
- **Android and iOS stores:** `npx eas-cli@latest build --platform all` builds signed binaries in the cloud, then `npx eas-cli@latest submit` uploads them. You need an Expo account, plus a Google Play developer account and an Apple Developer account.

## How it's built

```
App.tsx                      fonts, backdrop, state-based navigation (town, hood, lesson)
src/theme.ts                 color, type, and outline tokens
src/catalog.ts               HOODS, STOPS (planned and built), isBuilt, nextSuggested, bonusOpen
src/access.ts                FREE_STOPS, GATE_ON, isStopUnlocked, useAccess
src/useDone.ts               which stops the kid has finished
src/lessons.ts               built stops: scene, explanation, mapping, Big-O, quiz, optional speed and Game
src/primers.ts               Bit's notebook: a plain-words guide to each stop's topic
src/samples.ts               every stop's sample program in Java, Python and JavaScript
src/bigO.ts                  growth-rate math behind the speed panel
src/screens/                 TownScreen, HoodScreen, LessonScreen (learn, play, quiz), Quiz
src/scenes/*Scene.tsx        one file per topic: a step builder + a scene renderer
src/game/                    shared game engine (see below)
src/games/<name>/            one folder per game: rules.ts (pure, tested) and a Game component
src/progress/model.ts        pure v2 progress model, with v1 migration
src/progress.tsx             provider that loads and saves the model (AsyncStorage); retries the first read
src/contrast.ts              WCAG contrast math and textOn(bg): the readable text color on a colored background
src/components/              Mover, Player, SpeedPanel, Notebook, CodeSample, KidFigure, StopBadge, Ink, and friends
```

The game engine in `src/game/`:

- `rng.ts`: seeded mulberry32 generator, so rounds are reproducible in tests.
- `types.ts`: `GameRules<S, M>` (`newRound`, `play`, `hint`, `instruction`), `Verdict`, and `GameProps`.
- `session.ts`: pure session state machine (playing, mistake, cleared), plus `helpOffered`, `showsAnswerHint` and `isGuidedRound`.
- `useGame.ts`: hook that runs a rules object through a session: `useGame(rules, size, { firstTime, seed })` returns `{ state, session, move, nextRound, startPractice, hint, guided, lastSay }`. It also guards against double taps: `move` ignores a move while an earlier one hasn't rendered yet, so a fast double tap applies once, and it returns whether the move counted.
- `GameStage.tsx`: the shared frame with the round and mistake chips, the instruction, the board, the mistake card (with the help offer after 3 failed rounds) and the cleared card. It announces changes on iOS too.
- `kit/`: `TapTarget`, `ChoiceBar`, `useTapToPlace` (call its `reset()` when a new round starts, so a picked-up item never carries over), `useReducedMotion`, and `drag.tsx` (drop zones on React Native's PanResponder, always paired with tap-to-place).

### Adding a new stop

1. **Catalog:** add or update the entry in `STOPS` in `src/catalog.ts` (id, hood, place, topic, icon, kind). A stop shows as "coming soon" until a lesson with the same id exists.
2. **Scene:** create `src/scenes/MyScene.tsx` exporting `buildMySteps()` (an array of `{ caption, state }`) and `MyScene({ state, w, h })`. Draw each actor inside a `<Mover x y>`.
3. **Lesson:** add an entry to `LESSONS` in `src/lessons.ts` with explanation, mapping, costs, and quiz.
4. **Rules:** for a playable stop, write a pure `src/games/<name>/rules.ts` implementing `GameRules` (no React), with tests in `src/games/<name>/__tests__/rules.test.ts`. See `src/games/bubble/` for an example.
5. **Game component:** write `src/games/<name>/<Name>Game.tsx` taking `GameProps`. Build it with `useGame(rules, size, { firstTime })`, wrap it in `GameStage`, and use the kit pieces. Then set `Game: <Name>Game` (and optionally a `playBlurb`) on the lesson. You don't need your own double-tap guard: `useGame` has it. Answer hints follow the spec: `hint` is set only in a practice round (after 3 failed rounds), because a practice round never clears the stop. A first-time player's round 1 is guided (`guided` is true): show a one-line tip and make what's tappable clear, but never mark the right answer, since that round can clear the stop.
6. **Speed info (optional):** add `speed` to the lesson so the stop shows the speed panel (`SpeedInfo`, using `src/bigO.ts`).
7. **Free flag:** if the stop should stay free once the gate is on, add its id to `FREE_STOPS` in `src/access.ts`. `GATE_ON` is `false` for now, so everything is unlocked.
8. **Sample code:** add the stop's sample program to `SAMPLES` in `src/samples.ts` (same id), in Java, Python and JavaScript, using the scene's own names and values. Run `npm run samples`: it runs every program and fails if one doesn't print exactly the `output` shown in the app. Languages whose runtime isn't installed are skipped.
9. **Notebook:** add an entry under the same id in `src/primers.ts`: the big idea, words you'll hear, when to use it, a few lines of Java (the app's default code language), and the mistakes beginners make most. Keep every page short; it covers the few ideas that matter most, not everything.
10. **Walkthrough pages (optional):** add `pages` to the lesson: a title and a short list of `ExplainPage`s, one idea each, with a table, a few lines of code or a takeaway. Built stops use four.
11. **Practice games:** add two `practice` entries to the lesson, each a quick game that differs from the main game. Put the pure question logic in `src/games/<name>/practice.ts` (with tests) and the components in `src/games/<name>/PracticeGames.tsx`. Practice games never change stars or clear the stop. `TileStrip` (in `src/games/pick/`) can draw the board as a pile, a line, a chain, `slots`, a `grid` or `rooms` with bunks.
12. **Feature checklist:** append the stop's `in-progress` and `built` history entries in `docs/features/features.json`, set its `parts`, run `npm run features`, and add the stop to the README's stop list, all in the same PR.

Tests: pure logic (rules, session, model) gets plain Jest tests. Hooks and screens use React Native Testing Library (`@testing-library/react-native`, v14, whose `render`, `renderHook`, `act` and `fireEvent` are async, so `await` them). See `src/game/__tests__/useGame.test.tsx` and `src/screens/__tests__/LessonScreen.test.tsx`. Mock AsyncStorage with `jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'))`.

Before opening a PR, run:

```bash
npx jest
npm run samples
npx tsc --noEmit
npx expo export --platform web
npx expo export --platform android --platform ios --output-dir /tmp/native-check
```

Then scan the PR's diff for security issues with the Claude Security skill (`/claude-security scan changes`), fix what it finds before the PR is merged, and report the scan result in the PR description. The scan needs Claude Code's workflows, which `.claude/settings.json` turns on (`enableWorkflows`).

## Design notes

- Type: Bagel Fat One for display, Atkinson Hyperlegible for reading (designed for legibility), Victor Mono for code (its cursive italic marks comments; ligatures are off so learners see the characters they type).
- Color: marigold sky, plum ink outlines, tomato for actions, pool teal for success. White text fails on pool (2.95:1) and small white text fails on tomato (3.45:1), so never hard-code `C.paper` text on a colored fill: use `textOn(bg)` from `src/contrast.ts` (`textOn(bg, true)` for title-size Bagel text). `Chip` already does this.
- Style: thick ink outlines and hard offset shadows, like printed stickers. Buttons physically press into their shadow.
- Motion: one staggered entrance per screen; scene actors spring between steps. Reduced-motion settings skip the entrance.

## Feature checklist and release reports

Every feature, its description and status lives in `docs/features/features.json`. Run `npm run features` to rebuild the [checklist](docs/features/CHECKLIST.md) and the release reports in `docs/releases/`. How to add features, change statuses and make a release report: [docs/features/README.md](docs/features/README.md). New features start with a grill-me session with John.

## Branches and builds

Work flows one way: **feature branch → `develop` → `main` → `deploy`**.

| Branch | What it's for | Builds? |
|---|---|---|
| `develop` | Day-to-day work. Every feature and sprint PR targets `develop`. This is the repo's default branch. | Never |
| `main` | Test builds. When a bundle of features is ready to test, open one PR from `develop` into `main`. Merging it builds the web version and publishes it to GitHub Pages, where engineers run the live test checklist. | Yes, on every push |
| `deploy` | What customers get. When a `main` build passes testing, open one PR from `main` into `deploy`. | Never |

- Never push or open PRs straight to `main` or `deploy`; they only move forward by promotion PRs (`develop` → `main`, `main` → `deploy`).
- GitHub Actions run only on pushes to `main` (`.github/workflows/pages.yml`), to save free-plan build minutes. Please don't add workflows that run on `develop`, `deploy`, every branch, or pull requests.
- Run tests, the type check, the exports and the Claude Security scan of the PR's diff locally before opening a PR. The security scan runs in Claude Code, not in GitHub Actions.
- The Pages workflow can also be run by hand from the Actions tab.
- If Pages isn't on yet, turn it on in the repo under **Settings → Pages → Source: GitHub Actions**.
