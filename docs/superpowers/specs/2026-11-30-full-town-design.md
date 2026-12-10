# Algoville: the full town (15 data structures, 15 algorithms)

Status: approved by John 2026-12-01 · paid access added 2026-12-01 (§11)

## 1. Intent

Algoville is a cartoon town where each stop teaches one data structure or algorithm through an everyday scenario. Today it has six watch-and-quiz stops. This design grows it into a complete game that a **first-year computer science student** can work through alongside an intro course (CS1 into data structures), and come out able to explain, trace by hand, and compare the cost of the 30 core topics.

Why it matters: the original goal is an app that is "beautiful, engaging, easy to follow" and works on web, Android and iOS. John chose custom games for every stop because "we want the users to be engaged and have fun while learning". Engagement is the point, not just coverage.

## 2. Goals, non-goals, anti-goals

**Goals**
- 15 data structures and 15 algorithms in the main town, plus a Big O Racetrack intro stop and a 4-stop bonus district.
- Every stop is **watch, then play**: Bit acts out the idea as a story, then the student plays a mini-game where they perform the structure or algorithm themselves.
- The student must clear a round **with no mistakes** to complete the stop. A mistake is explained, then the round restarts.
- Every **sort and search** stop explains Big O: best, average and worst case in plain words, with a visual race against algorithms already seen.
- Each stop has its own **custom mini-game mechanic** (John chose this over a shared "make the next move" engine).
- Work is split into sprints. Each sprint ends with a playable web build.

**Non-goals**
- Interview-prep topics in the main town (sliding window and union-find only appear as bonuses).
- Writing or running real code inside the app. Code appears as a mapping ("hook to the next car" → `next` pointer), not as an editor.
- Leaderboards or multiplayer. Progress stays on the device unless the purchase choice in §11 needs accounts.
- Sound and music (can be a later sprint).

**Anti-goals (would make this a failure even if it works)**
- Games that can be won by guessing or tapping fast, without understanding the rule.
- A mistake that feels like punishment: no lockouts, no lost stars, no timers that end the round.
- 30 stops that feel the same. If two mini-games feel like the same game with new art, that's a miss.
- Losing the current look: thick ink outlines, sticker shadows, Bagel Fat One and Atkinson Hyperlegible, marigold, plum, tomato and teal (see `DEVELOPING.md`, "Design notes").
- Losing existing players' progress when the save format changes.

## 3. Constraints

- Expo SDK 58, React Native 0.88, react-native-svg, react-native-web. One codebase for web, Android and iOS. Follow `AGENTS.md`: use `npx expo install`, and check the versioned Expo docs before touching an Expo API.
- Today's app has no tests and no router. `App.tsx` switches between two screens with state, even though `AGENTS.md` asks for Expo Router.
- Animation today: `Mover` springs actors between per-step positions. It is non-interactive (`pointerEvents="none"`), so play mode needs its own touch layer.
- There is no gesture library yet. Drag-and-drop games need one (see §8).
- Must work with touch and mouse, at phone width (about 360px) up to desktop (720px column), and with reduced-motion settings.
- Web build deploys to GitHub Pages on every push to `main` (`.github/workflows/pages.yml`).
- **Android and iOS are in scope.** The original ask was "available online and in android and iOS". Store release happens in the last sprint, but native can't wait until then (see §10).
- **Accessibility floor, built into the sprint 1 kit** *(design call)*:
  - Every drag interaction has a tap-tap alternative (tap the item, then tap the slot). This also gives keyboard play on web.
  - Color is never the only signal. States also differ by icon, outline or label, so the games work for color-blind players.
  - Tap targets are at least 44pt.
  - Every game announces the current instruction and the result of each move through an accessibility live region.
  - Full screen-reader play of every game is a goal for the polish sprint, not a gate for each sprint.

## 4. Approaches considered

| | Approach | Trade-off |
|---|---|---|
| 1 | **One shared engine.** Play mode reuses each stop's animation steps as the answer key, and the student picks the next move. | Cheapest per stop and very consistent, but every game feels like "make the next move". |
| 2 | **A custom mini-game for every stop.** ✅ *Chosen by John* | The most fun and variety. About three times the work per stop, and more risk of rules drifting between 35 separate games. |
| 3 | Shared engine plus a few showpiece games. | A middle ground, extendable later. |

