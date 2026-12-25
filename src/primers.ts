/**
 * Bit's notebook: a short, plain-words guide to each stop's topic, for players who are new to code.
 * Each guide sticks to the handful of ideas that do most of the work: what it is, the words you'll
 * hear, when to use it, a few lines of Java, and the mistakes beginners make most.
 * Keyed by lesson id (see LESSONS in lessons.ts).
 */
export type Primer = {
  /** The big idea, in two or three sentences. */
  what: string[];
  /** Words you'll hear: [term, plain meaning]. */
  words: [string, string][];
  /** Good moments to reach for it. */
  use: string[];
  /** When something else fits better. */
  skip: string;
  /** A few lines of Java (the app's default code language). */
  code: string[];
  /** One line under the code. */
  codeNote: string;
  /** The mistakes beginners make most. */
  traps: string[];
};

export const PRIMERS: Record<string, Primer> = {
  racetrack: {
    what: [
      'Big O is a way to say how the work of a job grows as the input gets bigger. It ignores the exact seconds and keeps the shape of the growth.',
      'The input size is called n. Doubling n leaves O(1) work the same, adds one step to O(log n), doubles O(n) and quadruples O(n²).',
    ],
    words: [
      ['n', 'How many items the job works on: eggs, kids, mailboxes.'],
      ['O(1), constant', 'The same work for 10 items or 10 million. Flash.'],
      ['O(log n), logarithmic', 'Halve what is left each step. 1,000 items take about 10. Halver.'],
      ['O(n), linear', 'One step per item. Twice the items, twice the work. Walker.'],
      ['O(n²), quadratic', 'Every item meets every other item. Twice the items, four times the work. Doubler.'],
      ['worst case', 'The most work the job can take for a given n. Big O usually means this.'],
    ],
    use: [
      'Choosing between two ways to solve the same problem before writing it.',
      'Guessing whether code that is fine on 100 items will still be fine on a million.',
      'Spotting a loop inside a loop over the same items: that is often O(n²).',
    ],
    skip: 'Tiny inputs. On 8 items every runner finishes quickly, so pick the simplest code there.',
    code: [
      'int x = eggs[7];                 // O(1): one jump',
      'for (int egg : eggs) count++;     // O(n): every item once',
      'for (int a : kids)',
      '    for (int b : kids) compare(a, b);  // O(n²): every pair',
    ],
    codeNote: 'A rule of thumb: one loop over the items is O(n), a loop inside a loop over the same items is O(n²).',
    traps: [
      'Thinking Big O is seconds. It is how the work grows, so a slow computer running O(n) still beats a fast one running O(n²) once n is big.',
      'Keeping small parts. O(n + 5) and O(2n) are both just O(n): only the fastest-growing part counts.',
    ],
  },
  'egg-market': {
    what: [
      'An array is a row of numbered slots, all the same size. Each slot number is an index, and the first index is 0.',
      'You can jump straight to any index in one step. Putting something in the middle means sliding everything after it over.',
    ],
    words: [
      ['index', 'A slot\'s number. The first is 0, the last is length − 1.'],
      ['element', 'Whatever sits in a slot: an egg, a number, a word.'],
      ['length', 'How many slots the array has.'],
      ['O(1) access', 'Reading or writing eggs[i] takes one step, however big the array.'],
      ['shift', 'Sliding elements over by one to make or close a gap.'],
      ['out of bounds', 'Asking for a slot that does not exist, like eggs[6] in 6 slots.'],
    ],
    use: [
      'You know how many items there are, or roughly, and you reach for them by position.',
      'You read far more often than you insert in the middle: scores, pixels, the days of a month.',
    ],
    skip: 'You keep adding and removing at the front or middle. A linked list (Train Yard) or a queue (Corner Café) fits better.',
    code: [
      'String[] eggs = {"Brown", "White", "Blue", "Gold", null, null};',
      'String x = eggs[2];          // "Blue": one jump, O(1)',
      'eggs[0] = "Cream";           // replace a slot, O(1)',
      '// squeeze "Pink" into slot 1: slide from the end',
      'for (int i = 3; i >= 1; i--) eggs[i + 1] = eggs[i];',
      'eggs[1] = "Pink";            // O(n) slides, then one write',
    ],
    codeNote: 'Java arrays have a fixed size, set when you make them. Bus Depot shows what to do when the carton is full.',
    traps: [
      'Counting from 1. eggs[1] is the second egg, and the last slot is eggs[length - 1].',
      'Sliding from the front when making room. Each egg overwrites the next one before it has moved. Always loop backwards from the end.',
      'Reading eggs[length]. That slot does not exist, and Java throws ArrayIndexOutOfBoundsException.',
    ],
  },

  'bus-depot': {
    what: [
      'A dynamic array is an array that grows. It keeps a row of slots (the capacity) and a count of how many are used (the size).',
      'Adding at the end is one step while there is room. When it is full, it makes a new array twice as big and copies everything over.',
    ],
    words: [
      ['size', 'How many items are in it right now: the riders aboard.'],
      ['capacity', 'How many slots it has before it must grow: the seats on the bus.'],
      ['resize', 'Making a bigger array and copying every item into it: the bus swap.'],
      ['doubling', 'The growth rule: the new capacity is twice the old one.'],
      ['amortized O(1)', 'Most adds are one step, and the rare big copy, spread over all of them, still works out to about one step each.'],
      ['ArrayList / list', 'Java\'s and Python\'s ready-made dynamic arrays. They do the doubling for you.'],
    ],
    use: [
      'You don\'t know how many items are coming, but you mostly add at the end and read by index.',
      'Building up a list of results, a shopping cart, a chat history, the lines of a file.',
    ],
    skip: 'You keep inserting at the front or the middle. Growing doesn\'t fix sliding: a linked list (Train Yard) or a deque fits better.',
    code: [
      'ArrayList<String> bus = new ArrayList<>();',
      'bus.add("Ava");             // add at the end: O(1) on average',
      'bus.add("Ben");             // when full, it doubles and copies',
      'String first = bus.get(0);  // "Ava": still one jump, O(1)',
      'int riders = bus.size();    // 2, not the capacity',
    ],
    codeNote: 'Java grows an ArrayList by about 1.5 times and Python grows a list by a little over 1.125 times, not exactly 2. Any fixed multiple keeps adds O(1) on average; growing by a fixed number of slots does not.',
    traps: [
      'Growing by one slot. Every add then copies the whole array, and n adds cost about n²/2 copies.',
      'Mixing up size and capacity. A bus with 8 seats and 5 riders has size 5; reading seat 6 is still out of bounds.',
      'Thinking every add is cheap. A single add that triggers a resize is O(n). It is the average over many adds that is O(1).',
    ],
  },

  theater: {
    what: [
      'A 2D grid is a table of rows and columns, like the seats in a theater. You reach one spot with two numbers: the row first, then the column, both counting from 0.',
      'Underneath, it is one long array laid out row after row, so spot (row, col) is at row × width + col. Any spot is one jump away.',
    ],
    words: [
      ['2D array / grid', 'An array of rows, where every row is an array of the same length.'],
      ['row', 'The first index: which line of seats, counting back from 0.'],
      ['column', 'The second index: how far along the row, counting from 0 on the left.'],
      ['width', 'How many columns each row has: seats per row.'],
      ['row-major order', 'Storing a grid in memory row by row, so number = row × width + column.'],
      ['nested loops', 'A loop over the rows with a loop over the columns inside it, visiting every spot once.'],
    ],
    use: [
      'Anything that is naturally a table: a game board, a spreadsheet, a seating chart, the pixels of an image, a tile map.',
      'You need to jump straight to a spot by its row and column, or look at a spot\'s neighbors above, below and beside it.',
    ],
    skip: 'Most of the table is empty, like a huge map with a few landmarks. A hash table keyed by (row, col) (Hash Hotel) wastes far less space.',
    code: [
      'String[][] seats = new String[3][4];  // 3 rows of 4 seats',
      'seats[1][2] = "Ada";                  // row 1, seat 2: O(1)',
      'int rows = seats.length;              // 3',
      'int width = seats[0].length;          // 4',
      'int row = 9 / width, seat = 9 % width; // ticket 9: row 2, seat 1',
    ],
    codeNote: 'Java and Python build a grid as a list of rows, so grid[r][c] means row r first. Many libraries and image formats store a grid as one flat array and use row × width + col directly.',
    traps: [
      'Swapping the indexes. grid[c][r] is a different spot, and on a grid that isn\'t square it can run off the edge.',
      'Dividing by the number of rows instead of the width when turning a single number into (row, col).',
      'Counting from 1. The last row of a grid with n rows is row n − 1, and the last seat in a row is width − 1.',
    ],
  },

  'mail-street': {
    what: [
      'Linear search finds an item by checking a list one item at a time, from the start, until it finds a match or reaches the end.',
      'It needs no order at all, which makes it the go-to search for small or jumbled lists. The price is one check per item in the worst case: O(n).',
    ],
    words: [
      ['linear search', 'Checking items in order, one by one. Also called sequential search.'],
      ['match', 'The item you are looking for: the letter with the right name on it.'],
      ['index', 'The position you found it at, counting from 0.'],
      ['-1', 'What most code returns when the item is not in the list at all.'],
      ['best case', 'The item is first: one check, O(1).'],
      ['worst case', 'The item is last or missing: every item checked, O(n).'],
    ],
    use: [
      'The list is small, or in no order, and sorting it first would cost more than just looking.',
      'You only need to search once or twice, or the list keeps changing so it never stays sorted.',
    ],
    skip: 'You search the same big list again and again. Sort it once and use binary search (Locker Hall), or put it in a hash table (Hash Hotel) for one-step lookups.',
    code: [
      'static int find(String[] boxes, String want) {',
      '    for (int i = 0; i < boxes.length; i++) // box 0, box 1, ...',
      '        if (boxes[i].equals(want)) return i;  // found it: stop now',
      '    return -1;                                // checked all: not here',
      '}',
    ],
    codeNote: 'Python has it built in: want in boxes says whether it is there, and boxes.index(want) gives the position (or an error when missing). JavaScript has boxes.indexOf(want), which returns -1 when missing. All of them walk the list one item at a time.',
    traps: [
      'Saying "not found" inside the loop. Return -1 only after the loop ends, or you give up after the first box that doesn\'t match.',
      'Not stopping at the find. Without the early return the search always costs n checks, even when the item is in box 0.',
      'Off-by-one on the bounds. Indexes run from 0 to n − 1; going to n reads past the end of the list.',
    ],
  },

  'hash-hotel': {
    what: [
      'A hash table stores items in numbered slots. A hash function turns each key, like a name, into a slot number, so adding or finding an item goes straight to one slot instead of searching.',
      'When two keys land in the same slot, that slot keeps a short list of both (chaining). With a good hash function and enough slots, every list stays short: O(1) on average.',
    ],
    words: [
      ['hash function', 'The machine: turns a key into a number. Same key, same number, every time.'],
      ['bucket / slot', 'One room: a numbered place in the table, from 0.'],
      ['mod (%)', 'Divide and keep the remainder. hash % slots always lands on a real slot.'],
      ['collision', 'Two different keys that land in the same slot.'],
      ['chaining', 'Each slot keeps a list, so colliding keys share the slot.'],
      ['load factor', 'Items ÷ slots: how long the lists are on average. Too high, and the table grows and rehashes.'],
    ],
    use: [
      'You look things up by a key again and again: a username, a word, a product code, "have I seen this before?".',
      'You don\'t care about order, only about "is it there?" and "what goes with it?", fast.',
    ],
    skip: 'You need the items in order, smallest to biggest or A to Z. A hash table scatters them on purpose. Keep a sorted list or a binary search tree (Library) instead.',
    code: [
      'Map<String, Integer> rooms = new HashMap<>();',
      'rooms.put("Ada", 1);                  // add: O(1) on average',
      'rooms.put("Flo", 3);',
      'rooms.containsKey("Flo");              // true, one look',
      'rooms.containsKey("Gil");              // false, still one look',
    ],
    codeNote: 'Every language ships one: HashMap and HashSet in Java, dict and set in Python, Map, Set and plain objects in JavaScript. Their hash functions are far better at spreading keys than adding up letters, and they grow the table for you.',
    traps: [
      'Searching other slots. If the key isn\'t in its own slot, it isn\'t in the table. That one look is the whole point.',
      'Using the quotient instead of the remainder. 33 ÷ 5 = 6 remainder 3: the slot is 3, not 6.',
      'Expecting order. Looping over a hash table gives the keys in whatever order the slots hold them, not the order you added them or A to Z.',
    ],
  },

  stack: {
    what: [
      'A stack is a collection where you can only add or remove things at one end, called the top.',
      'Think of it as a "most recent first" memory: whatever happened last gets handled first.',
    ],
    words: [
      ['top', 'The only item you can see or take off.'],
      ['push', 'Put a new item on top.'],
      ['pop', 'Take the top item off and get it back.'],
      ['peek', 'Look at the top item without taking it.'],
      ['LIFO', 'Last In, First Out. The rule every stack follows.'],
      ['O(1)', 'Takes the same tiny time whether the stack holds 3 items or 3 million.'],
    ],
    use: [
      'You need to undo or go back, in reverse order.',
      'Something has to finish before the thing that started it, like functions calling functions.',
      'Checking that brackets like ( [ { } ] ) open and close in the right order.',
    ],
    skip: 'You need items from the middle or the bottom. A stack makes you dig through everything above them.',
    code: [
      'Deque<String> plates = new ArrayDeque<>();',
      'plates.push("Mango");   // [Mango]',
      'plates.push("Kiwi");    // [Kiwi, Mango]',
      'plates.pop();           // "Kiwi": last in, first out',
      'plates.peek();          // "Mango": look at the top',
    ],
    codeNote:
      'In Java, ArrayDeque is the go-to stack. (There is an old Stack class too, but ArrayDeque is faster.)',
    traps: [
      'Popping an empty stack. Java throws an error, so check !plates.isEmpty() first.',
      'Mixing it up with a queue. A stack serves the newest first; a queue serves the oldest first.',
    ],
  },

  queue: {
    what: [
      'A queue is a line. Items join at the back and leave from the front, in the order they arrived.',
      'Use one whenever things must wait their turn and be handled fairly, one at a time.',
    ],
    words: [
      ['enqueue', 'Add an item to the back of the line.'],
      ['dequeue', 'Remove the item at the front.'],
      ['front / back', 'Also called head and tail.'],
      ['FIFO', 'First In, First Out. The rule every queue follows.'],
      ['O(1)', 'Joining or leaving takes the same time, however long the line is.'],
    ],
    use: [
      'Jobs must be done in the order they came in, like print jobs or support tickets.',
      'Work arrives faster than you can handle it and needs somewhere to wait.',
      'Exploring outward step by step, like breadth-first search at the City Map.',
    ],
    skip: 'The newest item should go first (that is a stack), or some items are more urgent than others (that is a priority queue).',
    code: [
      'Queue<String> line = new ArrayDeque<>();',
      'line.offer("Ana");   // join the back',
      'line.offer("Ben");',
      'line.poll();         // "Ana": front leaves first',
      'line.peek();         // "Ben" is at the front now',
    ],
    codeNote:
      'offer adds to the back and poll takes from the front. ArrayDeque does both instantly, however long the line gets.',
    traps: [
      'Mixing up the methods. On an ArrayDeque, push and pop work on the front like a stack, so stick to offer and poll for a queue.',
      'Dequeuing an empty line. poll() hands back null, so check for it before using the result.',
    ],
  },

  linked: {
    what: [
      'A linked list stores items as a chain. Each link, called a node, holds a value and a pointer to the next node.',
      'The nodes can live anywhere in memory. Only the pointers hold the chain together.',
    ],
    words: [
      ['node', 'One link in the chain: a value plus a next pointer.'],
      ['next', 'The pointer to the node after this one.'],
      ['head', 'The first node. It is your only way into the list.'],
      ['null', 'What the last node points to. It means "end of the line".'],
      ['traverse', 'Walk the list node by node, starting at the head.'],
    ],
    use: [
      'You add and remove items often, especially at the front.',
      'You move through items in order, like next song in a playlist.',
      'Building other structures, like stacks and queues.',
    ],
    skip: 'You need item number 500 right now. An array jumps straight to it; a linked list has to walk 500 steps.',
    code: [
      'class Car {',
      '  String value;',
      '  Car next;            // null until hooked',
      '  Car(String v) { value = v; }',
      '}',
      '',
      'Car coal = new Car("Coal");',
      'coal.next = new Car("Books"); // hook Books behind',
      '',
      'Car car = coal;           // start at the head',
      'while (car != null) {',
      '  System.out.println(car.value); // Coal, Books',
      '  car = car.next;',
      '}',
    ],
    codeNote:
      'A node is just a small class with a value and a next. Hooking two cars means setting next. Java also has a ready-made LinkedList class.',
    traps: [
      'Changing hooks in the wrong order. When inserting, point the new node at the next one first, or the rest of the train is lost.',
      'Walking off the end. Using a null pointer crashes with a NullPointerException, so stop when car is null.',
    ],
  },

  sort: {
    what: [
      'Sorting means putting items in order, like shortest to tallest.',
      'Bubble sort is the simplest way to do it: compare two neighbors, swap them if they are the wrong way round, and keep sweeping the list until nothing moves.',
    ],
    words: [
      ['pass', 'One sweep along the list from start to end.'],
      ['compare', 'Check two neighbors: is the left one bigger?'],
      ['swap', 'The two trade places.'],
      ['early exit', 'A pass with no swaps means the list is sorted, so stop.'],
      ['O(n²)', 'Double the list and it takes about four times as long.'],
    ],
    use: ['Learning how sorting works.', 'Tiny lists, or lists that are almost sorted already.'],
    skip: 'Anything bigger than a few dozen items. Use your language’s built-in sort, which uses much faster methods.',
    code: [
      'void bubbleSort(int[] a) {',
      '  for (int end = a.length - 1; end > 0; end--) {',
      '    boolean swapped = false;',
      '    for (int j = 0; j < end; j++) {',
      '      if (a[j] > a[j + 1]) {',
      '        int tmp = a[j];      // swap the two',
      '        a[j] = a[j + 1];',
      '        a[j + 1] = tmp;',
      '        swapped = true;',
      '      }',
      '    }',
      '    if (!swapped) break;     // nothing moved: sorted!',
      '  }',
      '}',
    ],
    codeNote:
      'In everyday Java you would just call Arrays.sort(a). It is built in and much faster.',
    traps: [
      'Reaching past the end. The inner loop stops one early, because a[j + 1] needs a neighbor. Go one further and Java throws an ArrayIndexOutOfBoundsException.',
      'Swapping without a temporary variable. Writing a[j] = a[j + 1] first wipes out the old a[j], so save it in tmp before you overwrite it.',
    ],
  },

  binary: {
    what: [
      'Binary search finds an item in a sorted list. Check the middle, then throw away the half the item cannot be in.',
      'Repeat on the half that is left until you find it or run out of places to look.',
    ],
    words: [
      ['sorted', 'Required. Without order, the middle tells you nothing.'],
      ['lo and hi', 'The two edges of where the item could still be.'],
      ['mid', 'The middle spot, halfway between lo and hi.'],
      ['O(log n)', 'Each check halves what is left, so a million items take about 20 checks.'],
      ['not found', 'When lo moves past hi, the item is not there.'],
    ],
    use: [
      'Searching a sorted list again and again.',
      'Guessing games and "find the first one that works" questions, like the first version where a bug appears.',
    ],
    skip: 'The list is not sorted and you only need to search once. Just check every item; sorting first costs more.',
    code: [
      'int find(int[] lockers, int target) {',
      '  int lo = 0, hi = lockers.length - 1;',
      '  while (lo <= hi) {',
      '    int mid = lo + (hi - lo) / 2;',
      '    if (lockers[mid] == target) return mid;',
      '    if (lockers[mid] < target) lo = mid + 1;',
      '    else hi = mid - 1;',
      '  }',
      '  return -1;  // not here',
      '}',
    ],
    codeNote:
      'It gives back the position of the target, or -1 when it is not there. Java has this built in too: Arrays.binarySearch(lockers, target).',
    traps: [
      'Off-by-one slips. Use lo <= hi and move to mid + 1 or mid - 1, or the search can loop forever.',
      'Searching unsorted data. Nothing crashes; you just get wrong answers, quietly.',
    ],
  },

  graph: {
    what: [
      'A graph is a set of things, called nodes, joined by links, called edges. Maps, friendships and web pages are all graphs.',
      'Breadth-first search (BFS) explores a graph in rings: everything 1 step from the start, then 2 steps, and so on. That is why it finds the route with the fewest steps.',
    ],
    words: [
      ['node', 'One thing in the graph, like a place or a person. Also called a vertex.'],
      ['edge', 'A link between two nodes, like a road or a friendship.'],
      ['neighbors', 'The nodes one edge away.'],
      ['visited', 'The places already found, so you never go round in circles.'],
      ['queue', 'Places found but not explored yet, kept in the order they were found.'],
    ],
    use: [
      'Finding the fewest steps, stops or moves between two things.',
      'Finding everything you can reach from a starting point.',
      'Going outward level by level, like friends of friends.',
    ],
    skip: 'Roads have different lengths. BFS counts stops, not miles; for the shortest distance you need Dijkstra’s algorithm.',
    code: [
      'Map<String, List<String>> roads = Map.of(',
      '    "Home", List.of("Park", "Shop"),',
      '    "Park", List.of("Pool"),',
      '    "Shop", List.of("Pool"),',
      '    "Pool", List.of());',
      '',
      'Set<String> seen = new HashSet<>(List.of("Home"));',
      'Queue<String> queue = new ArrayDeque<>(List.of("Home"));',
      'while (!queue.isEmpty()) {',
      '  String place = queue.poll();',
      '  System.out.println(place); // Home, Park, Shop, Pool',
      '  for (String next : roads.get(place)) {',
      '    if (seen.add(next)) queue.offer(next); // new place?',
      '  }',
      '}',
    ],
    codeNote:
      "The graph is stored as a list of neighbors for each place, called an adjacency list. seen.add returns false for a place you've already found.",
    traps: [
      'Forgetting the visited set. On a map with loops, the search goes round and round forever.',
      'Using a stack instead of a queue. That makes it depth-first search, which does not find the fewest stops.',
    ],
  },
};
