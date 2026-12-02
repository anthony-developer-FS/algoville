# Sprint 1: Foundations Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the shared machinery every future stop needs (game shell, interaction kit, town and neighborhood maps, save format v2, speed panel, access gate stub, tests), and prove it end to end with a Photo Day (bubble sort) game.

**Architecture:** All rules live in pure TypeScript modules with unit tests: round generation, move checking, the session state machine, progress and migration, catalog, access and Big O math. React components only render that state and forward taps. A single catalog of all 35 planned stops drives the town map. A stop is "built" when it has lesson content in `LESSONS`, and "playable" when that content has a `Game`.

**Tech Stack:** Expo SDK 58, React Native 0.88, react-native-svg, AsyncStorage, TypeScript (strict). New: jest-expo for unit tests.

**Spec:** `docs/superpowers/specs/2026-11-30-full-town-design.md` (§5 town, §6 stop flow and play rules, §7.2 speed panel, §8 Photo Day game, §10 sprint 1, §11.2 and §11.4 access gate).

## Global Constraints

- Keep the visual system: Bagel Fat One display, Atkinson Hyperlegible body, palette `C` in `src/theme.ts`, thick ink outlines (`INK_W = 3`), hard offset shadows (`DROP = 5`), `InkCard`, `InkButton`, `T` and `Chip` from `src/components/Ink.tsx`.
- Add packages only with `npx expo install <pkg>` (`AGENTS.md`).
- Accessibility floor: every tap target is at least 44×44pt. Color is never the only signal: states also differ by icon, outline or label. Every game announces the instruction and each move's result through `accessibilityLiveRegion="polite"`.
- Mistake rules (§6.2): a wrong move pauses the round, shows a one-sentence reason from Bit, then restarts with **new values**. The mistake counter is shown, but nothing is taken away. A full round with zero mistakes clears the stop. After **3** failed rounds in a row, offer "Watch it again?" and one practice round with highlights. A practice round never clears.
- Rounds never start already solved (§6.2). The first Photo Day round has 5 kids.
- Stars (§6.3): watched (+20 XP), cleared (+30 XP), perfect quiz (+10 XP per new correct answer). A stop shows `max(legacyStars, newStars)`. XP for an event is awarded once.
- Existing lesson ids (`stack`, `queue`, `linked`, `sort`, `binary`, `graph`) never change, because saved progress is keyed by them.
- Free stops (§11.2): `racetrack`, `egg-market`, `bus-depot`, `theater`, `mail-street`, `binary`. The gate is **off** this sprint: everything is unlocked.
- Copy is plain, friendly and has no em dashes, matching the existing captions.
- **GitHub compute:** don't add workflows. Verify everything locally. Feature PRs target **`develop`**, which never builds. Pages builds only when `develop` is merged into `main`, or on a manual run (spec §10, "Shipping cadence").
- **Design approval:** no UI code (Tasks 5, 7, 8, 9) starts until John has approved the sprint 1 mockups (Task 0).
- Works on web (360px phone width up to the 720px column), Android and iOS. Respect reduced motion as `Reveal` does today.

## Review Focus

1. **Corrupt or half-written save data** (bad JSON, wrong types, or a v2 key missing fields): the app starts with whatever is valid, never crashes, and never deletes the v1 key. Test in Task 2.
2. **Taps while the mistake card or clear celebration is showing** (double-taps, fast tapping): ignored, with no second mistake counted and no move applied. Test in Task 4.
3. **Clearing the same stop twice, or watching twice:** XP is granted only the first time. Test in Task 2.
4. **Migration running more than once** (app opened again, v2 already present): v2 is used as is, and no XP is added twice. Test in Task 2.
5. **A generated line that's already sorted, or has two equal heights:** never produced, even across many seeds. Test in Task 6.

---

### Task 0: Design approval (gate)

- [x] Approved by John on 2026-12-01 with no changes. Share the sprint 1 mockups (town overview, neighborhood map, lesson flow, Photo Day play states, speed panel, user flow). Record John's approval and any changes in the spec. Fold the requested changes into the affected tasks below before starting them. Pure-logic Tasks 1 to 4 and 6 may start before approval. UI Tasks 5, 7, 8 and 9 may not.

## File structure