**Chosen: approach 2**, because engagement is the priority. To limit drift without making the games feel alike, the games share a thin **game shell** (round flow, mistakes, restarts, stars and hint wording) and a kit of reusable interaction parts (tap targets, drag-to-slot, a choice bar). Each stop still has its own mechanic, rules and art.

## 5. The town

### 5.1 Lineup and neighborhoods

The 30 stops are grouped into neighborhoods in roughly the order a first-year course teaches them. ★ = exists today and gets a game added. DS = data structure, AL = algorithm.

**0. Big O Racetrack** (intro, not counted in the 30)

**1. Downtown: arrays and searching**
| Stop | Kind | Topic | Everyday picture |
|---|---|---|---|
| Egg Market | DS | Array | An egg carton with numbered slots |
| Bus Depot | DS | Dynamic array | A bus that swaps for a bigger bus when full |
| Theater | DS | 2D grid | A seating chart: row and seat |
| Mail Street | AL | Linear search | Checking mailboxes one by one |
| Locker Hall ★ | AL | Binary search | Peek in the middle, ignore half |
| Hash Hotel | DS | Hash table | A front desk machine turns a name into a room number |

**2. Sorting Street**
| Photo Day ★ | AL | Bubble sort | Neighbors swap by height |
| Fruit Stand | AL | Selection sort | Picking the smallest fruit each round |
| Card Table | AL | Insertion sort | Sorting a hand of cards |
| Clock Tower | AL | Recursion | Towers of Hanoi, with helpers handing off smaller jobs |
| Mail Room | AL | Merge sort | Splitting piles, then merging two sorted piles |
| Gym Class | AL | Quicksort | A pivot kid splits the line into shorter and taller |

**3. Station Square: chains, piles and lines**
| Train Yard ★ | DS | Linked list | Cars that only know the car behind |
| Metro Line | DS | Doubly linked list | A two-way train |
| Pancake Diner ★ | DS | Stack | The last plate on is the first served |
| Corner Café ★ | DS | Queue | First in line, first served |
| Sushi Bar | DS | Circular queue | A conveyor belt with a fixed number of plates |
| Ferry Dock | DS | Deque | A ferry that loads and unloads at both ends |

**4. Tree District**
| Tree House | DS | Binary tree | Rooms with at most two ladders down |
| Tree House Tours | AL | Tree traversals | Touring rooms in pre-order, in-order and post-order |
| Library | DS | Binary search tree | Books go left if earlier in the alphabet, right if later |
| Heap Harbor | DS | Heap / priority queue | Ships dock by urgency |
| Word Garden | DS | Trie | Words grow letter by letter on shared branches |

**5. Graph Hills**
| Roads Office | DS | Graph | Building the town road map: who connects to whom |
| City Map ★ | AL | BFS | Ripples spread from home, one ring at a time |
| Hedge Maze | AL | DFS | An explorer with a ball of string goes deep, then backs up |
| Bus Routes | AL | Dijkstra | Finding the cheapest trip when tickets cost different amounts |
| Road Crew | AL | Minimum spanning tree | Connecting every house with the least road |

**6. Puzzle Park**
| Frog Stairs | AL | Dynamic programming | A frog counts ways up the stairs with a notebook |
| Scarecrow Field | AL | Backtracking | Placing scarecrows that can't see each other, backing up from dead ends |

Count: DS = array, dynamic array, 2D grid, hash table, linked list, doubly linked list, stack, queue, circular queue, deque, binary tree, BST, heap, trie, graph = **15**. AL = linear search, binary search, bubble, selection, insertion, recursion, merge, quick, tree traversals, BFS, DFS, Dijkstra, MST, DP, backtracking = **15**.

Note: today the City Map stop counts as both graph and BFS. In the new town, City Map is the BFS stop, and the graph data structure gets its own stop, the Roads Office.

**7. Bonus Island** (opens once all 30 main stops are cleared)
| Club Door | DS | Set | A bouncer turns away anyone already on the list |
| Seesaw Park | DS | AVL tree | A seesaw tree that tips and must be rotated level |
| Friendship Clubs | DS | Union-find | Every kid points toward their club leader, and clubs merge |
| Parade Window | AL | Sliding window | A window frame slides along the parade to find the best stretch |

### 5.2 Map

