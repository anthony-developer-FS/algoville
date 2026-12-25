# Notes for the next release

Things the next `develop` → `main` release PR must say in its release entry (`summary` or `highlights` in `features.json`) and in any message to players. Clear this file in that PR once each note is carried over.

## "Cleared" starts empty for stops that gained a game (Sprint 2)

Sprint 2 turns five existing stops into games: **Locker Hall** (binary search), **Pancake Diner** (stack), **Corner Café** (queue), **Train Yard** (linked list) and **City Map** (BFS).

A stop with a game counts as cleared only once its game is cleared with no mistakes (`isStopDone` in `src/useDone.ts`, full-town design §6.4). Before, watching the scene was enough. So a returning player who had watched those scenes sees the town's "N of 30 cleared" count, and each neighborhood's cleared count, drop by up to five after upgrading.

Nothing is lost:

- Stars and XP are kept. Old stars live on in `legacyStars` and the star count takes the higher of old and new.
- No stop is locked again. Unlocking never depends on "cleared".
- Playing each new game once (one clean round) brings the count back.

Suggested player-facing line: *"Five stops are now games! Your stars and XP are safe. Play each new game once to mark the stop cleared again."*

This repeats what happened to Photo Day in Sprint 1 (sprint 1 final review, T9). Tracked as ALGO-37.

## Downtown is open: five new stops (Sprint 3)

Sprint 3 builds the five Downtown stops that were "Coming soon" sites: **Egg Market** (arrays), **Bus Depot** (dynamic arrays), **Theater** (2D grids), **Mail Street** (linear search, with its speed panel) and **Hash Hotel** (hash tables). Each has a scene, a game, a three-round quiz, four walkthrough pages, a notebook page, code samples in Java, Python and JavaScript, and two practice games. PRs #25 to #29, tickets ALGO-38 to ALGO-42.

- These are new stops, so no one's "cleared" count drops. The town's total of built stops goes up by five, and Downtown's road is complete.
- **Hash Hotel is the first paid stop** in the design. It is left out of `FREE_STOPS`, but `GATE_ON` is still `false`, so it is free to play in this release. Don't call it paid in player messages until the Sprint 4 paywall ships.
- The Downtown mockup sign-off (ALGO-43) was still open when these merged. The PR screenshots stand in as the mockups. If John asks for changes, they land as follow-ups.

Suggested player-facing line: *"Downtown is open! Five new stops: Egg Market, Bus Depot, Theater, Mail Street and Hash Hotel. Each one has a game, a walkthrough and two practice games."*