```
src/game/rng.ts              seeded random numbers (makeRng)
src/game/types.ts            GameRules, Verdict, GameProps
src/game/session.ts          pure session state machine (rounds, mistakes, help, clear)
src/game/useGame.ts          hook joining rules + session + rng
src/game/GameStage.tsx       shell UI: instruction, counter, mistake card, help offer, clear card
src/game/kit/TapTarget.tsx   44pt+ pressable with idle/selected/hinted/disabled states
src/game/kit/ChoiceBar.tsx   row of big choice buttons
src/game/kit/useTapToPlace.ts select-then-place helper (the tap alternative to dragging)
src/games/bubble/rules.ts    Photo Day rules (pure)
src/games/bubble/BubbleGame.tsx Photo Day play UI
src/components/KidFigure.tsx kid drawing shared by SortScene and BubbleGame
src/bigO.ts                  growth functions and race math
src/components/SpeedPanel.tsx speed panel (cases + mini race)
src/progress/model.ts        pure progress v2 model, v1 migration, stars, XP rules
src/progress.tsx             provider (rewritten to use the model; same export names where kept)
src/catalog.ts               all 35 planned stops + 8 neighborhoods
src/access.ts                free list, gate flag, isStopUnlocked, useAccess
src/screens/TownScreen.tsx   overview of neighborhoods (replaces HomeScreen as the start screen)
src/screens/HoodScreen.tsx   one neighborhood's winding road (moved from HomeScreen)
src/screens/LessonScreen.tsx adds play mode and speed panel
App.tsx                      town → hood → lesson navigation
**/__tests__/*.test.ts       unit tests next to the modules
```

Builder's calls made here: navigation stays as state in `App.tsx`, and the move to Expo Router waits for a later sprint, so the GitHub Pages subpath build isn't put at risk during the foundations sprint. Real dragging (gesture-handler or reanimated) arrives in sprint 2 with the Racetrack, the first drag game. Sprint 1 ships the tap-to-place alternative that every drag must also support.

---

### Task 1: Test setup, seeded random, Big O math

**Files:**
- Modify: `package.json` (add `"test": "jest"`, add `"jest": { "preset": "jest-expo" }`)
- Create: `src/game/rng.ts`, `src/bigO.ts`
- Test: `src/game/__tests__/rng.test.ts`, `src/__tests__/bigO.test.ts`

**Interfaces:**
- Produces: `type Rng = { next(): number; int(lo: number, hi: number): number; shuffle<T>(xs: T[]): T[]; pick<T>(xs: T[]): T }` and `makeRng(seed: number): Rng` (`int` is inclusive at both ends, and `shuffle` returns a new array).
- Produces: `type Growth = 'o1' | 'logn' | 'n' | 'nlogn' | 'n2'`, `steps(g: Growth, n: number): number`, `BIG_O_LABEL: Record<Growth, string>` (`'O(1)'`, `'O(log n)'`, `'O(n)'`, `'O(n log n)'`, `'O(n²)'`), and `raceBars(gs: Growth[], n: number): { growth: Growth; steps: number; fraction: number }[]`, where `fraction` is steps divided by the largest steps in the race (0..1).

- [ ] **Step 1:** `npx expo install jest-expo jest @types/jest`, then add the script and preset above.
- [ ] **Step 2: Write failing tests**

```ts
// rng.test.ts
test('same seed gives same sequence', () => {
  const a = makeRng(42), b = makeRng(42);
  expect([a.next(), a.next(), a.int(1, 6)]).toEqual([b.next(), b.next(), b.int(1, 6)]);
});
test('int stays inside inclusive bounds', () => {
  const r = makeRng(1);
  for (let i = 0; i < 500; i++) { const v = r.int(3, 5); expect(v).toBeGreaterThanOrEqual(3); expect(v).toBeLessThanOrEqual(5); }
});
test('shuffle keeps the same items and does not mutate', () => {
  const xs = [1, 2, 3, 4, 5]; const out = makeRng(7).shuffle(xs);
  expect([...out].sort()).toEqual(xs); expect(xs).toEqual([1, 2, 3, 4, 5]);
});
// bigO.test.ts
test('steps', () => {
  expect(steps('o1', 1_000_000)).toBe(1);
  expect(steps('logn', 1_000_000)).toBe(20);   // matches Locker Hall copy "about 20 peeks"
  expect(steps('logn', 1000)).toBe(10);
  expect(steps('n', 1000)).toBe(1000);
  expect(steps('n2', 1000)).toBe(1_000_000);
  expect(steps('nlogn', 1024)).toBe(10240);
});
test('raceBars scales to the slowest runner', () => {
  const bars = raceBars(['n', 'n2'], 10);
  expect(bars.map((b) => b.fraction)).toEqual([0.1, 1]);
});
```

- [ ] **Step 3:** Run `npx jest src/game/__tests__/rng.test.ts src/__tests__/bigO.test.ts`. Expected: FAIL (modules missing).
- [ ] **Step 4:** Implement. `makeRng` uses mulberry32. `steps('logn', n)` = `Math.max(1, Math.ceil(Math.log2(n)))`, and `nlogn` = `n * steps('logn', n)`.
- [ ] **Step 5:** Run the same tests. Expected: PASS. Also run `npx tsc --noEmit`. Expected: no errors.
- [ ] **Step 6:** Commit: `test: add jest-expo, seeded rng and Big O math`.