- The home screen becomes a **town overview** with one card per neighborhood (name, illustration, stars earned of total, cleared count). Tapping a card opens that **neighborhood map**: the existing winding road, but only with that neighborhood's 2 to 6 stops.
- All main neighborhoods are open from the start. A "suggested next stop" sign points to the first uncleared stop in course order. The Racetrack is suggested first.
- Bonus Island shows as locked, with "Clear all 30 stops to sail here".
- The level and XP card stays on the overview.
- Neighborhoods that haven't shipped yet appear on the overview as "Coming soon" construction sites (a signpost with the neighborhood name and its stops greyed out). They aren't tappable. This sets expectations for later updates.

## 6. How every stop works

### 6.1 Stop flow

1. **Watch.** The cartoon scene plays step by step with Bit's captions, as today (play, pause, step, speed).
2. **How it works.** The explanation, the "town word → computer word" mapping, the cost table, and "where you'll see it", as today.
3. **Speed panel** (sort and search stops; see §7).
4. **Play.** The stop's mini-game (§6.2).
5. **Check.** The existing three-question quiz stays as a short final check.

### 6.2 Play rules (the game shell)

- A **round** is one complete run of the mini-game on fresh, randomly generated values. Rounds are generated so that the rule matters: no already-sorted lines, a target that isn't in the first slot, and so on.
- Every student action is checked against the real algorithm or structure the moment it happens.
- **Mistake:** the round pauses. The wrong move is shown, and Bit explains in one sentence which rule it broke ("Kiwi is shorter than Mango, so they're already in order. No swap needed."). Then the round **restarts with new values**. The mistake counter is shown, but nothing is taken away.
- **Clear:** a full round with zero mistakes completes the stop.
- **Help:** after 3 failed rounds in a row, Bit offers "Watch it again?" (jumps back to the scene) and turns on a gentle highlight of the next legal move for one practice round. A practice round doesn't count toward clearing.
- **First round is guided:** the very first round at each stop shows a one-line instruction and highlights what's tappable. That doesn't count as help.
- Round size grows: a first round is small (4 to 5 items), and later rounds after a clear can be replayed at a bigger size for fun.

### 6.3 Stars and XP

