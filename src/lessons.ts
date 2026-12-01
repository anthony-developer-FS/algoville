import type React from 'react';
import { C } from './theme';
import type { SceneProps, Step } from './scenes/types';
import { buildStackSteps, StackScene } from './scenes/StackScene';
import { buildQueueSteps, QueueScene } from './scenes/QueueScene';
import { buildLinkedListSteps, LinkedListScene } from './scenes/LinkedListScene';
import { buildSortSteps, SortScene } from './scenes/SortScene';
import { buildBinarySearchSteps, BinarySearchScene } from './scenes/BinarySearchScene';
import { buildGraphSteps, GraphScene } from './scenes/GraphScene';
import { BubbleGame } from './games/bubble/BubbleGame';
import type { GameProps } from './game/types';
import type { SpeedInfo } from './components/SpeedPanel';

export type Question = { q: string; options: string[]; answer: number; why: string };

export type Lesson = {
  id: string;
  place: string;
  icon: string;
  topic: string;
  hook: string;
  accent: string;
  stage: string;
  stageH: number;
  build: () => Step<any>[];
  Scene: React.ComponentType<SceneProps<any>>;
  explain: string[];
  mapping: [string, string][];
  costs: [string, string][];
  seenIn: string;
  quiz: Question[];
  /** The mini-game for the play step, when the stop has one. */
  Game?: React.ComponentType<GameProps>;
  /** One line under "Your turn: play it". Falls back to a generic line when not set. */
  playBlurb?: string;
  /** Big O breakdown and mini race, for the stops that teach an algorithm. */
  speed?: SpeedInfo;
};

