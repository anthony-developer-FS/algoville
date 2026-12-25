<p align="center">
  <img src="assets/icon.png" width="120" alt="Bit, the Algoville mascot" />
</p>

<h1 align="center">Algoville</h1>

<p align="center"><b>A little cartoon town where you learn how computers organize and search through information.</b></p>

<p align="center">
  <a href="https://anthony-developer-fs.github.io/algoville/"><b>▶ Play Algoville in your browser</b></a>
</p>

---

Words like "stack", "queue", and "binary search" can sound scary. They're really just clever ways of doing everyday things, like stacking plates, waiting in line, or finding a word in a dictionary.

In Algoville, every idea lives in a place in town. You visit each stop, watch a short animated scene, and see the idea working with things you already know. Then you take a quick challenge to check that it stuck.

No coding experience needed.

<p align="center">
  <img src="docs/preview-home.png" width="560" alt="The Algoville town map" />
</p>

## Meet your guide

**Bit** is a small red blob with an antenna who lives in Algoville. Bit narrates every scene, one step at a time, and cheers you on during the challenges.

## The stops so far

| | Stop | What you'll learn | The everyday picture |
| :-: | --- | --- | --- |
| 🏁 | **Big O Racetrack** | Big O | Four runners race a track: one teleports, one jumps half the way, one walks, one runs back after every step. It shows how the work grows as the list gets longer. |
| 🥚 | **Egg Market** | Arrays | An egg carton with numbered slots, counted from 0. Grab any egg in one reach, but squeezing a new one in means sliding eggs over from the end. |
| 🚌 | **Bus Depot** | Dynamic arrays | A bus with a fixed number of seats. When it fills, a bus twice the size pulls up and everyone moves over, so boarding stays quick on average. |
| 🎭 | **Theater** | 2D grids | A hall of rows and seats. A ticket names the row first, then the seat, or one number counted row by row. |
| 📬 | **Mail Street** | Linear search | Mailboxes with letters in no order. Open them one by one: stop at the letter, or check every box before saying "not here". |
| 🏨 | **Hash Hotel** | Hash tables | A front-desk machine turns a name into a room number. Guests who land on the same room share it on bunk beds, and finding anyone means opening just one room. |
| 🥞 | **Pancake Diner** | Stacks | Plates pile up on the counter, and the last plate added is the first one served. |
| ☕ | **Corner Café** | Queues | A coffee line where whoever arrived first gets served first. Nobody cuts in. |
| 🚂 | **Train Yard** | Linked lists | Train cars that only know which car is hooked behind them. Add or remove a car by changing a hook. |
| 📸 | **Photo Day** | Sorting | Kids line up by height by swapping places with the person next to them. |
| 🔐 | **Locker Hall** | Binary search | A detective finds the right locker by peeking at the middle and ignoring half each time. |
| 🗺️ | **City Map** | Graphs and shortest paths | Ripples spread out from home to find the fewest stops to the bakery. |

<p align="center">
  <img src="docs/preview-train-yard.png" width="300" alt="The Train Yard scene, where a new car is hooked into the train" />
</p>

## How to play

1. **Pick a neighborhood**, then a stop on its road. The town screen has a "next stop" card if you're not sure where to start.
2. **Watch the scene.** Press play, or go one step at a time with the arrow buttons. You can slow it down or speed it up.
3. **Read how it works.** A short explanation shows how the town version matches the real computer term.
4. **Play it yourself.** Every stop has a game where you do the steps by hand. Play until you get one clean round with no mistakes. That clears the stop. Stuck? After a few tries, Bit offers to show the scene again or give you a practice round with hints.
5. **Take the check.** Answer three quick questions to earn XP and up to three stars.

Want more? Most stops also have a short walkthrough, one idea per page, and two quick practice games under "More practice". **Bit's notebook** explains the topic in plain words, and **Show the code** opens a small program in Java, Python or JavaScript that does exactly what the scene showed.

Your progress is saved on your device, so you can come back any time and pick up where you left off.

## Where can I use it?

- **On a computer:** [play it in your browser](https://anthony-developer-fs.github.io/algoville/). Nothing to install.
- **On a phone or tablet:** open the same link in your phone's browser. Android and iPhone apps are on the way.

## Who is it for?

- Students starting their first computer science class
- Self-taught learners getting ready for coding interviews
- Teachers looking for a friendly way to show these ideas in class
- Anyone curious about how apps keep things organized

## The town

Algoville is split into neighborhoods, and each one has its own winding road of stops: Big O Racetrack, Downtown, Sorting Street, Station Square, Tree District, Graph Hills, Puzzle Park, and Bonus Island. Pick a neighborhood on the town screen to see its stops. Stops that are still being built show up as "Coming soon" sites, and Bonus Island opens once you have cleared every stop.

---

### For developers

Algoville is built with Expo and React Native, so one codebase runs on the web, Android, and iOS. Setup, build, and "add a new stop" instructions are in [DEVELOPING.md](DEVELOPING.md).