*(Design call, open to John's correction.)*
- ⭐ Watched the scene (+20 XP)
- ⭐ Cleared the play round with no mistakes (+30 XP)
- ⭐ All quiz questions right (+10 XP per new correct answer, as today)

Existing saved progress (`algoville.progress.v1`) is migrated to v2: watched status, best quiz score and XP carry over, and "cleared" starts empty. Today's scheme gives stars differently (watched, then quiz score of at least total−1, then a perfect quiz), so a straight recount could lower someone's stars. **No player ever sees fewer stars than they had.** The migration stores each stop's v1 star count as `legacyStars`, and the stop shows `max(legacyStars, new stars)` until the new count catches up.

## 7. Big O

### 7.1 Big O Racetrack (intro stop)

- **Watch:** four runners race on a track whose length is the number of items, n. They are named after their growth: Flash O(1) teleports, Halver O(log n) jumps half the remaining distance, Walker O(n) takes one step per item, and Doubler O(n²) runs back to the start after every item. At n = 10 the race is close. At n = 1,000 the difference is huge.
- **Play:** the student is shown a task ("find a word in a sorted dictionary", "grab egg 7", "check every mailbox", "compare every pair of kids") and drags it onto the runner whose speed matches. Then they predict the finishing order for a new n. All must be right.

### 7.2 Speed panel (every sort and search stop)

- Best, average and worst case as Big O plus a plain sentence and a concrete number ("1,000,000 lockers: about 20 peeks").
- Extra space, and for sorts, whether the order of equal items is kept ("stable").
- A **mini race** using the Racetrack runners: this stop's algorithm against one or two already-seen algorithms, with a slider for n. For example, insertion sort vs. merge sort, and binary vs. linear search.
- The bubble sort and binary search stops get the panel added too.

Other data structure stops keep their existing cost table (for example push O(1), find O(n)).

## 8. The mini-games

Each game names its mechanic, what a round looks like, and what counts as a mistake. These are the intended designs. The builder can adjust details (sizes, art, exact wording) as long as the mechanic and the mistake rule stay.

**Downtown**
- **Array, Egg Market.** Orders come in: "egg in slot 5", and the student taps it right away (instant access). Then "squeeze a new egg into slot 2": the student must slide eggs one slot right, starting from the end, before placing it. *Mistake:* tapping the wrong index, or shifting in an order that would crush an egg.
- **Dynamic array, Bus Depot.** Passengers board a bus with fixed seats. When it's full, the student picks the next bus size and moves passengers over one by one. A copy counter shows total moves. *Mistake:* picking "one seat bigger" when doubling is the rule, or boarding before the bus is swapped.
- **2D grid, Theater.** Guests hold tickets ("row 3, seat 5"), and the student seats them. Later tickets show a single number, and the student converts it with rows × width + seat. *Mistake:* the wrong seat (row and column swapped is called out specifically).
- **Linear search, Mail Street.** Find the letter for a name. The student opens mailboxes in order and must stop as soon as it's found, or reach the end and declare "not here". *Mistake:* skipping a box, continuing past a find, or declaring "not here" early.
- **Binary search, Locker Hall ★.** The student taps the middle locker of the remaining range, then chooses "go left" or "go right" from the clue. *Mistake:* not picking the middle, or picking the wrong half.
- **Hash table, Hash Hotel.** A guest arrives, and the student runs the front-desk machine (letters → number → number mod rooms, shown step by step) and walks them to the room. Collisions go on bunk beds in the same room (chaining). Later, "find guest X" in one lookup. *Mistake:* the wrong room, or searching other rooms for a guest.

**Sorting Street**
- **Bubble sort, Photo Day ★.** The highlighted pair walks down the line, and the student taps "swap" or "keep". The student also says when a pass had no swaps ("done!"). *Mistake:* a wrong swap or keep, or calling done too early or too late.
- **Selection sort, Fruit Stand.** The student scans the unsorted crates and taps the lightest fruit, which slides to the front of the unsorted part. *Mistake:* tapping one that isn't the smallest remaining.
- **Insertion sort, Card Table.** A new card is dealt, and the student drags it into its place in the sorted hand. The cards it passes shift over. *Mistake:* the wrong slot.
- **Recursion, Clock Tower.** Towers of Hanoi with 3, then 4 discs. A side panel shows helpers handing off "move the top 2" jobs (the call stack), which stack up and pop as they finish. *Mistake:* a big disc on a small one, or a move that isn't on the shortest (2ⁿ−1) solution, with Bit naming which helper's job it broke.
- **Merge sort, Mail Room.** The student splits piles in half down to single letters, then merges by repeatedly tapping the smaller of the two top letters. *Mistake:* splitting unevenly, or taking the larger top.
- **Quicksort, Gym Class.** A pivot kid steps out, and the student sends each other kid left (shorter) or right (taller). Then the pivot takes its final spot, and the student picks the next group to work on. *Mistake:* the wrong side, or placing the pivot wrong.

**Station Square**
- **Linked list, Train Yard ★.** Insert or remove cars by moving couplings. Order matters: hook the new car to the next car before unhooking. If the student unhooks first, the back of the train rolls away. *Mistake:* losing cars, or hooking to the wrong car.
- **Doubly linked list, Metro Line.** Same idea, with forward and backward couplings. Inserting means fixing 4 hooks in a safe order. *Mistake:* a lost car, or a one-way-only connection left behind.
- **Stack, Pancake Diner ★.** A ticket shows the order customers will want flavors. Plates arrive one at a time, and the student chooses "stack it" or "serve top". *Mistake:* reaching under the top, or serving a flavor nobody ordered yet.
- **Queue, Corner Café ★.** Customers arrive and get served. Some try to cut in, and the student must send them to the back. The student serves the front. *Mistake:* serving anyone but the front, or letting a cutter in.
- **Circular queue, Sushi Bar.** A belt with 8 spots and two arrows, front (next plate eaten) and back (next empty spot). The student moves the arrows as the chef adds and customers take plates, and the arrows wrap around. The chef must refuse when the belt is full. *Mistake:* overwriting an uneaten plate, a wrong arrow move, or failing to wrap.
- **Deque, Ferry Dock.** Instructions say which end to load or unload ("truck leaves from the back"). Then a puzzle: reach a target order using both ends. *Mistake:* the wrong end.

**Tree District**
- **Binary tree, Tree House.** Build the tree house: add each new room to the first open ladder spot, level by level. Then answer quick taps: "tap the root", "tap all leaves", "how tall is it?" *Mistake:* the wrong spot, or a wrong tap.
- **Tree traversals, Tree House Tours.** A tour type is announced (pre, in or post-order), and the student taps rooms in the order the guide visits them. The visual trick: a little flag on the left, bottom or right of each room shows when it counts. *Mistake:* a room out of order.
- **Binary search tree, Library.** A new book arrives at the top shelf, and the student sends it left or right at each fork until it finds an empty spot. Later, find a book the same way. *Mistake:* the wrong direction.
- **Heap, Heap Harbor.** A new ship joins at the bottom, and the student swaps it up while it is more urgent than its parent. When the most urgent ship docks, the last ship moves to the top and the student swaps it down with the more urgent child. *Mistake:* an unnecessary swap, the wrong child, or stopping too early.
- **Trie, Word Garden.** Plant words letter by letter, reusing branches that already exist. Then autocomplete: given "ca", tap every word that grows from it. *Mistake:* a duplicate branch, or a missed or extra word.

**Graph Hills**
- **Graph, Roads Office.** The student is given a "who connects to whom" list and draws the roads by dragging between houses. Then the reverse: read the map and fill in the list. Later, one-way streets (directed). *Mistake:* a missing or extra road, or the wrong direction.
- **BFS, City Map ★.** The ripple grows one ring at a time, and the student taps every house in the next ring (the queue is shown at the side). *Mistake:* tapping a house two rings out, or missing one.
- **DFS, Hedge Maze.** The explorer goes down hallways (rule: try the leftmost unvisited first) with the string trail as the stack, and backs up from dead ends. The student chooses each move. *Mistake:* breaking the "leftmost first" rule, revisiting, or backing up when there was still an unexplored hallway.
- **Dijkstra, Bus Routes.** Each stop shows its best-known fare. The student taps the unvisited stop with the lowest fare, then updates neighbors whose fare drops. *Mistake:* picking a stop that isn't the cheapest, or a wrong or missed update.
- **Minimum spanning tree, Road Crew.** Roads are listed by cost. The student builds the cheapest one that doesn't make a loop, or skips it if it would (Kruskal). *Mistake:* building a loop, or skipping a valid cheap road.

**Puzzle Park**
- **Dynamic programming, Frog Stairs.** First, watch the "count every path" recursion tree explode. Then the student fills the notebook bottom-up: ways(n) = ways(n−1) + ways(n−2), tapping which earlier pages to add. *Mistake:* the wrong pages or the wrong sum.
- **Backtracking, Scarecrow Field.** Place 4 scarecrows on a 4×4 field, one per row, so none share a row, column or diagonal. When a row has no safe spot, the student must back up and move the previous one. *Mistake:* an unsafe placement, or backing up when a safe spot still exists.

**Bonus Island**
- **Set, Club Door.** Names arrive, and the student lets new ones in and turns away duplicates. Then two clubs merge (union) and find shared members (intersection). *Mistake:* a duplicate admitted, or a wrong union or intersection member.
- **AVL tree, Seesaw Park.** After an insert, a node tips. The student picks the fix: rotate left, right, left-right or right-left. *Mistake:* the wrong rotation.
- **Union-find, Friendship Clubs.** "Are Ana and Ben in the same club?": follow pointers to each leader and compare. "Merge clubs": point one leader at the other. Bonus: flatten the path while walking. *Mistake:* the wrong leader, or merging non-leaders.
- **Sliding window, Parade Window.** Find the best 3 floats in a row. The student slides the frame by adding the entering float and dropping the leaving one, instead of re-adding all three. *Mistake:* the wrong running total, or a wrong best.

## 9. What the builder decides

- Code structure. Suggested: each stop as a folder with `steps`, `Scene`, `Game` and `content`, and a shared `game/` kit (round state machine, mistake overlay, tap target, drag-to-slot, choice bar, seeded random round generator).
- The gesture library for drag games. Prefer what Expo SDK 58 recommends (likely `react-native-gesture-handler` + `react-native-reanimated`, added with `npx expo install`). It must work on web.
- Whether to move to Expo Router now that there are neighborhood screens. `AGENTS.md` asks for it, and this is a natural moment.
- Tests: game rules (move validation and round generation) should be pure functions with unit tests, because 35 games with "no mistakes allowed" can't afford a wrong answer key.
- Art, exact copy, round sizes and timings within the current visual style.

## 10. Delivery in sprints

John, 2026-12-01: "there is no rush to finish the whole thing … we are focusing on the quality not the quantity". March 2027 stays the target, but quality gates the launch date, not the other way round.

### Shipping cadence (John, 2026-12-01: keep GitHub compute costs down)

Branch flow (John's proposal):
- **`develop`** is the build branch. It mirrors `main`, and every feature or sprint PR merges into it. **No GitHub workflow runs on `develop`.**
- **`main`** is the release branch. When a bundle of features is ready (a sprint end worth showing, or a store release), `develop` merges into `main` in one PR. That push to `main` triggers the web build on GitHub Pages (`.github/workflows/pages.yml`: `push` to `main` plus manual runs only).
- Every check runs **locally** before a PR (unit tests, type check, web and native export). No CI workflow is added on `develop` or on pull requests.
- Guard: workflows must only list `main` (or manual dispatch) as triggers. A workflow that triggers on `develop`, on every branch, or on `pull_request` needs John's OK first. Recommended for John (GitHub Settings → Branches): protect `main` so it only changes through a PR from `develop`.
- Store builds go through EAS, which runs on Expo's servers, not GitHub compute, and only at release points.

### Design approval before building (John, 2026-12-01)

Before any screen or flow is built, John sees and approves mockups of the screens and the app and user workflows. Each sprint starts with a design review step. Code for UI starts only after approval. Changes requested at that review go into the mockups first.

Sprint 1 screens and flow ([mockups](https://claude.ai/artifact/CDQYNDzgGCofZyUBkYrBAR)) were approved by John on 2026-12-01, with no changes requested.

### New features (John, 2026-12-01)

Any feature added anywhere in the app from now on starts with a grill-me session with John, so its goals are clear before design. The approved sprint 1 scope above is not re-grilled.

Every sprint ends with a playable build that can be released to `main`, and a short note of what changed. Each sprint also checks native: `npx expo export --platform android,ios` must compile. From the paid-access sprint on, the new stops are tried in a **development build** on a phone, because purchases don't work in Expo Go.

### One road, two launch exits

Both launch options share the same first four sprints, so the choice can wait until the checkpoint after sprint 4.

| Sprint | Scope | New games |
|---|---|---|
| 1. Foundations | Game shell and interaction kit (with the accessibility floor), town overview and neighborhood maps with "Coming soon" sites, progress v2 and migration, speed panel, unit tests. **Access gate stub**: every stop knows if it is free, and a `useAccess()` hook answers "unlocked" for now. Pilot: Photo Day (bubble sort) game and speed panel. | 1 |
| 2. Racetrack + existing stops | Big O Racetrack. Games for Locker Hall, Pancake Diner, Corner Café, Train Yard and City Map. | 6 |
| 3. Downtown | Egg Market, Bus Depot, Theater, Mail Street, Hash Hotel | 5 |
| 4. Paid access | See §11.4. | — |
| **Checkpoint** | Play everything built so far. Choose Exit A or Exit B. | |
| **Exit A** · 5A. Polish and ship | Playtest and tune, accessibility pass, real devices, store listings, submission. **v1.0 = Racetrack + 11 stops** (all of Downtown, plus Photo Day, Pancake Diner, Corner Café, Train Yard and City Map). Earliest, around mid-February. | — |
| **Exit B** · 5B. Sorting Street | Fruit Stand, Card Table, Clock Tower, Mail Room, Gym Class | 5 |
| 6B. Polish and ship | Same as 5A. **v1.0 = Racetrack + 16 stops.** Around March. | — |

With Exit A, Sorting Street becomes update 1.1, and every later update moves down one.

### Updates after launch

| Update | Scope | New games |
|---|---|---|
| Sorting Street (Exit A only) | Fruit Stand, Card Table, Clock Tower, Mail Room, Gym Class | 5 |
| Station Square | Metro Line, Sushi Bar, Ferry Dock | 3 |
| Tree District | Tree House, Tree House Tours, Library, Heap Harbor, Word Garden | 5 |
| Graph Hills | Roads Office, Hedge Maze, Bus Routes, Road Crew | 4 |
| Puzzle Park + Bonus Island | Frog Stairs, Scarecrow Field, Club Door, Seesaw Park, Friendship Clubs, Parade Window, end-of-game celebration | 6 |

Each update gets its own plan when its turn comes.

## 11. Paid access

### 11.1 What John asked for

Algoville is a paid app. Players can explore the first 5 stops for free, then pay to unlock the rest.

### 11.2 Free and paid stops *(design call)*

- **Free:** the Big O Racetrack (the intro, not counted as a stop) plus the first five stops in course order: Egg Market, Bus Depot, Theater, Mail Street and Locker Hall. That is all of Downtown except Hash Hotel. A free player sees the whole watch, then play, then Big O loop several times before being asked to pay.
- **Paid:** everything else, starting at Hash Hotel, including every future update.
- **Locked stops stay visible.** The map shows them with a small padlock. Tapping one opens the stop's title, hook and a short looping preview of its scene, then the unlock offer. Players see what they'd get.
- **Purchase (confirmed by John, 2026-12-01):** one payment, "Unlock the whole town", which includes all future updates and neighborhoods. It is a non-consumable, one-time in-app purchase, not a subscription.
- **No pressure tactics:** no countdown timers, no nagging pop-ups mid-lesson. The offer appears only when a player taps a locked stop, or once as a friendly card after clearing the 5th free stop.
- Free stops keep full stars and XP. Progress on free stops is never lost by not paying.

### 11.3 How hard it is

**Overall: medium. About one focused sprint, plus store setup that John has to do.** It touches little of the existing code, because the game doesn't need to know about money. It only asks "is this stop unlocked?"

| Part | Difficulty | Notes |
|---|---|---|
| Access gate in the app (locked map state, preview, paywall screen) | Low | A `free` flag per stop and one `useAccess()` hook. Stubbed in sprint 1, so stops are built gate-aware from day one. |
| iOS and Android purchases | Medium | Use **RevenueCat** (`react-native-purchases`), which officially supports Expo and handles App Store and Google Play receipts, restores and refunds. Free tier until a revenue threshold, then a small percentage. Alternative: `expo-iap` with no third party, but receipt checking and refunds become ours to build. |
| Development builds | Medium | Store purchases don't run in Expo Go. From sprint 4 the app is tested through EAS development builds. This is a workflow change, not code. |
| Restore purchases | Low | Required by Apple. One button on the paywall and in settings. RevenueCat provides it. |
| Store setup | Medium, **John's side** | Apple Developer account ($99/yr) and Google Play developer account (one-time $25). In-app product created in both stores, paid-apps agreements, tax and banking forms, sandbox test accounts. Apple and Google take 15% under their small-business programs. |
| Policies | Low | A privacy policy and terms page (can be a page on the website). A support email. |
| Web purchases | **Depends on §11.5** | Low if the web stays a free demo. Medium to high if people can pay on the web: needs Stripe through RevenueCat Web Billing and **player accounts** so a web purchase unlocks the phone apps too. That's sign-in (and Apple then requires Sign in with Apple), account deletion, and probably progress sync. Roughly one more sprint. |
| Store rules | Watch | Apple and Google require their own in-app purchase for unlocking app content. Since 2025, US iOS apps may also link out to a web checkout, but rules differ by country, so v1 should use in-app purchase only. |
| Security | Accept | On the web, a determined person could bypass a client-side lock. For a low-priced learning app this is a normal accepted risk. Native store receipts are checked by RevenueCat. |

### 11.4 Where it lands

- **Sprint 1** adds the access gate stub (free flags, `useAccess()` always unlocked, padlock and preview UI behind a flag). This costs about a day and means no stop has to be reworked later.
- **Sprint 4** is the paid-access sprint: RevenueCat, the paywall screen, restore, development builds, sandbox purchases on both platforms, policy pages and the web behaviour from §11.5. It comes after Downtown because the free-to-paid boundary (Locker Hall → Hash Hotel) must exist to test, and it comes before the launch exit so both exits ship paid.
- **John's store setup** has to be done by the start of sprint 4 (about mid-January), because sandbox testing needs real store products.

### 11.5 Open choice: can people pay on the web?

- **Web is a free demo (recommended for v1).** The web version has the free stops, and the locked stops point to the App Store and Google Play. No accounts, no Stripe. A purchase lives in the player's Apple or Google account and restores on their new phones.
- **Pay anywhere.** Web checkout plus accounts, so one purchase unlocks every device. Adds about one sprint before launch, and an account system to maintain.

Sources: [RevenueCat Expo installation](https://www.revenuecat.com/docs/getting-started/installation/expo), [RevenueCat React Native web support](https://www.revenuecat.com/blog/engineering/revenuecat-react-native-sdk-adds-react-native-web-support), [Expo in-app purchases guide](https://docs.expo.dev/guides/in-app-purchases.md), [RevenueCat pricing](https://revenuecat.com/pricing), [Apple US external purchase link update](https://www.macrumors.com/2025/05/01/apple-updates-u-s-app-review-guidelines-epic/).