export const LESSONS: Lesson[] = [
  {
    id: 'stack',
    place: 'Pancake Diner',
    icon: '🥞',
    topic: 'Stack',
    hook: 'The last plate on the pile is the first one served.',
    accent: C.tomato,
    stage: '#FFE3D6',
    stageH: 250,
    build: buildStackSteps,
    Scene: StackScene,
    explain: [
      'A stack is a pile where you only touch the top. Adding is called push, removing is called pop.',
      'Because the newest item is always on top, the last thing in is the first thing out. That rule is called LIFO.',
    ],
    mapping: [
      ['Plate', 'Item'],
      ['Putting a plate on top', 'push()'],
      ['Customer takes the top plate', 'pop()'],
      ['Glancing at the top plate', 'peek()'],
    ],
    costs: [
      ['push', 'O(1)'],
      ['pop', 'O(1)'],
      ['find a plate deep inside', 'O(n)'],
    ],
    seenIn: 'Undo buttons, the browser back button, and how your computer keeps track of functions calling functions.',
    quiz: [
      { q: 'The cook pushes Mango, then Kiwi, then Lime. A customer pops one plate. Which one do they get?', options: ['Mango', 'Kiwi', 'Lime'], answer: 2, why: 'Lime went on last, so it sits on top and comes off first.' },
      { q: 'You type "c", "a", "t" and press Undo once. Which letter disappears?', options: ['c', 't', 'All three'], answer: 1, why: 'Undo history is a stack. The most recent action, typing "t", is undone first.' },
      { q: 'How long does a push take when the stack already has a million plates?', options: ['About the same as with 1 plate', 'A million times longer', 'It depends on the flavor'], answer: 0, why: 'You only ever touch the top, so push is O(1): instant no matter the size.' },
    ],
  },
  {
    id: 'queue',
    place: 'Corner Café',
    icon: '☕',
    topic: 'Queue',
    hook: 'First in line, first to get coffee.',
    accent: C.pool,
    stage: '#D9F4EE',
    stageH: 270,
    build: buildQueueSteps,
    Scene: QueueScene,
    explain: [
      'A queue is a line. New items join at the back (enqueue), and items leave from the front (dequeue).',
      'Whoever arrives first is served first. That rule is called FIFO, and it keeps things fair.',
    ],
    mapping: [
      ['Customer', 'Item'],
      ['Joining the back of the line', 'enqueue()'],
      ['Getting served at the counter', 'dequeue()'],
      ['Front and back of the line', 'head and tail'],
    ],
    costs: [
      ['enqueue', 'O(1)'],
      ['dequeue', 'O(1)'],
      ['find someone in the middle', 'O(n)'],
    ],
    seenIn: 'Printer jobs, messages waiting to send, video game matchmaking, and breadth-first search on maps.',
    quiz: [
      { q: 'Ana, then Ben, then Cy join the line. Who is served second?', options: ['Ana', 'Ben', 'Cy'], answer: 1, why: 'Ana is first in, so first out. Ben is next.' },
      { q: 'Which of these behaves like a queue?', options: ['A pile of dirty dishes', 'Songs in an "up next" playlist', 'Your browser back button'], answer: 1, why: 'Songs play in the order they were added: first in, first out.' },
      { q: 'Where does a new customer go?', options: ['The front', 'The middle', 'The back'], answer: 2, why: 'Enqueue always adds to the back, so nobody cuts in.' },
    ],
  },
  {
    id: 'linked',
    place: 'Train Yard',
    icon: '🚂',
    topic: 'Linked list',
    hook: 'Each car only knows the car hooked behind it.',
    accent: '#3B7DD8',
    stage: '#DCEBFF',
    stageH: 270,
    build: buildLinkedListSteps,
    Scene: LinkedListScene,
    explain: [
      'A linked list is a chain of nodes. Each node holds a value and a pointer to the next node. The first node is the head.',
      'Adding or removing a car just means changing hooks, so nothing else has to shift. The catch: to reach a car, you have to walk from the head.',
    ],
    mapping: [
      ['Train car', 'Node'],
      ['Cargo inside', 'Value'],
      ['Hook to the next car', 'next pointer'],
      ['Engine', 'Head'],
    ],
    costs: [
      ['insert after a known car', 'O(1)'],
      ['find a car', 'O(n)'],
      ['remove the head', 'O(1)'],
    ],
    seenIn: 'Music playlists with next and previous, browser history, and the inner workings of many stacks and queues.',
    quiz: [
      { q: 'To reach the 4th car, what must the conductor do?', options: ['Jump straight to it', 'Walk from the engine through cars 1 to 3', 'Ask car 4 to come forward'], answer: 1, why: 'Cars only know their neighbor behind them, so you follow hooks from the head.' },
      { q: 'You insert a new car after Books. How many hooks change?', options: ['Two', 'Every hook behind it', 'None'], answer: 0, why: 'The new car hooks to the next car, then Books hooks to the new car. Nobody else moves.' },
      { q: 'What does the last car point to?', options: ['The engine', 'Nothing (null)', 'Itself'], answer: 1, why: 'The last node has no next car, so its pointer is empty, usually called null.' },
    ],
  },
  {
    id: 'sort',
    place: 'Photo Day',
    icon: '📸',
    topic: 'Bubble sort',
    hook: 'Neighbors swap until the tallest bubble to the back.',
    accent: '#E0457B',
    stage: '#FFE0EA',
    stageH: 300,
    build: buildSortSteps,
    Scene: SortScene,
    Game: BubbleGame,
    playBlurb: 'Sort the line yourself. One clean round clears the stop.',
    speed: {
      best: { growth: 'n', plain: 'Already in order: one pass with no swaps, then done.' },
      average: { growth: 'n2', plain: 'A jumbled line: every kid gets compared with almost every other kid.' },
      worst: { growth: 'n2', plain: 'Tallest to shortest: every comparison is a swap.' },
      space: 'O(1) extra: kids just trade places in the line.',
      stable: true,
      example: '1,000 kids in the worst case: about 500,000 comparisons.',
      race: [
        { label: 'Bubble sort', growth: 'n2' },
        { label: 'Walking the line once', growth: 'n' },
      ],
    },
    explain: [
      'Bubble sort walks down the line comparing neighbors. If they are out of order, they swap.',
      'After each pass, the biggest unsorted item has bubbled to the end. Repeat until a pass makes no swaps.',
    ],
    mapping: [
      ['Kid', 'Array element'],
      ['Height', 'Value being compared'],
      ['Two neighbors comparing', 'if a[j] > a[j+1]'],
      ['Trading places', 'swap'],
    ],
    costs: [
      ['worst case', 'O(n²)'],
      ['already sorted', 'O(n)'],
      ['extra space', 'O(1)'],
    ],
    seenIn: 'Teaching! Real apps use faster sorts like merge sort or quicksort, but they share the same compare-and-move idea.',
    quiz: [
      { q: 'After the first full pass, where is the tallest kid?', options: ['At the front', 'At the very end', 'Anywhere'], answer: 1, why: 'The tallest wins every comparison, so they keep swapping right until they reach the end.' },
      { q: 'Heights are 2, 1, 3. What happens on the first comparison?', options: ['2 and 1 swap', 'Nothing', '1 and 3 swap'], answer: 0, why: '2 is taller than 1, so they are out of order and swap.' },
      { q: 'When can bubble sort stop early?', options: ['After one pass, always', 'When a whole pass makes no swaps', 'Never'], answer: 1, why: 'No swaps means every neighbor is already in order, so the line is sorted.' },
    ],
  },
  {
    id: 'binary',
    place: 'Locker Hall',
    icon: '🔐',
    topic: 'Binary search',
    hook: 'Peek in the middle and throw away half.',
    accent: '#7A5C00',
    stage: '#FFF1C2',
    stageH: 270,
    build: buildBinarySearchSteps,
    Scene: BinarySearchScene,
    speed: {
      best: { growth: 'o1', plain: 'Lucky: the very first middle locker is the one.' },
      average: { growth: 'logn', plain: "Each peek throws away half, so it's a handful of peeks." },
      worst: { growth: 'logn', plain: "Even when it's not there, you run out of halves fast." },
      space: 'O(1) extra: just remember lo and hi.',
      example: '1,000,000 lockers: about 20 peeks.',
      race: [
        { label: 'Binary search', growth: 'logn' },
        { label: 'Checking every locker', growth: 'n' },
      ],
    },
    explain: [
      'Binary search finds a value in a sorted list. Look at the middle: if it is too small, ignore the left half. Too big, ignore the right half.',
      'Every peek cuts the problem in half, so even a million lockers take about 20 peeks.',
    ],
    mapping: [
      ['Row of numbered lockers', 'Sorted array'],
      ['Middle locker', 'mid = (lo + hi) / 2'],
      ['Ignoring a side', 'Move lo or hi'],
      ['Number of peeks', 'Comparisons'],
    ],
    costs: [
      ['search', 'O(log n)'],
      ['1,000,000 lockers', '~20 peeks'],
      ['needs', 'sorted data'],
    ],
    seenIn: 'Looking up a word in a dictionary, the "guess my number" game, and database indexes.',
    quiz: [
      { q: 'Lockers go 1 to 100. You are looking for 80 and peek at 50. What next?', options: ['Search 1 to 49', 'Search 51 to 100', 'Start over from 1'], answer: 1, why: '80 is bigger than 50 and the lockers are sorted, so it must be on the right.' },
      { q: 'Why must the lockers be sorted?', options: ['So they look neat', 'So one peek tells you which half to throw away', 'It does not matter'], answer: 1, why: 'Order is what lets a single comparison rule out a whole half.' },
      { q: 'Roughly how many peeks for 1,000 sorted lockers?', options: ['About 10', 'About 500', 'About 1,000'], answer: 0, why: 'Halving 1,000 again and again reaches 1 after about 10 steps.' },
    ],
  },
  {
    id: 'graph',
    place: 'City Map',
    icon: '🗺️',
    topic: 'Graphs and BFS',
    hook: 'Ripple out from home to find the fewest stops.',
    accent: '#2F8F3A',
    stage: '#E3F5D8',
    stageH: 320,
    build: buildGraphSteps,
    Scene: GraphScene,
    explain: [
      'A graph is a set of places (nodes) joined by roads (edges). Maps, friendships, and the web are all graphs.',
      'Breadth-first search visits everything 1 stop away, then 2 stops, and so on, using a queue. The first time it reaches a place is the shortest route there.',
    ],
    mapping: [
      ['Place in town', 'Node (vertex)'],
      ['Road', 'Edge'],
      ['Waiting line of places to visit', 'Queue'],
      ['Ripple number', 'Distance'],
    ],
    costs: [
      ['BFS', 'O(V + E)'],
      ['V', 'places'],
      ['E', 'roads'],
    ],
    seenIn: 'Map directions, "people you may know" suggestions, and finding the fewest moves in a puzzle.',
    quiz: [
      { q: 'Which places does BFS visit right after Home?', options: ['The farthest ones', 'Everything one road away', 'A random place'], answer: 1, why: 'BFS ripples outward: all 1-stop places come before any 2-stop place.' },
      { q: 'What helper does BFS use to remember who to visit next?', options: ['A stack', 'A queue', 'A sorted list'], answer: 1, why: 'A queue keeps places in the order they were discovered, which makes the ripples.' },
      { q: 'In a friendship graph, what is an edge?', options: ['A person', 'A friendship between two people', 'A birthday'], answer: 1, why: 'People are nodes, and each friendship connecting two of them is an edge.' },
    ],
  },
];
