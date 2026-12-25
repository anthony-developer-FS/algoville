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
