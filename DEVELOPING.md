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
App.tsx                  fonts, backdrop, simple two-screen navigation
src/theme.ts             color, type, and outline tokens
src/lessons.ts           every stop: scene, explanation, code mapping, Big-O, quiz
src/primers.ts           Bit's notebook: a plain-words guide to each stop's topic
src/samples.ts           every stop's sample program in Java, Python and JavaScript
src/components/CodeSample.tsx  the "Show the code" button and code panel
src/scenes/*Scene.tsx    one file per topic: a step builder + a scene renderer
src/components/Mover.tsx springs any actor to its position for the current step
src/components/Player.tsx play / pause / step / speed controls
src/progress.tsx         XP, stars, and saved progress (AsyncStorage)
```

### Adding a new stop

1. Create `src/scenes/MyScene.tsx` exporting `buildMySteps()` (an array of `{ caption, state }`) and `MyScene({ state, w, h })`.
2. Draw each actor inside a `<Mover x y>`; Mover animates between steps for you.
3. Add an entry to `LESSONS` in `src/lessons.ts` with explanation, mapping, costs, and quiz.
4. Add the stop's sample program to `SAMPLES` in `src/samples.ts` (same id), in Java, Python and JavaScript, using the scene's own names and values. Run `npm run samples`: it runs every program and fails if one doesn't print exactly the `output` shown in the app. Languages whose runtime isn't installed are skipped.
5. Add a notebook entry under the same id in `src/primers.ts`: the big idea, words you'll hear, when to use it, a few lines of Java (the app's default code language), and the mistakes beginners make most. Keep every page short; it covers the few ideas that matter most, not everything.

## Design notes

- Type: Bagel Fat One for display, Atkinson Hyperlegible for reading (designed for legibility), Victor Mono for code (its cursive italic marks comments; ligatures are off so learners see the characters they type).
- Color: marigold sky, plum ink outlines, tomato for actions, pool teal for success.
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
- Run tests, the type check and the exports locally before opening a PR.
- The Pages workflow can also be run by hand from the Actions tab.
- If Pages isn't on yet, turn it on in the repo under **Settings → Pages → Source: GitHub Actions**.
