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
src/bigO.ts                  growth-rate math behind the speed panel
src/screens/                 TownScreen, HoodScreen, LessonScreen (learn, play, quiz), Quiz
src/scenes/*Scene.tsx        one file per topic: a step builder + a scene renderer
src/game/                    shared game engine (see below)
src/games/<name>/            one folder per game: rules.ts (pure, tested) and a Game component
src/progress/model.ts        pure v2 progress model, with v1 migration
src/progress.tsx             provider that loads and saves the model (AsyncStorage)
src/components/              Mover, Player, SpeedPanel, KidFigure, StopBadge, Ink, and friends
```

The game engine in `src/game/`:

- `rng.ts`: seeded mulberry32 generator, so rounds are reproducible in tests.
- `types.ts`: `GameRules<S, M>` (`newRound`, `play`, `hint`, `instruction`), `Verdict`, and `GameProps`.
- `session.ts`: pure session state machine (playing, mistake, cleared).
- `useGame.ts`: hook that runs a rules object through a session.
- `GameStage.tsx`: the shared frame with the instruction, mistake card, hint and cleared card.
- `kit/`: `TapTarget`, `ChoiceBar`, `useTapToPlace`, `useReducedMotion`.

### Adding a new stop

1. **Catalog:** add or update the entry in `STOPS` in `src/catalog.ts` (id, hood, place, topic, icon, kind). A stop shows as "coming soon" until a lesson with the same id exists.
2. **Scene:** create `src/scenes/MyScene.tsx` exporting `buildMySteps()` (an array of `{ caption, state }`) and `MyScene({ state, w, h })`. Draw each actor inside a `<Mover x y>`.
3. **Lesson:** add an entry to `LESSONS` in `src/lessons.ts` with explanation, mapping, costs, and quiz.
4. **Rules:** for a playable stop, write a pure `src/games/<name>/rules.ts` implementing `GameRules` (no React), with tests in `src/games/<name>/__tests__/rules.test.ts`. See `src/games/bubble/` for an example.
5. **Game component:** write `src/games/<name>/<Name>Game.tsx` taking `GameProps`. Build it with `useGame(rules, size)`, wrap it in `GameStage`, and use the kit pieces. Then set `Game: <Name>Game` on the lesson. Guard against two taps landing in the same render, as `BubbleGame` does: state from `useGame` is stale until the next render, so a fast double tap can apply one move twice.
6. **Speed info (optional):** add `speed` to the lesson so the stop shows the speed panel (`SpeedInfo`, using `src/bigO.ts`).
7. **Free flag:** if the stop should stay free once the gate is on, add its id to `FREE_STOPS` in `src/access.ts`. `GATE_ON` is `false` for now, so everything is unlocked.

Before opening a PR, run `npx jest`, `npx tsc --noEmit`, and `npx expo export --platform web`.

## Design notes

- Type: Bagel Fat One for display, Atkinson Hyperlegible for reading (designed for legibility).
- Color: marigold sky, plum ink outlines, tomato for actions, pool teal for success.
- Style: thick ink outlines and hard offset shadows, like printed stickers. Buttons physically press into their shadow.
- Motion: one staggered entrance per screen; scene actors spring between steps. Reduced-motion settings skip the entrance.

## Branches and builds

- `develop` is the build branch. All feature and sprint PRs merge here. Nothing builds on `develop`, to keep GitHub compute costs down.
- `main` is the release branch. When a bundle of features is ready, open one PR from `develop` into `main`. Merging it builds the web version and publishes it to GitHub Pages (`.github/workflows/pages.yml`).
- Run tests, the type check and the exports locally before opening a PR. Please don't add workflows that run on `develop`, on every branch, or on pull requests.
- The Pages workflow can also be run by hand from the Actions tab.
- If Pages isn't on yet, turn it on in the repo under **Settings → Pages → Source: GitHub Actions**.
