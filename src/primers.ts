/**
 * Bit's notebook: a short, plain-words guide to each stop's topic, for players who are new to code.
 * Each guide sticks to the handful of ideas that do most of the work: what it is, the words you'll
 * hear, when to use it, what it looks like in code, and the mistakes beginners make most.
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
  /** A tiny JavaScript example. */
  code: string[];
  /** One line under the code. */
  codeNote: string;
  /** The mistakes beginners make most. */
  traps: string[];
};

export const PRIMERS: Record<string, Primer> = {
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
      'const plates = [];',
      "plates.push('Mango'); // ['Mango']",
      "plates.push('Kiwi');  // ['Mango', 'Kiwi']",
      "plates.pop();   // 'Kiwi': last in, first out",
      "plates.at(-1);  // 'Mango': peek at the top",
    ],
    codeNote: 'In JavaScript a plain array works as a stack: push and pop both work on its end.',
    traps: [
      'Popping an empty stack. There is nothing to take, so check plates.length > 0 first.',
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
      'const line = [];',
      "line.push('Ana'); // join the back",
      "line.push('Ben');",
      "line.shift();  // 'Ana': front leaves first",
      "line[0];       // 'Ben' is at the front now",
    ],
    codeNote: 'An array makes a quick queue. With huge lines shift() slows down, because everyone behind steps forward, so real queues track the front instead.',
    traps: [
      'Using push with pop. pop takes from the back, so you have built a stack by accident.',
      'Dequeuing an empty line. You get undefined back, so check the length first.',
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
      "const coal  = { value: 'Coal',  next: null };",
      "const books = { value: 'Books', next: null };",
      'coal.next = books;        // hook Books behind Coal',
      '',
      'let car = coal;           // start at the head',
      'while (car !== null) {',
      '  console.log(car.value); // Coal, then Books',
      '  car = car.next;',
      '}',
    ],
    codeNote: 'A node is just an object with a value and a next. Hooking two cars means setting next.',
    traps: [
      'Changing hooks in the wrong order. When inserting, point the new node at the next one first, or the rest of the train is lost.',
      'Walking off the end. Always stop when the pointer is null.',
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
      'function bubbleSort(a) {',
      '  for (let end = a.length - 1; end > 0; end--) {',
      '    let swapped = false;',
      '    for (let j = 0; j < end; j++) {',
      '      if (a[j] > a[j + 1]) {',
      '        [a[j], a[j + 1]] = [a[j + 1], a[j]]; // swap',
      '        swapped = true;',
      '      }',
      '    }',
      '    if (!swapped) break; // nothing moved: sorted!',
      '  }',
      '  return a;',
      '}',
    ],
    codeNote: 'In everyday code you would write a.sort((x, y) => x - y) instead. It is built in and fast.',
    traps: [
      'Reaching past the end. The inner loop stops one early, because a[j + 1] needs a neighbor to exist.',
      'In JavaScript, [10, 9, 1].sort() gives [1, 10, 9]. Without a compare function, numbers are sorted like words.',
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
      ['mid', 'The middle spot: Math.floor((lo + hi) / 2).'],
      ['O(log n)', 'Each check halves what is left, so a million items take about 20 checks.'],
      ['not found', 'When lo moves past hi, the item is not there.'],
    ],
    use: [
      'Searching a sorted list again and again.',
      'Guessing games and "find the first one that works" questions, like the first version where a bug appears.',
    ],
    skip: 'The list is not sorted and you only need to search once. Just check every item; sorting first costs more.',
    code: [
      'function find(lockers, target) {',
      '  let lo = 0, hi = lockers.length - 1;',
      '  while (lo <= hi) {',
      '    const mid = Math.floor((lo + hi) / 2);',
      '    if (lockers[mid] === target) return mid;',
      '    if (lockers[mid] < target) lo = mid + 1;',
      '    else hi = mid - 1;',
      '  }',
      '  return -1; // not here',
      '}',
    ],
    codeNote: 'It gives back the position of the target, or -1 when it is not in the list.',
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
      'const roads = {',
      "  Home: ['Park', 'Shop'],",
      "  Park: ['Pool'],",
      "  Shop: ['Pool'],",
      '  Pool: [],',
      '};',
      "const seen = new Set(['Home']);",
      "const queue = ['Home'];",
      'while (queue.length > 0) {',
      '  const place = queue.shift();',
      '  console.log(place); // Home, Park, Shop, Pool',
      '  for (const next of roads[place]) {',
      '    if (seen.has(next)) continue;',
      '    seen.add(next);',
      '    queue.push(next);',
      '  }',
      '}',
    ],
    codeNote: 'The graph is stored as a list of neighbors for each place, called an adjacency list.',
    traps: [
      'Forgetting the visited set. On a map with loops, the search goes round and round forever.',
      'Using a stack instead of a queue. That makes it depth-first search, which does not find the fewest stops.',
    ],
  },
};