### Task 2: Progress v2, migration, stars and XP

**Files:**
- Create: `src/progress/model.ts`
- Modify: `src/progress.tsx` (rewrite internals; it's the only file importing AsyncStorage)
- Test: `src/progress/__tests__/model.test.ts`

**Interfaces:**
- Produces:
  - `type StopProgress = { watched?: boolean; cleared?: boolean; best?: number; legacyStars?: number }`
  - `type ProgressV2 = { version: 2; xp: number; stops: Record<string, StopProgress> }`
  - `KEY_V1 = 'algoville.progress.v1'`, `KEY_V2 = 'algoville.progress.v2'`
  - `emptyProgress(): ProgressV2`
  - `parseV2(raw: string | null): ProgressV2 | null`: null when missing or not valid. It drops fields with the wrong type, and never throws.
  - `migrateV1(raw: string | null, quizTotals: Record<string, number>): ProgressV2`: carries `xp`, `watched` and `best`. It sets `legacyStars` with the v1 formula (`watched?1:0` + `best >= total-1 ?1:0` + `best === total ?1:0`). Bad input gives `emptyProgress()`.
  - `loadProgress(v2raw: string | null, v1raw: string | null, quizTotals): { progress: ProgressV2; migrated: boolean }`: v2 wins when valid, otherwise migrate v1.
  - `markWatched(p, id): { progress: ProgressV2; gain: number }` (gain 20 first time, else 0)
  - `markCleared(p, id): { progress; gain }` (gain 30 first time, else 0)
  - `recordQuiz(p, id, correct): { progress; gain }` (10 × improvement over best, as today)
  - `starsFor(sp: StopProgress | undefined, quizTotal: number): number` = `max(legacyStars ?? 0, watched + cleared + (best === quizTotal))`
- Provider (`src/progress.tsx`) exposes `useProgress(): { progress: ProgressV2; markWatched(id): number; markCleared(id): number; recordQuiz(id, correct): number; starsFor(id: string, quizTotal: number): number }`. It returns the gain like today. It loads both keys once, writes v2 only, and never removes v1. Quiz totals come from `LESSONS`.

- [ ] **Step 1: Write failing tests** (exact names):
  - `migrateV1 keeps xp, watched and best`: v1 `{"xp":70,"lessons":{"stack":{"watched":true,"best":3}}}` with totals `{stack:3}` → `xp 70`, `stops.stack` = `{watched:true, best:3, legacyStars:3}`.
  - `a v1 player never loses stars`: same input → `starsFor(stops.stack, 3) === 3`, even though `cleared` is unset.
  - `v1 two-of-three quiz gives legacy 2 stars`: `{watched:true,best:2}` → `legacyStars 2`.
  - `corrupt input falls back safely`: `parseV2('{not json')` → `null`. `migrateV1('[]', {})` → `emptyProgress()`. `parseV2('{"version":2,"xp":"lots","stops":{"stack":{"watched":"yes"}}}')` → `xp 0`, `stops.stack.watched` undefined.
  - `valid v2 wins over v1`: `loadProgress(v2json, v1json, totals).migrated === false` and its xp equals v2's.
  - `migration does not double xp`: migrate v1 (xp 70), serialize, then `loadProgress(thatV2, v1json)` → xp 70.
  - `xp is granted once`: `markWatched` twice → gains `[20, 0]`. `markCleared` twice → `[30, 0]`.
  - `stars count watched, cleared and perfect quiz`: `{watched:true, cleared:true, best:3}` with total 3 → 3. `{watched:true, best:3}` → 2.
- [ ] **Step 2:** Run `npx jest src/progress`. Expected: FAIL.
- [ ] **Step 3:** Implement `model.ts` (pure, no React or AsyncStorage imports), then rewire `progress.tsx` to it. Update the call sites of `progress.lessons[...]` in `HomeScreen.tsx` and `LessonScreen.tsx` to `progress.stops[...]` (HomeScreen gets replaced in Task 8, but keep it compiling until then).
- [ ] **Step 4:** Run `npx jest src/progress` and `npx tsc --noEmit`. Expected: PASS, no errors.
- [ ] **Step 5:** Commit: `feat: progress v2 with safe v1 migration and cleared star`.

### Task 3: Catalog, neighborhoods and access gate

**Files:**
- Create: `src/catalog.ts`, `src/access.ts`
- Modify: `src/lessons.ts` (each existing lesson's `id` must exist in the catalog. Add the optional fields `Game?` and `speed?`, used in Tasks 7 and 8.)
- Test: `src/__tests__/catalog.test.ts`, `src/__tests__/access.test.ts`

**Interfaces:**
- Produces:
  - `type HoodId = 'racetrack' | 'downtown' | 'sorting' | 'station' | 'trees' | 'graphs' | 'puzzle' | 'bonus'`
  - `type Hood = { id: HoodId; name: string; blurb: string; color: string; bonus?: boolean }`
  - `type PlannedStop = { id: string; hood: HoodId; place: string; topic: string; icon: string; kind: 'ds' | 'algo' | 'intro' }`
  - `HOODS: Hood[]` and `STOPS: PlannedStop[]` in course order, exactly as in spec §5.1, with these ids: `racetrack` · `egg-market, bus-depot, theater, mail-street, binary, hash-hotel` · `sort, fruit-stand, card-table, clock-tower, mail-room, gym-class` · `linked, metro-line, stack, queue, sushi-bar, ferry-dock` · `tree-house, tree-tours, library, heap-harbor, word-garden` · `roads-office, graph, hedge-maze, bus-routes, road-crew` · `frog-stairs, scarecrow-field` · `club-door, seesaw-park, friendship-clubs, parade-window`. Hood names: Big O Racetrack, Downtown, Sorting Street, Station Square, Tree District, Graph Hills, Puzzle Park, Bonus Island.
  - `stopsIn(hood: HoodId): PlannedStop[]`
  - `isBuilt(id: string): boolean` (has a `LESSONS` entry)
  - `nextSuggested(isDone: (id: string) => boolean): PlannedStop | null`: first built, non-bonus stop in course order that isn't done. "Done" means cleared when the lesson has a `Game`, otherwise watched (the caller passes this).
  - `bonusOpen(isDone): boolean`: true when all 30 main stops (kind `ds` or `algo`, not bonus) are done.
  - `access.ts`: `FREE_STOPS: readonly string[]` (the six ids in Global Constraints), `GATE_ON = false`, `isStopUnlocked(id: string, entitled: boolean, gateOn: boolean): boolean`, and `useAccess(): { isUnlocked(id: string): boolean }` (uses `GATE_ON` and `entitled = false` this sprint).
- [ ] **Step 1: Write failing tests:**
  - `catalog has 15 ds and 15 algo in the main town`: counts of `kind` among non-bonus hoods are 15 and 15. Bonus has 4 stops.
  - `ids are unique and existing lesson ids are kept`: unique ids, and it contains `stack, queue, linked, sort, binary, graph`.
  - `every lesson is in the catalog`: every `LESSONS[i].id` is in `STOPS`.
  - `nextSuggested skips done and unbuilt stops`: with only `binary` and `sort` done, it returns `stack`'s catalog neighbor order: the first built, undone stop in `STOPS` order (with today's lessons that's `linked`).
  - `bonus opens only after all 30`: false with 29 done, true with 30.
  - `gate`: `isStopUnlocked('hash-hotel', false, false)` → true. `isStopUnlocked('hash-hotel', false, true)` → false. `isStopUnlocked('binary', false, true)` → true. `isStopUnlocked('hash-hotel', true, true)` → true.
- [ ] **Step 2:** Run `npx jest src/__tests__`. Expected: FAIL.
- [ ] **Step 3:** Implement. Hood colors come from the existing lesson accents and palette. Blurbs are one line each in the house voice.
- [ ] **Step 4:** Run the tests and `npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: town catalog, neighborhoods and access gate stub`.

### Task 4: Game core (rules contract, session machine, hook)

**Files:**
- Create: `src/game/types.ts`, `src/game/session.ts`, `src/game/useGame.ts`
- Test: `src/game/__tests__/session.test.ts`

**Interfaces:**
- Consumes: `Rng`, `makeRng` (Task 1).
- Produces:
  - `type Verdict<S> = { ok: true; state: S; done: boolean; say?: string } | { ok: false; why: string; highlight?: unknown }`
  - `interface GameRules<S, M> { newRound(rng: Rng, size: number): S; play(state: S, move: M): Verdict<S>; hint(state: S): M; instruction(state: S): string }`
  - `type Phase = 'playing' | 'mistake' | 'cleared'`
  - `type Session = { phase: Phase; round: number; mistakes: number; failStreak: number; practice: boolean; why: string | null }`
  - `type SessionEvent = { type: 'ok' } | { type: 'done' } | { type: 'wrong'; why: string } | { type: 'nextRound' } | { type: 'startPractice' }`
  - `startSession(): Session` (phase playing, round 1, mistakes 0, failStreak 0, practice false, why null)
  - `step(s: Session, e: SessionEvent): Session`
  - `helpOffered(s: Session): boolean` → `s.failStreak >= 3 && s.phase === 'mistake'`
  - `type GameProps = { onCleared: () => void; onWatchAgain: () => void; firstTime: boolean }`
  - `useGame<S, M>(rules: GameRules<S, M>, size: number, seed?: number): { state: S; session: Session; move(m: M): void; nextRound(): void; startPractice(): void; hint: M | null; lastSay: string | null }`. `hint` is non-null only in a practice round (`showsAnswerHint(session)` in `session.ts`), never in a first-time round 1: that round can clear the stop, so it gets only the one-line tip (`guided`, from `isGuidedRound(session, firstTime)`) and the raised, outlined pair that shows what's tappable (spec §6.2). Corrected after the sprint 1 final review. Each new round reseeds from the previous rng, so values change.
- Rules for `step` (spec §6.2):
  - `ok` in `playing` → unchanged.
  - `done` in `playing` → if practice: `phase 'playing'`, `practice false`, `failStreak 0`, `round + 1` (a practice round never clears). Otherwise `phase 'cleared'`.
  - `wrong` in `playing` → `phase 'mistake'`, `mistakes + 1`, `failStreak + 1`, `why` set.
  - `nextRound` in `mistake` → `phase 'playing'`, `round + 1`, `why null`.
  - `startPractice` in `mistake` → like `nextRound` plus `practice true`.
  - **Any event in a phase not listed above returns `s` unchanged** (Review Focus 2).
- [ ] **Step 1: Write failing tests:**
  - `a clean round clears`: start → ok → done → phase `cleared`, mistakes 0.
  - `a mistake pauses and counts`: wrong('x') → phase `mistake`, mistakes 1, why 'x'.
  - `taps during the mistake card are ignored`: from `mistake`, `wrong('y')`, `ok` and `done` each return the identical object.
  - `taps after clearing are ignored`: from `cleared`, `wrong('y')` returns the identical object.
  - `help is offered after 3 failed rounds in a row`: wrong, nextRound, wrong, nextRound, wrong → `helpOffered` true. After only 2 → false.
  - `practice round never clears`: startPractice → done → phase `playing`, practice false, failStreak 0.
- [ ] **Step 2:** Run `npx jest src/game`. Expected: FAIL.
- [ ] **Step 3:** Implement `session.ts` (pure) and `useGame.ts` (`useReducer` over `step`, with the rules state in `useState`. A `move` while `session.phase !== 'playing'` is a no-op).
- [ ] **Step 4:** Run `npx jest src/game` and `npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: game session state machine and useGame hook`.

### Task 5: Game shell UI and interaction kit

**Files:**
- Create: `src/game/GameStage.tsx`, `src/game/kit/TapTarget.tsx`, `src/game/kit/ChoiceBar.tsx`, `src/game/kit/useTapToPlace.ts`
- Modify: `src/components/Icon.tsx` (add `'lock'` and `'eye'` to `IconName`, used here and in Task 9)
- Test: `src/game/kit/__tests__/useTapToPlace.test.ts` (logic only, via an exported pure reducer)

**Interfaces:**
- Consumes: `Session`, `helpOffered` (Task 4), `Bit`, `InkCard`, `InkButton`, `T`, `Icon`.
- Produces:
  - `GameStage(props: { session: Session; instruction: string; say: string | null; accent: string; stage: string; height: number; onNextRound(): void; onPractice(): void; onWatchAgain(): void; children: ReactNode })`. It renders the stage card with the children (the board), and above it the instruction plus "Round N" and "Mistakes: N". The instruction and `say` sit in a live region. In `mistake` phase it overlays a card with Bit (`mood 'sad'`), the `why` sentence and a "Try a new round" button. When `helpOffered` is true, it also shows "Watch it again" and "Practice with hints". In `cleared` phase it shows a celebration card (Bit `'wow'`, "Cleared with no mistakes!"). In practice rounds it shows a "Practice round" chip.
  - `TapTarget(props: { onPress(): void; label: string; state?: 'idle' | 'selected' | 'hinted' | 'disabled'; children: ReactNode; style?: StyleProp<ViewStyle> })`: min 44×44. `selected` = tomato outline plus a check badge. `hinted` = dashed pool outline plus a pulsing `eye` badge (static under reduced motion). `disabled` = 40% opacity and `accessibilityState.disabled`.
  - `ChoiceBar(props: { choices: { id: string; label: string; hinted?: boolean }[]; onChoose(id: string): void; disabled?: boolean })`: wraps on narrow screens, each button min 44pt high.
  - `tapToPlaceReducer(sel: string | null, tap: { kind: 'item' | 'slot'; id: string }): { sel: string | null; placed?: { item: string; slot: string } }`, and the hook `useTapToPlace(onPlace: (item: string, slot: string) => void)` → `{ selected: string | null; tapItem(id): void; tapSlot(id): void }`.
- [ ] **Step 1: Write failing tests** for `tapToPlaceReducer`:
  - Item then slot places.
  - Tapping the same item twice deselects.
  - A slot with nothing selected does nothing.
  - A second item switches the selection.
- [ ] **Step 2:** Run `npx jest src/game/kit`. Expected: FAIL.
- [ ] **Step 3:** Implement the reducer and hook, then the three components.
- [ ] **Step 4:** Run `npx jest src/game/kit` and `npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: game stage shell and tap interaction kit`.

### Task 6: Photo Day rules

**Files:**
- Create: `src/games/bubble/rules.ts`
- Test: `src/games/bubble/__tests__/rules.test.ts`

**Interfaces:**
- Consumes: `GameRules`, `Verdict` (Task 4), `Rng` (Task 1).
- Produces:
  - `type BubbleKid = { name: string; height: number }`
  - `type BubbleState = { kids: BubbleKid[]; j: number; passEnd: number; swappedThisPass: boolean; atPassEnd: boolean; finished: boolean }`. `j` is the left index of the highlighted pair. `passEnd` is the first locked index (starts at `kids.length`).
  - `type BubbleMove = 'swap' | 'keep' | 'again' | 'done'`
  - `bubbleRules: GameRules<BubbleState, BubbleMove>`
- Behavior:
  - `newRound(rng, size)`: `size` kids with distinct heights 1..size, shuffled until not sorted ascending. Names are picked without repeats from a pool of at least 10 short names.
  - While comparing (`!atPassEnd`), the right move is `swap` iff `kids[j].height > kids[j+1].height`. After the move, `j + 1`. When `j + 1 === passEnd - 1`, set `atPassEnd`.
  - At pass end, the right move is `again` if `swappedThisPass`, else `done`. `again` locks one more (`passEnd - 1`), resets `j = 0` and `swappedThisPass = false`. If `passEnd` becomes 1, the round is `done: true`. `done` (when right) gives `done: true`.
  - `play` never mutates its input.
- Mistake copy (exact, `{A}` = left kid, `{B}` = right kid):
  - Keep when a swap was needed: `"{A} is taller than {B}, so they're out of order. They need to swap."`
  - Swap when not needed: `"{A} is shorter than {B}, so they're already in order. No swap needed."`
  - Again when nothing swapped: `"Nobody swapped this whole pass, so the line is already sorted. Time to say done!"`
  - Done when something swapped: `"Someone swapped this pass, so the line might still be out of order. Do another pass."`
  - `swap` or `keep` while at pass end: `"This pass is over. Decide: another pass, or done?"`
  - `again` or `done` mid-pass: `"Finish comparing this pass first."`
- `instruction(state)`: mid-pass, `"Is {A} taller than {B}?"`. At pass end, `"Pass over. Did anyone swap?"`.
- `hint(state)`: the right move.
- [ ] **Step 1: Write failing tests:**
  - `new rounds are never sorted and heights are distinct`: for seeds 1..500 at size 5, heights are unique and not ascending (Review Focus 5).
  - `the right move is swap when the left kid is taller`: state `[3,1,2]` at j 0 → `play('swap')` ok, kids `[1,3,2]`, j 1.
  - `keep when a swap was needed explains why`: same state → `play('keep')` → `ok false`, why equals the exact copy with the generated names.
  - `pass end asks again or done`: after the last compare with a swap, `atPassEnd` true. `play('done')` → wrong with the "Someone swapped" copy. `play('again')` ok, passEnd decremented.
  - `a full correct run finishes`: driving `hint` until done, from any seed 1..50, reaches `done: true` with heights ascending and no `ok:false` verdict.
  - `play does not mutate`: deep-equal the input before and after.
- [ ] **Step 2:** Run `npx jest src/games/bubble`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `npx jest src/games/bubble`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: Photo Day bubble sort game rules`.

### Task 7: Photo Day game screen and lesson play flow

**Files:**
- Create: `src/components/KidFigure.tsx`, `src/games/bubble/BubbleGame.tsx`
- Modify: `src/scenes/SortScene.tsx` (use `KidFigure`, no visual change), `src/lessons.ts` (`sort` gets `Game: BubbleGame`), `src/screens/LessonScreen.tsx`

**Interfaces:**
- Consumes: `useGame`, `GameStage`, `ChoiceBar`, `GameProps` (Tasks 4 and 5), `bubbleRules` (Task 6), `useProgress().markCleared` (Task 2).
- Produces:
  - `KidFigure(props: { name: string; height: number; color: string; hair: string; unit: number; highlight?: boolean; locked?: boolean })`. `locked` draws the pool floor tile plus a check icon, so it isn't shown by color only.
  - `BubbleGame(props: GameProps)`. Five kids are laid out like `SortScene`. The compared pair is raised and outlined. A `ChoiceBar` shows `Swap` / `Keep` mid-pass and `Another pass` / `Done!` at pass end. The hinted choice is marked when `hint` is set, which only happens in a practice round. Kids swap places with `Mover`.
  - `Lesson.Game?: React.ComponentType<GameProps>`
- LessonScreen flow (§6.1): mode `'learn' | 'play' | 'quiz'`. In learn mode, under "How it works" and the speed panel (Task 8), lessons with a `Game` show a "Your turn: play it" `InkButton` that opens play mode. Clearing calls `markCleared(id)`, toasts `+30 XP for clearing with no mistakes` the first time, and shows a "Take the check" button that opens the quiz. "Watch it again" returns to learn mode, scrolled to the top, with the player reset to step 1. Lessons without a `Game` keep today's learn → quiz flow. `firstTime` = `!progress.stops[id]?.cleared`. Leaving and re-entering play starts a fresh session.
- [ ] **Step 1:** Extract `KidFigure` from `SortScene`. Run `npx tsc --noEmit`, and open Photo Day on web (`npm run web`) to confirm the scene looks unchanged.
- [ ] **Step 2:** Build `BubbleGame` and wire it into `LessonScreen`.
- [ ] **Step 3: Verify by playing on web at 360px and 720px widths:**
  - (a) A clean round clears, awards 30 XP once and shows 3 stars after a perfect quiz.
  - (b) A wrong tap shows the exact copy and a fresh line.
  - (c) Three failed rounds offer "Watch it again" and "Practice with hints", and the practice round highlights the right choice and doesn't clear.
  - (d) Rapid double-taps on Swap apply only one move.
  - (e) All buttons are at least 44pt and nothing scrolls sideways at 360px.
- [ ] **Step 4:** Run `npx jest` and `npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: playable Photo Day and watch-play-check lesson flow`.

### Task 8: Speed panel for Photo Day and Locker Hall

**Files:**
- Create: `src/components/SpeedPanel.tsx`
- Modify: `src/lessons.ts` (`speed` for `sort` and `binary`), `src/screens/LessonScreen.tsx` (render the panel between "How it works" and the play button)

**Interfaces:**
- Consumes: `Growth`, `steps`, `BIG_O_LABEL`, `raceBars` (Task 1).
- Produces:
  - `type SpeedCase = { growth: Growth; plain: string }`
  - `type SpeedInfo = { best: SpeedCase; average: SpeedCase; worst: SpeedCase; space: string; stable?: boolean; example: string; race: { label: string; growth: Growth }[] }`
  - `Lesson.speed?: SpeedInfo`
  - `SpeedPanel(props: { speed: SpeedInfo; accent: string })`. It has three case rows (label, Big O chip, plain sentence), a space line and a stable line (sorts only), and the example sentence. The mini race has n chips `10`, `100`, `1,000`, `1,000,000` (default 10) and one bar per runner with its step count printed (for example "1,000,000 steps"). Bars animate width on change, or jump under reduced motion.
- Content (exact):
  - `sort`:
    - best `n`: "Already in order: one pass with no swaps, then done."
    - average `n2`: "A jumbled line: every kid gets compared with almost every other kid."
    - worst `n2`: "Tallest to shortest: every comparison is a swap."
    - space: "O(1) extra: kids just trade places in the line."
    - stable: true
    - example: "1,000 kids in the worst case: about 500,000 comparisons."
    - race: `[{label:'Bubble sort', growth:'n2'}, {label:'Walking the line once', growth:'n'}]`
  - `binary`:
    - best `o1`: "Lucky: the very first middle locker is the one."
    - average `logn`: "Each peek throws away half, so it's a handful of peeks."
    - worst `logn`: "Even when it's not there, you run out of halves fast."
    - space: "O(1) extra: just remember lo and hi."
    - example: "1,000,000 lockers: about 20 peeks."
    - race: `[{label:'Binary search', growth:'logn'}, {label:'Checking every locker', growth:'n'}]`
- [ ] **Step 1:** Implement the panel and content.
- [ ] **Step 2: Verify on web:** for `binary` at n = 1,000,000 the bars read "20 steps" and "1,000,000 steps". For `sort` at n = 10 they read "100" and "10". Labels wrap cleanly at 360px.
- [ ] **Step 3:** Run `npx tsc --noEmit`. Expected: no errors.
- [ ] **Step 4:** Commit: `feat: speed panel with mini race on sort and search stops`.

### Task 9: Town overview, neighborhood maps and padlock state

**Files:**
- Create: `src/screens/TownScreen.tsx`, `src/screens/HoodScreen.tsx`
- Delete: `src/screens/HomeScreen.tsx` (its road map moves to `HoodScreen`, and its header and level card move to `TownScreen`)
- Modify: `App.tsx`, `README.md` (remove the "Coming soon" stop list, describe neighborhoods)

**Interfaces:**
- Consumes: `HOODS`, `STOPS`, `stopsIn`, `isBuilt`, `nextSuggested`, `bonusOpen` (Task 3), `useAccess` (Task 3), `useProgress` (Task 2), `LESSONS`.
- Produces: `TownScreen(props: { onOpenHood(id: HoodId): void; onOpenStop(id: string): void })` and `HoodScreen(props: { hood: HoodId; onOpenStop(id: string): void; onBack(): void })`. In `App.tsx`, nav state is `{ screen: 'town' } | { screen: 'hood'; hood: HoodId } | { screen: 'lesson'; id: string; from: HoodId | 'town' }`. Back from a lesson returns to where it was opened.
- **TownScreen:**
  - Bit header and the level/XP card, as today. The "stops visited" line becomes "N of 30 stops cleared".
  - A "Next stop" card that opens `nextSuggested` directly.
  - One `InkCard` per hood in `HOODS` order with its name, blurb, stars earned / possible (built stops only) and cleared count.
  - A hood with **no built stops** renders as a "Coming soon" construction site: striped tape band, "Coming soon" chip, stops listed greyed, not pressable, `accessibilityState.disabled`.
  - Bonus Island renders locked with "Clear all 30 stops to sail here" until `bonusOpen`.
- **HoodScreen:**
  - The existing winding road and StopBadge, for that hood's stops in catalog order.
  - Built stops are pressable cards as today.
  - Unbuilt stops are greyed cards with a "Coming soon" chip, not pressable.
  - When `!isUnlocked(id)`, the card shows a `lock` icon and the label "Locked" (gate is off this sprint, so verify by temporarily flipping `GATE_ON`, not by shipping it on).
  - The next-stop badge bob stays.
- [ ] **Step 1:** Build both screens and the navigation.
- [ ] **Step 2: Verify on web at 360px and 720px:**
  - (a) Town shows 8 hoods. Downtown, Sorting Street, Station Square and Graph Hills are open. Racetrack, Tree District and Puzzle Park show Coming soon. Bonus Island is locked.
  - (b) Downtown shows Locker Hall built and 5 greyed stops.
  - (c) Next stop opens the first uncleared built stop.
  - (d) Back from a lesson returns to the screen it came from.
  - (e) With `GATE_ON = true` locally, Hash Hotel-and-later built stops (for example Photo Day) show the padlock and Locker Hall doesn't. Revert to `false`.
  - (f) An existing v1 save (set `localStorage['algoville.progress.v1']` to `{"xp":70,"lessons":{"stack":{"watched":true,"best":3}}}` before load) shows 70 XP and 3 stars on Pancake Diner.
- [ ] **Step 3:** Run `npx jest` and `npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 4:** Commit: `feat: town overview and neighborhood maps with coming-soon sites`.

### Task 10: Docs and sprint verification

**Files:**
- Modify: `DEVELOPING.md` ("How it's built" tree and "Adding a new stop": add the catalog entry, rules module with tests, Game component, optional speed info and free flag)

- [ ] **Step 1:** Update `DEVELOPING.md` to match the new structure.
- [ ] **Step 2:** Run `npx jest`. Expected: all suites pass.
- [ ] **Step 3:** Run `npx tsc --noEmit`. Expected: no output.
- [ ] **Step 4:** Run `npx expo export --platform web`. Expected: `dist/` is written with no errors.
- [ ] **Step 5:** Run `npx expo export --platform android --platform ios --output-dir /tmp/native-check`. Expected: both bundles compile.
- [ ] **Step 6:** Take Playwright screenshots of the town, Downtown, the Photo Day mistake card and the cleared card at 390×844 (deviceScaleFactor 2). Attach them to the sprint note.
- [ ] **Step 7:** Confirm the "Web hosting" and "Branches" sections of `DEVELOPING.md` match the `develop` → `main` flow.
- [ ] **Step 8:** Commit: `docs: developing guide for games, catalog, access gate and release builds`.
- [ ] **Step 9:** Open one PR for the whole sprint into `develop`. Releasing to `main` (which builds the web preview) happens only with John's go-ahead.
