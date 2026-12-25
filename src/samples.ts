/**
 * Sample code for every stop: a tiny, runnable program that replays the stop's own scene
 * (same plates, same customers, same lockers) in Java, Python and JavaScript.
 *
 * Keep this file free of imports so `npm run samples` can load it straight into Node and
 * check that every program still prints exactly the `output` shown here.
 * JavaScript samples avoid template literals so they can sit inside these backtick strings.
 */

export const CODE_LANGS = ['java', 'python', 'javascript'] as const;
export type CodeLang = (typeof CODE_LANGS)[number];
export const LANG_LABEL: Record<CodeLang, string> = { java: 'Java', python: 'Python', javascript: 'JavaScript' };
export const DEFAULT_LANG: CodeLang = 'java';

export type Sample = { code: string; output: string };
export type LessonSamples = { file: string; blurb: string } & Record<CodeLang, Sample>;

export const SAMPLES: Record<string, LessonSamples> = {
  racetrack: {
    file: 'Racetrack',
    blurb: 'The four runners as code: count the steps each one takes on a track of 8 items, then 1,000.',
    java: {
      code: `public class Racetrack {
    // Flash, O(1): one jump, however long the track
    static long flash(int n) {
        return 1;
    }

    // Halver, O(log n): each jump covers half of what is left
    static long halver(int n) {
        long steps = 0;
        for (int left = n; left > 1; left = (left + 1) / 2) steps++;
        return steps;
    }

    // Walker, O(n): one step for every item
    static long walker(int n) {
        long steps = 0;
        for (int i = 0; i < n; i++) steps++;
        return steps;
    }

    // Doubler, O(n²): a full trip of n for every item
    static long doubler(int n) {
        long steps = 0;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) steps++;
        return steps;
    }

    public static void main(String[] args) {
        for (int n : new int[] {8, 1000}) {
            System.out.println("n = " + n + ": Flash " + flash(n) + ", Halver " + halver(n)
                + ", Walker " + walker(n) + ", Doubler " + doubler(n));
        }
    }
}`,
      output: `n = 8: Flash 1, Halver 3, Walker 8, Doubler 64
n = 1000: Flash 1, Halver 10, Walker 1000, Doubler 1000000`,
    },
    python: {
      code: `def flash(n):        # O(1): one jump, however long the track
    return 1

def halver(n):       # O(log n): each jump covers half of what is left
    steps, left = 0, n
    while left > 1:
        left = (left + 1) // 2
        steps += 1
    return steps

def walker(n):       # O(n): one step for every item
    steps = 0
    for _ in range(n):
        steps += 1
    return steps

def doubler(n):      # O(n²): a full trip of n for every item
    steps = 0
    for _ in range(n):
        for _ in range(n):
            steps += 1
    return steps

for n in [8, 1000]:
    print(f"n = {n}: Flash {flash(n)}, Halver {halver(n)}, "
          f"Walker {walker(n)}, Doubler {doubler(n)}")`,
      output: `n = 8: Flash 1, Halver 3, Walker 8, Doubler 64
n = 1000: Flash 1, Halver 10, Walker 1000, Doubler 1000000`,
    },
    javascript: {
      code: `// Flash, O(1): one jump, however long the track
function flash(n) {
  return 1;
}

// Halver, O(log n): each jump covers half of what is left
function halver(n) {
  let steps = 0;
  for (let left = n; left > 1; left = Math.ceil(left / 2)) steps++;
  return steps;
}

// Walker, O(n): one step for every item
function walker(n) {
  let steps = 0;
  for (let i = 0; i < n; i++) steps++;
  return steps;
}

// Doubler, O(n²): a full trip of n for every item
function doubler(n) {
  let steps = 0;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) steps++;
  return steps;
}

for (const n of [8, 1000]) {
  console.log("n = " + n + ": Flash " + flash(n) + ", Halver " + halver(n) +
    ", Walker " + walker(n) + ", Doubler " + doubler(n));
}`,
      output: `n = 8: Flash 1, Halver 3, Walker 8, Doubler 64
n = 1000: Flash 1, Halver 10, Walker 1000, Doubler 1000000`,
    },
  },
  'egg-market': {
    file: 'EggMarket',
    blurb: 'Egg Market in code: grab eggs[2], then squeeze Pink into slot 1 by sliding eggs from the end.',
    java: {
      code: `import java.util.Arrays;

public class EggMarket {
    public static void main(String[] args) {
        String[] eggs = {"Brown", "White", "Blue", "Gold", null, null};
        System.out.println("eggs[2] is " + eggs[2]);  // one reach, O(1)
        System.out.println("eggs[0] is " + eggs[0]);

        int count = 4;                         // eggs in the carton
        int slides = 0;
        for (int i = count - 1; i >= 1; i--) { // start from the end
            eggs[i + 1] = eggs[i];             // slide one slot right
            slides++;
        }
        eggs[1] = "Pink";                      // slot 1 is free now
        count++;

        System.out.println("Slides: " + slides);
        System.out.println(Arrays.toString(eggs));
        System.out.println("eggs[3] is now " + eggs[3]);
    }
}`,
      output: `eggs[2] is Blue
eggs[0] is Brown
Slides: 3
[Brown, Pink, White, Blue, Gold, null]
eggs[3] is now Blue`,
    },
    python: {
      code: `eggs = ["Brown", "White", "Blue", "Gold", None, None]
print("eggs[2] is", eggs[2])        # one reach, O(1)
print("eggs[0] is", eggs[0])

count = 4                           # eggs in the carton
slides = 0
for i in range(count - 1, 0, -1):   # start from the end
    eggs[i + 1] = eggs[i]           # slide one slot right
    slides += 1
eggs[1] = "Pink"                    # slot 1 is free now
count += 1

print("Slides:", slides)
print(eggs)
print("eggs[3] is now", eggs[3])`,
      output: `eggs[2] is Blue
eggs[0] is Brown
Slides: 3
['Brown', 'Pink', 'White', 'Blue', 'Gold', None]
eggs[3] is now Blue`,
    },
    javascript: {
      code: `const eggs = ["Brown", "White", "Blue", "Gold", null, null];
console.log("eggs[2] is " + eggs[2]);   // one reach, O(1)
console.log("eggs[0] is " + eggs[0]);

let count = 4;                          // eggs in the carton
let slides = 0;
for (let i = count - 1; i >= 1; i--) {  // start from the end
  eggs[i + 1] = eggs[i];                // slide one slot right
  slides++;
}
eggs[1] = "Pink";                       // slot 1 is free now
count++;

console.log("Slides: " + slides);
console.log(JSON.stringify(eggs));
console.log("eggs[3] is now " + eggs[3]);`,
      output: `eggs[2] is Blue
eggs[0] is Brown
Slides: 3
["Brown","Pink","White","Blue","Gold",null]
eggs[3] is now Blue`,
    },
  },

  'bus-depot': {
    file: 'BusDepot',
    blurb: 'Bus Depot in code: board five riders onto a 2-seat bus, doubling and copying everyone over when it fills.',
    java: {
      code: `import java.util.Arrays;

public class BusDepot {
    static String[] seats = new String[2];  // the bus: 2 seats
    static int riders = 0;                  // seats taken
    static int copies = 0;

    static void board(String name) {
        if (riders == seats.length) {                 // full: swap first
            String[] bigger = new String[seats.length * 2];
            for (int i = 0; i < riders; i++) {
                bigger[i] = seats[i];                 // one copy per rider
                copies++;
            }
            seats = bigger;
            System.out.println("Swap to " + seats.length + " seats");
        }
        seats[riders] = name;                         // board at the end, O(1)
        riders++;
    }

    public static void main(String[] args) {
        for (String name : new String[] {"Ava", "Ben", "Cleo", "Dev", "Eli"}) {
            board(name);
        }
        System.out.println(Arrays.toString(seats));
        System.out.println("Riders: " + riders + ", seats: " + seats.length + ", copies: " + copies);
    }
}`,
      output: `Swap to 4 seats
Swap to 8 seats
[Ava, Ben, Cleo, Dev, Eli, null, null, null]
Riders: 5, seats: 8, copies: 6`,
    },
    python: {
      code: `seats = [None] * 2      # the bus: 2 seats
riders = 0              # seats taken
copies = 0

def board(name):
    global seats, riders, copies
    if riders == len(seats):              # full: swap first
        bigger = [None] * (len(seats) * 2)
        for i in range(riders):
            bigger[i] = seats[i]          # one copy per rider
            copies += 1
        seats = bigger
        print("Swap to", len(seats), "seats")
    seats[riders] = name                  # board at the end, O(1)
    riders += 1

for name in ["Ava", "Ben", "Cleo", "Dev", "Eli"]:
    board(name)
print(seats)
print(f"Riders: {riders}, seats: {len(seats)}, copies: {copies}")`,
      output: `Swap to 4 seats
Swap to 8 seats
['Ava', 'Ben', 'Cleo', 'Dev', 'Eli', None, None, None]
Riders: 5, seats: 8, copies: 6`,
    },
    javascript: {
      code: `let seats = new Array(2).fill(null);  // the bus: 2 seats
let riders = 0;                       // seats taken
let copies = 0;

function board(name) {
  if (riders === seats.length) {                  // full: swap first
    const bigger = new Array(seats.length * 2).fill(null);
    for (let i = 0; i < riders; i++) {
      bigger[i] = seats[i];                       // one copy per rider
      copies++;
    }
    seats = bigger;
    console.log("Swap to " + seats.length + " seats");
  }
  seats[riders] = name;                           // board at the end, O(1)
  riders++;
}

for (const name of ["Ava", "Ben", "Cleo", "Dev", "Eli"]) board(name);
console.log(JSON.stringify(seats));
console.log("Riders: " + riders + ", seats: " + seats.length + ", copies: " + copies);`,
      output: `Swap to 4 seats
Swap to 8 seats
["Ava","Ben","Cleo","Dev","Eli",null,null,null]
Riders: 5, seats: 8, copies: 6`,
    },
  },

  theater: {
    file: 'Theater',
    blurb: 'The Theater scene in code: seat Ada, Bo and Cy by row and seat, turn ticket 9 into a row and seat for Dot, then walk every seat.',
    java: {
      code: `public class Theater {
    static final int ROWS = 3, WIDTH = 4;
    static String[][] seats = new String[ROWS][WIDTH];   // 3 rows of 4 seats

    public static void main(String[] args) {
        seats[1][2] = "Ada";            // row first, then seat: O(1)
        seats[2][0] = "Bo";
        seats[0][3] = "Cy";

        int ticket = 9;                 // one number, counted row by row
        int row = ticket / WIDTH;       // divide by the seats in a row
        int seat = ticket % WIDTH;      // the remainder is the seat
        seats[row][seat] = "Dot";
        System.out.println("Ticket " + ticket + " is row " + row + ", seat " + seat);

        int checked = 0, guests = 0;
        for (int r = 0; r < ROWS; r++) {          // every row
            StringBuilder line = new StringBuilder("row " + r + ":");
            for (int c = 0; c < WIDTH; c++) {     // every seat in it
                checked++;
                if (seats[r][c] != null) guests++;
                line.append(" ").append(seats[r][c] == null ? "-" : seats[r][c]);
            }
            System.out.println(line);
        }
        System.out.println("Ada's number: 1 * " + WIDTH + " + 2 = " + (1 * WIDTH + 2));
        System.out.println("Seats checked: " + checked + ", guests: " + guests);
    }
}`,
      output: `Ticket 9 is row 2, seat 1
row 0: - - - Cy
row 1: - - Ada -
row 2: Bo Dot - -
Ada's number: 1 * 4 + 2 = 6
Seats checked: 12, guests: 4`,
    },
    python: {
      code: `ROWS, WIDTH = 3, 4
seats = [[None] * WIDTH for _ in range(ROWS)]   # 3 rows of 4 seats

seats[1][2] = "Ada"         # row first, then seat: O(1)
seats[2][0] = "Bo"
seats[0][3] = "Cy"

ticket = 9                  # one number, counted row by row
row = ticket // WIDTH       # divide by the seats in a row
seat = ticket % WIDTH       # the remainder is the seat
seats[row][seat] = "Dot"
print(f"Ticket {ticket} is row {row}, seat {seat}")

checked = guests = 0
for r in range(ROWS):               # every row
    line = f"row {r}:"
    for c in range(WIDTH):          # every seat in it
        checked += 1
        if seats[r][c] is not None:
            guests += 1
        line += " " + (seats[r][c] or "-")
    print(line)
print(f"Ada's number: 1 * {WIDTH} + 2 = {1 * WIDTH + 2}")
print(f"Seats checked: {checked}, guests: {guests}")`,
      output: `Ticket 9 is row 2, seat 1
row 0: - - - Cy
row 1: - - Ada -
row 2: Bo Dot - -
Ada's number: 1 * 4 + 2 = 6
Seats checked: 12, guests: 4`,
    },
    javascript: {
      code: `const ROWS = 3, WIDTH = 4;
const seats = Array.from({ length: ROWS }, () => new Array(WIDTH).fill(null));  // 3 rows of 4 seats

seats[1][2] = "Ada";              // row first, then seat: O(1)
seats[2][0] = "Bo";
seats[0][3] = "Cy";

const ticket = 9;                 // one number, counted row by row
const row = Math.floor(ticket / WIDTH);  // divide by the seats in a row
const seat = ticket % WIDTH;      // the remainder is the seat
seats[row][seat] = "Dot";
console.log("Ticket " + ticket + " is row " + row + ", seat " + seat);

let checked = 0, guests = 0;
for (let r = 0; r < ROWS; r++) {          // every row
  let line = "row " + r + ":";
  for (let c = 0; c < WIDTH; c++) {       // every seat in it
    checked++;
    if (seats[r][c] !== null) guests++;
    line += " " + (seats[r][c] ?? "-");
  }
  console.log(line);
}
console.log("Ada's number: 1 * " + WIDTH + " + 2 = " + (1 * WIDTH + 2));
console.log("Seats checked: " + checked + ", guests: " + guests);`,
      output: `Ticket 9 is row 2, seat 1
row 0: - - - Cy
row 1: - - Ada -
row 2: Bo Dot - -
Ada's number: 1 * 4 + 2 = 6
Seats checked: 12, guests: 4`,
    },
  },

  'mail-street': {
    file: 'MailStreet',
    blurb: 'The Mail Street scene in code: open the boxes in order to find Dot\'s letter, then search for Kit\'s, which isn\'t there.',
    java: {
      code: `public class MailStreet {
    static String[] boxes = {"Bo", "Ezra", "Ada", "Dot", "Gil", "Cy", "Flo"};  // no order

    // Linear search: box 0, box 1, ... until it matches or the street runs out
    static int find(String want) {
        System.out.println("Looking for " + want);
        for (int i = 0; i < boxes.length; i++) {
            System.out.println("  box " + i + ": " + boxes[i]);
            if (boxes[i].equals(want)) return i;   // found it: stop now
        }
        return -1;                                  // checked them all: not here
    }

    static void report(String want) {
        int i = find(want);
        if (i >= 0) System.out.println(want + " is in box " + i + " after " + (i + 1) + " checks");
        else System.out.println(want + " is not here after " + boxes.length + " checks");
    }

    public static void main(String[] args) {
        report("Dot");
        report("Kit");
    }
}`,
      output: `Looking for Dot
  box 0: Bo
  box 1: Ezra
  box 2: Ada
  box 3: Dot
Dot is in box 3 after 4 checks
Looking for Kit
  box 0: Bo
  box 1: Ezra
  box 2: Ada
  box 3: Dot
  box 4: Gil
  box 5: Cy
  box 6: Flo
Kit is not here after 7 checks`,
    },
    python: {
      code: `boxes = ["Bo", "Ezra", "Ada", "Dot", "Gil", "Cy", "Flo"]   # no order

# Linear search: box 0, box 1, ... until it matches or the street runs out
def find(want):
    print(f"Looking for {want}")
    for i, name in enumerate(boxes):
        print(f"  box {i}: {name}")
        if name == want:
            return i          # found it: stop now
    return -1                 # checked them all: not here

def report(want):
    i = find(want)
    if i >= 0:
        print(f"{want} is in box {i} after {i + 1} checks")
    else:
        print(f"{want} is not here after {len(boxes)} checks")

report("Dot")
report("Kit")`,
      output: `Looking for Dot
  box 0: Bo
  box 1: Ezra
  box 2: Ada
  box 3: Dot
Dot is in box 3 after 4 checks
Looking for Kit
  box 0: Bo
  box 1: Ezra
  box 2: Ada
  box 3: Dot
  box 4: Gil
  box 5: Cy
  box 6: Flo
Kit is not here after 7 checks`,
    },
    javascript: {
      code: `const boxes = ["Bo", "Ezra", "Ada", "Dot", "Gil", "Cy", "Flo"];  // no order

// Linear search: box 0, box 1, ... until it matches or the street runs out
function find(want) {
  console.log("Looking for " + want);
  for (let i = 0; i < boxes.length; i++) {
    console.log("  box " + i + ": " + boxes[i]);
    if (boxes[i] === want) return i;   // found it: stop now
  }
  return -1;                           // checked them all: not here
}

function report(want) {
  const i = find(want);
  if (i >= 0) console.log(want + " is in box " + i + " after " + (i + 1) + " checks");
  else console.log(want + " is not here after " + boxes.length + " checks");
}

report("Dot");
report("Kit");`,
      output: `Looking for Dot
  box 0: Bo
  box 1: Ezra
  box 2: Ada
  box 3: Dot
Dot is in box 3 after 4 checks
Looking for Kit
  box 0: Bo
  box 1: Ezra
  box 2: Ada
  box 3: Dot
  box 4: Gil
  box 5: Cy
  box 6: Flo
Kit is not here after 7 checks`,
    },
  },

  'hash-hotel': {
    file: 'HashHotel',
    blurb: 'The Hash Hotel scene in code: the front-desk machine checks in Ada, Bo, Cy, Kit and Flo (who collides with Cy), then answers "is Flo here?" and "is Gil here?" by opening one room.',
    java: {
      code: `import java.util.ArrayList;
import java.util.List;

public class HashHotel {
    static final int ROOMS = 5;
    static List<List<String>> rooms = new ArrayList<>();

    // The front-desk machine: add up the letters (A = 1 ... Z = 26), then mod the rooms.
    static int room(String name) {
        int sum = 0;
        for (char ch : name.toUpperCase().toCharArray()) sum += ch - 'A' + 1;
        return sum % ROOMS;
    }

    static void checkIn(String name) {
        int r = room(name);
        rooms.get(r).add(name);            // a collision just joins the list: chaining
        System.out.println(name + " -> room " + r);
    }

    static boolean isHere(String name) {
        return rooms.get(room(name)).contains(name);  // open one room only
    }

    public static void main(String[] args) {
        for (int r = 0; r < ROOMS; r++) rooms.add(new ArrayList<>());
        for (String name : new String[] {"Ada", "Bo", "Cy", "Kit", "Flo"}) checkIn(name);

        for (int r = 0; r < ROOMS; r++) {
            List<String> beds = rooms.get(r);
            System.out.println("room " + r + ": " + (beds.isEmpty() ? "-" : String.join(", ", beds)));
        }
        System.out.println("Is Flo here? " + isHere("Flo") + " (checked room " + room("Flo") + ")");
        System.out.println("Is Gil here? " + isHere("Gil") + " (checked room " + room("Gil") + ")");
    }
}`,
      output: `Ada -> room 1
Bo -> room 2
Cy -> room 3
Kit -> room 0
Flo -> room 3
room 0: Kit
room 1: Ada
room 2: Bo
room 3: Cy, Flo
room 4: -
Is Flo here? true (checked room 3)
Is Gil here? false (checked room 3)`,
    },
    python: {
      code: `ROOMS = 5
rooms = [[] for _ in range(ROOMS)]


def room(name):
    """The front-desk machine: add up the letters (A = 1 ... Z = 26), then mod the rooms."""
    total = sum(ord(ch) - ord("A") + 1 for ch in name.upper())
    return total % ROOMS


def check_in(name):
    r = room(name)
    rooms[r].append(name)           # a collision just joins the list: chaining
    print(f"{name} -> room {r}")


def is_here(name):
    return name in rooms[room(name)]    # open one room only


for name in ["Ada", "Bo", "Cy", "Kit", "Flo"]:
    check_in(name)

for r, beds in enumerate(rooms):
    print(f"room {r}: {', '.join(beds) or '-'}")
print(f"Is Flo here? {str(is_here('Flo')).lower()} (checked room {room('Flo')})")
print(f"Is Gil here? {str(is_here('Gil')).lower()} (checked room {room('Gil')})")`,
      output: `Ada -> room 1
Bo -> room 2
Cy -> room 3
Kit -> room 0
Flo -> room 3
room 0: Kit
room 1: Ada
room 2: Bo
room 3: Cy, Flo
room 4: -
Is Flo here? true (checked room 3)
Is Gil here? false (checked room 3)`,
    },
    javascript: {
      code: `const ROOMS = 5;
const rooms = Array.from({ length: ROOMS }, () => []);

// The front-desk machine: add up the letters (A = 1 ... Z = 26), then mod the rooms.
function room(name) {
  let sum = 0;
  for (const ch of name.toUpperCase()) sum += ch.charCodeAt(0) - 64;
  return sum % ROOMS;
}

function checkIn(name) {
  const r = room(name);
  rooms[r].push(name);              // a collision just joins the list: chaining
  console.log(name + " -> room " + r);
}

function isHere(name) {
  return rooms[room(name)].includes(name);  // open one room only
}

for (const name of ["Ada", "Bo", "Cy", "Kit", "Flo"]) checkIn(name);

rooms.forEach((beds, r) => console.log("room " + r + ": " + (beds.join(", ") || "-")));
console.log("Is Flo here? " + isHere("Flo") + " (checked room " + room("Flo") + ")");
console.log("Is Gil here? " + isHere("Gil") + " (checked room " + room("Gil") + ")");`,
      output: `Ada -> room 1
Bo -> room 2
Cy -> room 3
Kit -> room 0
Flo -> room 3
room 0: Kit
room 1: Ada
room 2: Bo
room 3: Cy, Flo
room 4: -
Is Flo here? true (checked room 3)
Is Gil here? false (checked room 3)`,
    },
  },

  stack: {
    file: 'PancakeDiner',
    blurb: 'The diner scene in code: three plates go on, customers take from the top.',
    java: {
      code: `import java.util.ArrayDeque;
import java.util.Deque;

public class PancakeDiner {
    public static void main(String[] args) {
        Deque<String> plates = new ArrayDeque<>();

        plates.push("Blueberry");    // bottom of the pile
        plates.push("Strawberry");
        plates.push("Banana");       // top of the pile

        System.out.println("Served: " + plates.pop());   // Banana
        plates.push("Matcha");
        System.out.println("Served: " + plates.pop());   // Matcha
        System.out.println("Served: " + plates.pop());   // Strawberry

        // peek() looks at the top without taking it
        System.out.println("Still waiting: " + plates.peek());
    }
}`,
      output: `Served: Banana
Served: Matcha
Served: Strawberry
Still waiting: Blueberry`,
    },
    python: {
      code: `plates = []                      # a list works as a stack

plates.append("Blueberry")       # push: bottom of the pile
plates.append("Strawberry")
plates.append("Banana")          # top of the pile

print("Served:", plates.pop())   # Banana
plates.append("Matcha")
print("Served:", plates.pop())   # Matcha
print("Served:", plates.pop())   # Strawberry

# peek: look at the top without taking it
print("Still waiting:", plates[-1])`,
      output: `Served: Banana
Served: Matcha
Served: Strawberry
Still waiting: Blueberry`,
    },
    javascript: {
      code: `const plates = [];               // an array works as a stack

plates.push("Blueberry");        // bottom of the pile
plates.push("Strawberry");
plates.push("Banana");           // top of the pile

console.log("Served: " + plates.pop());   // Banana
plates.push("Matcha");
console.log("Served: " + plates.pop());   // Matcha
console.log("Served: " + plates.pop());   // Strawberry

// peek: look at the top without taking it
console.log("Still waiting: " + plates.at(-1));`,
      output: `Served: Banana
Served: Matcha
Served: Strawberry
Still waiting: Blueberry`,
    },
  },

  queue: {
    file: 'CornerCafe',
    blurb: 'The café line in code: people join at the back and get coffee from the front.',
    java: {
      code: `import java.util.ArrayDeque;
import java.util.Queue;

public class CornerCafe {
    public static void main(String[] args) {
        Queue<String> line = new ArrayDeque<>();

        line.offer("Ana");     // enqueue: join the back
        line.offer("Ben");
        line.offer("Cy");

        System.out.println("Coffee for " + line.poll());   // Ana
        line.offer("Dee");
        System.out.println("Coffee for " + line.poll());   // Ben
        line.offer("Eli");
        System.out.println("Coffee for " + line.poll());   // Cy

        System.out.println("Still in line: " + line);
    }
}`,
      output: `Coffee for Ana
Coffee for Ben
Coffee for Cy
Still in line: [Dee, Eli]`,
    },
    python: {
      code: `from collections import deque

line = deque()

line.append("Ana")               # enqueue: join the back
line.append("Ben")
line.append("Cy")

print("Coffee for", line.popleft())   # Ana
line.append("Dee")
print("Coffee for", line.popleft())   # Ben
line.append("Eli")
print("Coffee for", line.popleft())   # Cy

print("Still in line:", list(line))`,
      output: `Coffee for Ana
Coffee for Ben
Coffee for Cy
Still in line: ['Dee', 'Eli']`,
    },
    javascript: {
      code: `const line = [];

line.push("Ana");                // enqueue: join the back
line.push("Ben");
line.push("Cy");

// shift() serves the front. Fine for a small line;
// a busy app would use a real queue so it stays O(1).
console.log("Coffee for " + line.shift());   // Ana
line.push("Dee");
console.log("Coffee for " + line.shift());   // Ben
line.push("Eli");
console.log("Coffee for " + line.shift());   // Cy

console.log("Still in line: " + line.join(", "));`,
      output: `Coffee for Ana
Coffee for Ben
Coffee for Cy
Still in line: Dee, Eli`,
    },
  },

  linked: {
    file: 'TrainYard',
    blurb: 'The train yard in code: walk to Books, hook Corn in behind it, then drop Apples.',
    java: {
      code: `public class TrainYard {
    static class Car {
        String cargo;
        Car next;                 // the hook to the car behind
        Car(String cargo) { this.cargo = cargo; }
    }

    public static void main(String[] args) {
        Car head = new Car("Engine");
        head.next = new Car("Apples");
        head.next.next = new Car("Books");
        head.next.next.next = new Car("Ducks");

        // Walk from the head to find Books: O(n)
        Car books = head;
        while (!books.cargo.equals("Books")) {
            books = books.next;
        }

        // Insert Corn after Books: two hook changes, O(1)
        Car corn = new Car("Corn");
        corn.next = books.next;
        books.next = corn;

        // Remove Apples: hook the engine straight past it
        head.next = head.next.next;

        StringBuilder train = new StringBuilder(head.cargo);
        for (Car car = head.next; car != null; car = car.next) {
            train.append(" -> ").append(car.cargo);
        }
        System.out.println(train);
    }
}`,
      output: `Engine -> Books -> Corn -> Ducks`,
    },
    python: {
      code: `class Car:
    def __init__(self, cargo):
        self.cargo = cargo
        self.next = None         # the hook to the car behind

head = Car("Engine")
head.next = Car("Apples")
head.next.next = Car("Books")
head.next.next.next = Car("Ducks")

# Walk from the head to find Books: O(n)
books = head
while books.cargo != "Books":
    books = books.next

# Insert Corn after Books: two hook changes, O(1)
corn = Car("Corn")
corn.next = books.next
books.next = corn

# Remove Apples: hook the engine straight past it
head.next = head.next.next

train, car = [], head
while car:
    train.append(car.cargo)
    car = car.next
print(" -> ".join(train))`,
      output: `Engine -> Books -> Corn -> Ducks`,
    },
    javascript: {
      code: `class Car {
  constructor(cargo) {
    this.cargo = cargo;
    this.next = null;            // the hook to the car behind
  }
}

const head = new Car("Engine");
head.next = new Car("Apples");
head.next.next = new Car("Books");
head.next.next.next = new Car("Ducks");

// Walk from the head to find Books: O(n)
let books = head;
while (books.cargo !== "Books") {
  books = books.next;
}

// Insert Corn after Books: two hook changes, O(1)
const corn = new Car("Corn");
corn.next = books.next;
books.next = corn;

// Remove Apples: hook the engine straight past it
head.next = head.next.next;

const train = [];
for (let car = head; car; car = car.next) train.push(car.cargo);
console.log(train.join(" -> "));`,
      output: `Engine -> Books -> Corn -> Ducks`,
    },
  },

  sort: {
    file: 'PhotoDay',
    blurb: 'Photo Day in code: the five kids by height, sorted one pass at a time.',
    java: {
      code: `import java.util.Arrays;

public class PhotoDay {
    public static void main(String[] args) {
        int[] heights = {4, 1, 5, 2, 3};   // Mo, Ivy, Raj, Lu, Zed
        bubbleSort(heights);
        System.out.println("Sorted: " + Arrays.toString(heights));
    }

    static void bubbleSort(int[] a) {
        for (int end = a.length - 1; end > 0; end--) {
            boolean swapped = false;
            for (int j = 0; j < end; j++) {
                if (a[j] > a[j + 1]) {     // neighbors out of order?
                    int tmp = a[j];        // swap them
                    a[j] = a[j + 1];
                    a[j + 1] = tmp;
                    swapped = true;
                }
            }
            int pass = a.length - end;
            System.out.println("After pass " + pass + ": " + Arrays.toString(a));
            if (!swapped) return;          // a calm pass: all sorted
        }
    }
}`,
      output: `After pass 1: [1, 4, 2, 3, 5]
After pass 2: [1, 2, 3, 4, 5]
After pass 3: [1, 2, 3, 4, 5]
Sorted: [1, 2, 3, 4, 5]`,
    },
    python: {
      code: `def bubble_sort(a):
    for end in range(len(a) - 1, 0, -1):
        swapped = False
        for j in range(end):
            if a[j] > a[j + 1]:                  # neighbors out of order?
                a[j], a[j + 1] = a[j + 1], a[j]  # swap them
                swapped = True
        print(f"After pass {len(a) - end}: {a}")
        if not swapped:                          # a calm pass: all sorted
            return

heights = [4, 1, 5, 2, 3]   # Mo, Ivy, Raj, Lu, Zed
bubble_sort(heights)
print("Sorted:", heights)`,
      output: `After pass 1: [1, 4, 2, 3, 5]
After pass 2: [1, 2, 3, 4, 5]
After pass 3: [1, 2, 3, 4, 5]
Sorted: [1, 2, 3, 4, 5]`,
    },
    javascript: {
      code: `function bubbleSort(a) {
  for (let end = a.length - 1; end > 0; end--) {
    let swapped = false;
    for (let j = 0; j < end; j++) {
      if (a[j] > a[j + 1]) {                 // neighbors out of order?
        [a[j], a[j + 1]] = [a[j + 1], a[j]]; // swap them
        swapped = true;
      }
    }
    console.log("After pass " + (a.length - end) + ": [" + a.join(", ") + "]");
    if (!swapped) return;                    // a calm pass: all sorted
  }
}

const heights = [4, 1, 5, 2, 3];   // Mo, Ivy, Raj, Lu, Zed
bubbleSort(heights);
console.log("Sorted: [" + heights.join(", ") + "]");`,
      output: `After pass 1: [1, 4, 2, 3, 5]
After pass 2: [1, 2, 3, 4, 5]
After pass 3: [1, 2, 3, 4, 5]
Sorted: [1, 2, 3, 4, 5]`,
    },
  },

  binary: {
    file: 'LockerHall',
    blurb: 'Locker Hall in code: find locker 63 by peeking in the middle and dropping half.',
    java: {
      code: `public class LockerHall {
    public static void main(String[] args) {
        int[] lockers = {4, 9, 15, 22, 28, 35, 41, 50, 57, 63, 72};
        int spot = binarySearch(lockers, 63);
        System.out.println("Locker 63 is at position " + spot);
    }

    static int binarySearch(int[] a, int target) {
        int lo = 0, hi = a.length - 1;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;            // the middle locker
            System.out.println("Peek at " + a[mid]);
            if (a[mid] == target) return mid;   // found it
            if (a[mid] < target) lo = mid + 1;  // too small: drop the left half
            else hi = mid - 1;                  // too big: drop the right half
        }
        return -1;                              // not in the hall
    }
}`,
      output: `Peek at 35
Peek at 57
Peek at 63
Locker 63 is at position 9`,
    },
    python: {
      code: `def binary_search(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2       # the middle locker
        print("Peek at", a[mid])
        if a[mid] == target:
            return mid             # found it
        if a[mid] < target:
            lo = mid + 1           # too small: drop the left half
        else:
            hi = mid - 1           # too big: drop the right half
    return -1                      # not in the hall

lockers = [4, 9, 15, 22, 28, 35, 41, 50, 57, 63, 72]
print("Locker 63 is at position", binary_search(lockers, 63))`,
      output: `Peek at 35
Peek at 57
Peek at 63
Locker 63 is at position 9`,
    },
    javascript: {
      code: `function binarySearch(a, target) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);  // the middle locker
    console.log("Peek at " + a[mid]);
    if (a[mid] === target) return mid;      // found it
    if (a[mid] < target) lo = mid + 1;      // too small: drop the left half
    else hi = mid - 1;                      // too big: drop the right half
  }
  return -1;                                // not in the hall
}

const lockers = [4, 9, 15, 22, 28, 35, 41, 50, 57, 63, 72];
console.log("Locker 63 is at position " + binarySearch(lockers, 63));`,
      output: `Peek at 35
Peek at 57
Peek at 63
Locker 63 is at position 9`,
    },
  },

  graph: {
    file: 'CityMap',
    blurb: 'The city map in code: ripple out from Home with a queue to find the fewest stops to the Bakery.',
    java: {
      code: `import java.util.*;

public class CityMap {
    public static void main(String[] args) {
        Map<String, List<String>> roads = Map.of(
            "Home",    List.of("Park", "School"),
            "Park",    List.of("Home", "Library", "Pool"),
            "School",  List.of("Home", "Market", "Library"),
            "Library", List.of("Park", "Market", "Bakery", "School"),
            "Market",  List.of("School", "Library", "Bakery"),
            "Pool",    List.of("Park"),
            "Bakery",  List.of("Library", "Market")
        );
        List<String> route = fewestStops(roads, "Home", "Bakery");
        System.out.println(String.join(" -> ", route));
    }

    static List<String> fewestStops(Map<String, List<String>> roads,
                                    String start, String goal) {
        Map<String, String> cameFrom = new HashMap<>();
        Queue<String> toVisit = new ArrayDeque<>();
        cameFrom.put(start, null);
        toVisit.offer(start);

        while (!toVisit.isEmpty()) {
            String place = toVisit.poll();          // closest place first
            if (place.equals(goal)) break;
            for (String next : roads.get(place)) {
                if (!cameFrom.containsKey(next)) {  // first visit = shortest
                    cameFrom.put(next, place);
                    toVisit.offer(next);
                }
            }
        }

        LinkedList<String> route = new LinkedList<>();
        for (String at = goal; at != null; at = cameFrom.get(at)) {
            route.addFirst(at);                     // walk the trail back
        }
        return route;
    }
}`,
      output: `Home -> Park -> Library -> Bakery`,
    },
    python: {
      code: `from collections import deque

roads = {
    "Home":    ["Park", "School"],
    "Park":    ["Home", "Library", "Pool"],
    "School":  ["Home", "Market", "Library"],
    "Library": ["Park", "Market", "Bakery", "School"],
    "Market":  ["School", "Library", "Bakery"],
    "Pool":    ["Park"],
    "Bakery":  ["Library", "Market"],
}

def fewest_stops(roads, start, goal):
    came_from = {start: None}
    to_visit = deque([start])
    while to_visit:
        place = to_visit.popleft()       # closest place first
        if place == goal:
            break
        for nxt in roads[place]:
            if nxt not in came_from:     # first visit = shortest
                came_from[nxt] = place
                to_visit.append(nxt)

    route, at = [], goal
    while at is not None:                # walk the trail back
        route.append(at)
        at = came_from[at]
    return route[::-1]

print(" -> ".join(fewest_stops(roads, "Home", "Bakery")))`,
      output: `Home -> Park -> Library -> Bakery`,
    },
    javascript: {
      code: `const roads = {
  Home:    ["Park", "School"],
  Park:    ["Home", "Library", "Pool"],
  School:  ["Home", "Market", "Library"],
  Library: ["Park", "Market", "Bakery", "School"],
  Market:  ["School", "Library", "Bakery"],
  Pool:    ["Park"],
  Bakery:  ["Library", "Market"],
};

function fewestStops(roads, start, goal) {
  const cameFrom = new Map([[start, null]]);
  const toVisit = [start];
  while (toVisit.length > 0) {
    const place = toVisit.shift();         // closest place first
    if (place === goal) break;
    for (const next of roads[place]) {
      if (!cameFrom.has(next)) {           // first visit = shortest
        cameFrom.set(next, place);
        toVisit.push(next);
      }
    }
  }

  const route = [];
  for (let at = goal; at !== null; at = cameFrom.get(at)) {
    route.unshift(at);                     // walk the trail back
  }
  return route;
}

console.log(fewestStops(roads, "Home", "Bakery").join(" -> "));`,
      output: `Home -> Park -> Library -> Bakery`,
    },
  },
};
