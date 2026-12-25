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
import { buildRacetrackSteps, RacetrackScene } from './scenes/RacetrackScene';
import { RacetrackGame } from './games/racetrack/RacetrackGame';
import type { GameProps } from './game/types';
import type { SpeedInfo } from './components/SpeedPanel';
import type { ExplainPage } from './components/Explainer';
import { CodeSpotterGame, DoublingGame, ShrinkLabelGame } from './games/racetrack/PracticeGames';
import { LockerGame } from './games/lockers/LockerGame';
import { GuessNumberGame, PeekCounterGame, SortedOrNotGame } from './games/lockers/PracticeGames';
import { ServingOrderGame, TopOfPileGame } from './games/stack/PracticeGames';
import { DinerGame } from './games/stack/DinerGame';
import { FrontOfLineGame, StackOrQueueGame } from './games/queue/PracticeGames';
import { CafeGame } from './games/cafe/CafeGame';
import { FollowHooksGame, HookFixerGame } from './games/linked/PracticeGames';
import { TrainGame } from './games/train/TrainGame';
import { OnePassGame, SwapCounterGame } from './games/bubble/PracticeGames';
import { FewestRoadsGame, RippleOrderGame } from './games/graph/PracticeGames';
import { CityMapGame } from './games/citymap/CityMapGame';
import { buildArraySteps, ArrayScene } from './scenes/ArrayScene';
import { EggGame } from './games/eggs/EggGame';
import { SlideCounterGame, SlotSpotterGame } from './games/eggs/PracticeGames';
import { buildDynamicArraySteps, DynamicArrayScene } from './scenes/DynamicArrayScene';
import { BusGame } from './games/bus/BusGame';
import { CopyCounterGame, NextBusGame } from './games/bus/PracticeGames';
import { buildGridSteps, GridScene } from './scenes/GridScene';
import { TheaterGame } from './games/theater/TheaterGame';
import { SeatSpotterGame, TicketMachineGame } from './games/theater/PracticeGames';
import { buildLinearSearchSteps, LinearSearchScene } from './scenes/LinearSearchScene';
import { MAIL_ACCENT, MAIL_STAGE, MailGame } from './games/mail/MailGame';
import { CheckCounterGame, StopOrGoGame } from './games/mail/PracticeGames';
import { buildHashSteps, HashScene } from './scenes/HashScene';
import { HOTEL_ACCENT, HOTEL_STAGE, HotelGame } from './games/hotel/HotelGame';
import { BunkBedsGame, RoomMachineGame } from './games/hotel/PracticeGames';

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
  /** quiz rounds: each retry serves the next round so players never repeat answers they were just shown */
  rounds: Question[][];
  /** The mini-game for the play step, when the stop has one. */
  Game?: React.ComponentType<GameProps>;
  /** One line under "Your turn: play it". Falls back to a generic line when not set. */
  playBlurb?: string;
  /** Big O breakdown and mini race, for the stops that teach an algorithm. */
  speed?: SpeedInfo;
  /** A short page-by-page walkthrough after the scene, for topics that need a little more explaining. */
  pages?: { title: string; list: ExplainPage[] };
  /** Extra practice games, each different from the main game. They don't clear the stop. */
  practice?: Practice[];
};

export type Practice = { id: string; name: string; icon: string; blurb: string; Game: React.ComponentType<GameProps> };

export const LESSONS: Lesson[] = [
  {
    id: 'racetrack',
    place: 'Big O Racetrack',
    icon: '🏁',
    topic: 'Big O',
    hook: 'Some ways of working stay fast even when the job gets huge.',
    accent: C.tomato,
    stage: '#FBEBD5',
    stageH: 300,
    build: buildRacetrackSteps,
    Scene: RacetrackScene,
    explain: [
      'Big O describes how much work a job takes as the input grows. The input size is called n: the number of eggs, mailboxes, kids or lockers.',
      'It is not about seconds on one computer. It is about the shape of the growth. Double n, and O(1) work stays the same, O(log n) work adds one step, O(n) work doubles, and O(n²) work quadruples.',
      'That is why a smart idea matters most on big inputs. On 8 items every runner finishes quickly. On a million, the slow ones never catch up.',
    ],
    mapping: [
      ['The track length', 'n, the input size'],
      ['A runner', 'An algorithm'],
      ['Steps to the finish', 'Running time'],
      ['Flash teleports', 'O(1), constant'],
      ['Halver jumps half of what is left', 'O(log n), logarithmic'],
      ['Walker steps once per item', 'O(n), linear'],
      ['Doubler runs back after every item', 'O(n²), quadratic'],
    ],
    costs: [
      ['Flash', 'O(1)'],
      ['Halver', 'O(log n)'],
      ['Walker', 'O(n)'],
      ['Doubler', 'O(n²)'],
    ],
    seenIn: 'Every stop in town. Each sort and search stop has a "How fast is it?" panel where these runners race again.',
    rounds: [
      [
        { q: 'The track grows from 1,000 items to 2,000. How many more steps does Walker, O(n), need?', options: ['The same number', 'About twice as many', 'Four times as many'], answer: 1, why: 'Walker takes one step per item, so twice the items means twice the steps.' },
        { q: 'Which job is an O(1) job, like Flash?', options: ['Grab egg 7 from the carton', 'Check every mailbox', 'Compare every pair of kids'], answer: 0, why: 'You reach straight into slot 7. The size of the carton does not matter.' },
        { q: 'On a track 1,000 items long, about how many jumps does Halver need?', options: ['About 10', 'About 500', 'About 1,000'], answer: 0, why: 'Halving 1,000 again and again reaches 1 after about 10 halvings, because 2¹⁰ is 1,024.' },
      ],
      [
        { q: 'With only 8 items, which is true?', options: ['Doubler never finishes', 'Every runner finishes before long', 'Walker beats Flash'], answer: 1, why: 'Doubler needs 64 steps on 8 items. Small inputs hide the difference. Big ones show it.' },
        { q: 'Everyone at a party shakes hands with everyone else. Which runner is that?', options: ['Halver, O(log n)', 'Walker, O(n)', 'Doubler, O(n²)'], answer: 2, why: 'Each of the n guests shakes about n hands, so the work grows like n × n.' },
        { q: 'n doubles. Whose work does not change at all?', options: ['Flash, O(1)', 'Halver, O(log n)', 'Walker, O(n)'], answer: 0, why: 'O(1) means the same amount of work however big n gets. Halver needs one more jump.' },
      ],
      [
        { q: 'Finding a word in a sorted dictionary by opening it in the middle each time is like...', options: ['Flash', 'Halver', 'Doubler'], answer: 1, why: 'Every look throws away half of the pages that are left: O(log n).' },
        { q: 'What does the n in O(n) stand for?', options: ['The number of seconds', 'The size of the input', 'The number of runners'], answer: 1, why: 'n is how many items the job works on: eggs, kids, mailboxes or lockers.' },
        { q: 'At one step a second, Doubler takes about 12 days on 1,000 items. How long does Walker take?', options: ['About 17 minutes', 'About 6 days', 'About 1 second'], answer: 0, why: 'Walker needs 1,000 steps: 1,000 seconds is about 17 minutes.' },
      ],
    ],
    Game: RacetrackGame,
    pages: {
      title: 'Big O in four pages',
      list: [
        {
          title: '1. What is n?',
          body: [
            'n is the size of the job: how many eggs in the carton, kids in the line, or lockers in the hall.',
            'Big O answers one question: when n gets bigger, how much more work is there?',
          ],
          table: [
            ['Job', 'n is…'],
            ['Grab egg 7', 'the eggs in the carton'],
            ['Check every mailbox', 'the mailboxes on the street'],
            ['Compare every pair of kids', 'the kids in the class'],
          ],
          takeaway: 'Big O is about the size of the input, not the speed of the computer.',
        },
        {
          title: '2. Count steps, not seconds',
          body: [
            'A fast computer and a slow one take different seconds for the same job. So instead we count steps, and watch what happens when n doubles.',
          ],
          table: [
            ['Runner', 'n = 10', 'n = 20', 'n = 40'],
            ['Flash O(1)', '1', '1', '1'],
            ['Halver O(log n)', '4', '5', '6'],
            ['Walker O(n)', '10', '20', '40'],
            ['Doubler O(n²)', '100', '400', '1,600'],
          ],
          takeaway: 'Double n: Flash stays put, Halver adds 1, Walker doubles, Doubler quadruples.',
        },
        {
          title: '3. Spot it in code',
          body: ['You can often read Big O straight off the loops.'],
          code: [
            'x = eggs[7] // no loop: O(1)',
            'while (n > 1) n = n / 2 // halving: O(log n)',
            'for (egg of eggs) count++ // one loop: O(n)',
            'for (a of kids) // loop in a loop: O(n²)',
            '  for (b of kids) cmp(a, b)',
          ],
          takeaway: 'Two loops one after another add up (n + n): still O(n). A loop inside a loop multiplies (n × n).',
        },
        {
          title: '4. Drop the small stuff',
          body: [
            'Big O keeps only the part that grows fastest, and drops numbers in front. When n is a million, the + 100 or the × 2 barely matters next to the shape of the growth.',
            'And it usually describes the worst case: the most work the job could take.',
          ],
          table: [
            ['Full count', 'Big O'],
            ['2n + 5', 'O(n)'],
            ['n² + n', 'O(n²)'],
            ['3 log n + 10', 'O(log n)'],
            ['7', 'O(1)'],
          ],
          takeaway: 'Ready? The runner game and three practice games below put all four pages to work.',
        },
      ],
    },
    practice: [
      { id: 'doubling', name: 'Doubling Detective', icon: '🔎', blurb: 'n doubles. How many steps now?', Game: DoublingGame },
      { id: 'code', name: 'Code Spotter', icon: '💻', blurb: 'Read a few lines of code and pick its runner.', Game: CodeSpotterGame },
      { id: 'shrink', name: 'Shrink the Label', icon: '✂️', blurb: 'Turn O(3n + 2) into the runner it really is.', Game: ShrinkLabelGame },
    ],
    playBlurb: 'Give every everyday job its runner, then call the finishing order. One clean round clears it.',
  },
  {
    id: 'egg-market',
    place: 'Egg Market',
    icon: '🥚',
    topic: 'Array',
    hook: 'Numbered slots in a row: reach any egg in one move.',
    accent: '#B5651D',
    stage: '#FFF4DC',
    stageH: 260,
    build: buildArraySteps,
    Scene: ArrayScene,
    Game: EggGame,
    playBlurb: 'Run the egg stall: grab eggs by slot number, then squeeze a new egg in by sliding eggs from the end. One clean round clears it.',
    pages: {
      title: 'Arrays in four pages',
      list: [
        {
          title: '1. Numbered slots',
          body: [
            'An array is a row of slots, all the same size, side by side. Each slot has a number called its index.',
            'The first index is 0, not 1. So a carton of 6 slots is numbered 0 to 5, and the last index is always one less than the size.',
          ],
          table: [
            ['Slot (index)', '0', '1', '2', '3'],
            ['Egg', 'Brown', 'White', 'Blue', 'Gold'],
          ],
          takeaway: 'eggs[2] means "the egg in slot 2", which is the third egg. Blue.',
        },
        {
          title: '2. One reach',
          body: [
            'Because every slot is the same size and they sit in a row, the computer can work out where slot 7 is with one sum: start of the carton + 7 × slot size. No walking along.',
            'That is why reading or replacing any slot is O(1): just as quick in a carton of 6 as in a carton of a million.',
          ],
          table: [
            ['Job', 'Steps for 6 eggs', 'Steps for 1,000,000'],
            ['Read eggs[i]', '1', '1'],
            ['Replace eggs[i]', '1', '1'],
            ['Find the Gold egg (no idea where)', 'up to 6', 'up to 1,000,000'],
          ],
          takeaway: 'Knowing the index is the superpower. Knowing only what you want still means looking slot by slot.',
        },
        {
          title: '3. Squeezing in',
          body: [
            'Slots can\'t stretch. To put a new egg into slot 1, every egg from slot 1 on slides one slot right first.',
            'Always start from the end, sliding each egg into the empty slot next to it. Start from the front and you crush the egg next door.',
          ],
          table: [
            ['Step', 'Carton (slots 0 to 5)', 'Slides'],
            ['start', 'Brown White Blue Gold _ _', '0'],
            ['Gold 3 → 4', 'Brown White Blue _ Gold _', '1'],
            ['Blue 2 → 3', 'Brown White _ Blue Gold _', '2'],
            ['White 1 → 2', 'Brown _ White Blue Gold _', '3'],
            ['Pink into 1', 'Brown Pink White Blue Gold _', '3'],
          ],
          takeaway: 'Squeezing in costs one slide per egg after the slot: up to n slides, O(n). Adding at the end costs nothing.',
        },
        {
          title: '4. An array in code',
          body: ['Square brackets with an index read or write one slot. Making room means a loop that walks backwards from the end.'],
          code: [
            'eggs = ["Brown", "White", "Blue", "Gold", null, null]',
            'x = eggs[2] // read slot 2: "Blue", O(1)',
            'eggs[0] = "Cream" // replace slot 0, O(1)',
            'for (i = 3; i >= 1; i--) // from the end...',
            '  eggs[i + 1] = eggs[i] // ...slide each egg right',
            'eggs[1] = "Pink" // the gap is ready',
          ],
          takeaway: 'Ready? The egg stall game and two practice games below put it to work.',
        },
      ],
    },
    explain: [
      'An array is a row of numbered slots. The numbers are called indexes, and they start at 0.',
      'Jumping to any index takes one step, however big the array. But putting something in the middle means sliding everything after it over by one.',
    ],
    mapping: [
      ['Egg carton', 'Array'],
      ['Slot number', 'Index (starts at 0)'],
      ['Reaching into slot 2', 'eggs[2]'],
      ['Sliding eggs to make room', 'Shifting elements'],
    ],
    costs: [
      ['read or replace eggs[i]', 'O(1)'],
      ['add at the end (with room)', 'O(1)'],
      ['squeeze into the middle', 'O(n)'],
      ['find an egg, index unknown', 'O(n)'],
    ],
    practice: [
      { id: 'spot', name: 'Slot Spotter', icon: '🔢', blurb: 'Read eggs[3] off the carton, or say which slot an egg is in.', Game: SlotSpotterGame },
      { id: 'slides', name: 'Slide Counter', icon: '↔️', blurb: 'Add or take out an egg. How many eggs have to slide?', Game: SlideCounterGame },
    ],
    seenIn: 'Almost everywhere: a list of high scores, the pixels in a photo, the letters in a word, and the rows of a spreadsheet.',
    rounds: [
      [
        { q: 'A carton has eggs in slots 0, 1, 2 and 3. Which slot holds the first egg?', options: ['Slot 0', 'Slot 1', 'Slot 4'], answer: 0, why: 'Array indexes start at 0, so the first egg is eggs[0].' },
        { q: 'How long does reading eggs[500] take in a carton of 1,000 eggs?', options: ['One step, same as eggs[0]', '500 steps', '1,000 steps'], answer: 0, why: 'The computer works out where slot 500 is with one sum and jumps straight there: O(1).' },
        { q: 'You squeeze a new egg into slot 0 of a carton holding 5 eggs. How many eggs slide?', options: ['0', '1', '5'], answer: 2, why: 'Every egg from slot 0 on slides one slot right to make room: all 5.' },
      ],
      [
        { q: 'An array has 10 slots. What is the index of the last one?', options: ['10', '9', '11'], answer: 1, why: 'Counting starts at 0, so 10 slots are numbered 0 to 9.' },
        { q: 'To make room in slot 1, which egg slides first?', options: ['The egg in slot 1', 'The last egg', 'Any egg'], answer: 1, why: 'Start from the end and slide each egg into the empty slot next to it. Sliding slot 1 first would crush the egg in slot 2.' },
        { q: 'Where is it cheapest to add an egg, if there is room?', options: ['At the front', 'In the middle', 'At the end'], answer: 2, why: 'Nothing sits after the end, so no egg has to slide: O(1).' },
      ],
      [
        { q: 'eggs = [Brown, White, Blue]. What is eggs[1]?', options: ['Brown', 'White', 'Blue'], answer: 1, why: 'Index 1 is the second slot, because index 0 is the first.' },
        { q: 'You want the Gold egg but don\'t know its slot. How long can finding it take?', options: ['One step', 'Up to n steps', 'Always exactly 2 steps'], answer: 1, why: 'Without the index you check slot after slot. That is O(n): searching, not reaching.' },
        { q: 'What happens with eggs[6] in a carton of 6 slots?', options: ['You get the last egg', 'An error: there is no slot 6', 'You get the first egg'], answer: 1, why: 'The slots are 0 to 5. Asking for slot 6 is "index out of bounds", a classic bug.' },
      ],
    ],
  },
  {
    id: 'bus-depot',
    place: 'Bus Depot',
    icon: '🚌',
    topic: 'Dynamic array',
    hook: 'When the bus is full, swap for one twice the size.',
    accent: '#1D5F8A',
    stage: '#E4F0F6',
    stageH: 320,
    build: buildDynamicArraySteps,
    Scene: DynamicArrayScene,
    Game: BusGame,
    playBlurb: 'Run the depot: board riders, and when every seat is taken, pick the next bus and move everyone over. One clean round clears it.',
    pages: {
      title: 'Dynamic arrays in four pages',
      list: [
        {
          title: '1. A bus that fills up',
          body: [
            'An array has a fixed number of slots, like seats on a bus. But often you don\'t know how many riders are coming.',
            'A dynamic array keeps two numbers: the capacity (how many seats the bus has) and the size (how many riders are aboard). While size is less than capacity, a new rider just takes the next seat.',
          ],
          table: [
            ['Seat', '0', '1', '2', '3'],
            ['Rider', 'Ava', 'Ben', 'Cleo', '(free)'],
          ],
          takeaway: 'Size 3, capacity 4. Boarding at the end is one move while there is a free seat.',
        },
        {
          title: '2. The swap',
          body: [
            'When every seat is taken, the seats can\'t stretch. So a new, bigger bus pulls up, and every rider moves over to the same seat number, one at a time.',
            'Each move is a copy. A swap with n riders aboard costs n copies, so that one boarding is O(n). Only then does the new rider get on.',
          ],
          table: [
            ['Step', 'Old bus (2)', 'New bus (4)', 'Copies'],
            ['full', 'Ava Ben', '_ _ _ _', '0'],
            ['Ava moves', '_ Ben', 'Ava _ _ _', '1'],
            ['Ben moves', '_ _', 'Ava Ben _ _', '2'],
            ['Cleo boards', '(gone)', 'Ava Ben Cleo _', '2'],
          ],
          takeaway: 'Board before the swap and there is no seat. Swap first, then board.',
        },
        {
          title: '3. Why double?',
          body: [
            'If the new bus had just one more seat, it would be full again after the very next rider, and everyone would move again. Every boarding would copy the whole bus.',
            'Doubling makes swaps rare. Each swap copies everyone, but then that many riders board free. Spread out, it is less than two copies per rider: O(1) on average, called amortized O(1).',
          ],
          table: [
            ['Riders', 'Copies, one seat bigger', 'Copies, double'],
            ['5', '9', '6'],
            ['100', '4,949', '126'],
            ['1,000', '499,499', '1,022'],
          ],
          takeaway: 'Grow by a multiple, never by a fixed amount. (Starting from 2 seats.)',
        },
        {
          title: '4. A dynamic array in code',
          body: ['Python\'s list and Java\'s ArrayList are dynamic arrays: they grow for you. Under the hood, adding looks like this.'],
          code: [
            'if size == capacity: // the bus is full',
            '  bigger = new array(capacity * 2) // double it',
            '  for i in 0 .. size - 1: bigger[i] = seats[i] // copy',
            '  seats = bigger; capacity = capacity * 2',
            'seats[size] = rider // board at the end',
            'size = size + 1',
          ],
          takeaway: 'Ready? The depot game and two practice games below put it to work.',
        },
      ],
    },
    explain: [
      'A dynamic array is an array that can grow. It has a capacity (seats on the bus) and a size (riders aboard).',
      'Adding at the end takes one step while there is room. When it is full, it moves everything into a new array twice as big. That copy is slow, but it happens so rarely that adding is O(1) on average.',
    ],
    mapping: [
      ['Bus', 'Array underneath'],
      ['Seats on the bus', 'Capacity'],
      ['Riders aboard', 'Size'],
      ['Swapping to a bigger bus', 'Resizing (copy into a new array)'],
      ['Twice the seats', 'Doubling the capacity'],
    ],
    costs: [
      ['add at the end, with room', 'O(1)'],
      ['add that triggers a swap', 'O(n)'],
      ['add at the end, on average', 'O(1) amortized'],
      ['read or replace seat i', 'O(1)'],
    ],
    practice: [
      { id: 'next-bus', name: 'Next Bus', icon: '🚏', blurb: 'A rider is waiting. Board now, or swap first? And how big is the next bus?', Game: NextBusGame },
      { id: 'copies', name: 'Copy Counter', icon: '🧮', blurb: 'Count the copies a swap takes, and see why doubling beats one seat at a time.', Game: CopyCounterGame },
    ],
    seenIn: 'Every growing list in an app: Python lists, Java ArrayLists, JavaScript arrays, your chat history and a shopping cart.',
    rounds: [
      [
        { q: 'A bus has 4 seats and 4 riders. A new rider arrives. What happens first?', options: ['The rider squeezes in', 'Swap to a bigger bus and move everyone', 'The rider waits forever'], answer: 1, why: 'Every seat is taken and seats can\'t stretch, so the bus swaps first. Then the rider boards.' },
        { q: 'The 4-seat bus is full. How many seats should the next bus have?', options: ['5', '8', '4'], answer: 1, why: 'Double it. A 5-seat bus would be full again after one more rider, and everyone would move again.' },
        { q: 'Swapping a full 8-seat bus for a 16-seat bus takes how many copies?', options: ['1', '8', '16'], answer: 1, why: 'Each of the 8 riders moves over once. The empty seats on the new bus need no copying.' },
      ],
      [
        { q: 'A bus has 8 seats and 5 riders. What is its size?', options: ['5', '8', '3'], answer: 0, why: 'Size is how many riders are aboard. 8 is the capacity: the seats.' },
        { q: 'How long does boarding take when there is a free seat?', options: ['One move, O(1)', 'One move per rider aboard, O(n)', 'It depends on the bus color'], answer: 0, why: 'The rider takes the next free seat at the end. Nobody else moves.' },
        { q: 'Why not grow by just one seat each time?', options: ['It wastes seats', 'Every new rider would trigger a full copy', 'Buses only come in even sizes'], answer: 1, why: 'One seat bigger is full again right away, so each boarding copies everyone: about n²/2 copies in all.' },
      ],
      [
        { q: 'Starting from 1 seat and doubling, how many seats after 3 swaps?', options: ['4', '8', '6'], answer: 1, why: '1 → 2 → 4 → 8.' },
        { q: 'With doubling, about how many copies does it take to board 1,000 riders?', options: ['About 1,000', 'About 500,000', 'About 1,000,000'], answer: 0, why: 'Swaps at 1, 2, 4 … 512 add up to 1,023 copies: about one per rider. That is amortized O(1).' },
        { q: 'A rider tries to board while two riders are still moving to the new bus. Is that OK?', options: ['Yes, any seat will do', 'No: finish the swap first', 'Yes, on the old bus'], answer: 1, why: 'Boarding before the swap is finished is the classic slip. Move everyone over, then board.' },
      ],
    ],
  },
  {
    id: 'theater',
    place: 'Theater',
    icon: '🎭',
    topic: '2D grid',
    hook: 'Row first, then seat. Or one number that counts them all.',
    accent: '#8E1B3A',
    stage: '#FBE9EC',
    stageH: 380,
    build: buildGridSteps,
    Scene: GridScene,
    Game: TheaterGame,
    playBlurb: 'Work the door: seat each guest by their ticket, first by row and seat, then by a single number. One clean round clears it.',
    pages: {
      title: '2D grids in four pages',
      list: [
        {
          title: '1. Rows and seats',
          body: [
            'The egg carton was one row of slots. A theater has many rows, and every row has the same number of seats. That is a 2D grid: a table of rows and columns.',
            'To name one seat you need two numbers: which row, then which seat in that row. Both count from 0. Row 0 is by the stage; seat 0 is on the left.',
          ],
          table: [
            ['', 'seat 0', 'seat 1', 'seat 2', 'seat 3'],
            ['row 0', '·', '·', '·', 'Cy'],
            ['row 1', '·', '·', 'Ada', '·'],
            ['row 2', 'Bo', '·', '·', '·'],
          ],
          takeaway: 'seats[1][2] is Ada: row 1, then seat 2. One jump, O(1).',
        },
        {
          title: '2. Row first, then seat',
          body: [
            'The order of the two numbers matters. seats[0][3] is the front row, far right. seats[3][0] would be a fourth row, which this hall doesn\'t have.',
            'Swapping the two is the most common grid slip. In code, grid[r][c] picks row r first; the c only means something inside that row.',
          ],
          table: [
            ['Ticket', 'Means', 'Not'],
            ['row 0, seat 3', 'front row, far right', 'row 3, seat 0'],
            ['row 2, seat 1', 'back row, second seat', 'row 1, seat 2'],
          ],
          takeaway: 'Read it like a sentence: which row, then how far along.',
        },
        {
          title: '3. One long line',
          body: [
            'Memory is not a table. It is one long line of slots. So a grid is stored row after row: all of row 0, then all of row 1, and so on. This is called row-major order.',
            'To find a seat\'s spot in the line, skip the full rows before it, then step in: number = row × width + seat. To go back, divide by the width: the whole part is the row and the remainder is the seat.',
          ],
          table: [
            ['Seat', 'Sum', 'Number'],
            ['row 1, seat 2', '1 × 4 + 2', '6'],
            ['row 2, seat 1', '2 × 4 + 1', '9'],
            ['number 9', '9 ÷ 4 = 2 r 1', 'row 2, seat 1'],
          ],
          takeaway: 'Use the width (seats per row), never the number of rows.',
        },
        {
          title: '4. A grid in code',
          body: ['A grid is an array of rows, and each row is an array of seats. Two loops, one inside the other, visit every seat: rows × width steps.'],
          code: [
            'seats = new String[3][4] // 3 rows of 4 seats',
            'seats[1][2] = "Ada" // row 1, seat 2: O(1)',
            'for r in 0 .. rows - 1: // each row',
            '  for c in 0 .. width - 1: // each seat in it',
            '    look at seats[r][c] // rows × width in all',
            'row = 9 / 4; seat = 9 % 4 // number 9 is row 2, seat 1',
          ],
          takeaway: 'Ready? The theater game and two practice games below put it to work.',
        },
      ],
    },
    explain: [
      'A 2D grid is a table of rows and columns, like the seats in a theater. You name a spot with two numbers, the row first and then the column, both counting from 0.',
      'Underneath, the grid is one long array, row after row. Spot (row, col) lives at row × width + col, so reaching any spot is one jump: O(1). Visiting every spot takes rows × width steps.',
    ],
    mapping: [
      ['Theater hall', '2D array (grid)'],
      ['Row number', 'First index, row'],
      ['Seat number in the row', 'Second index, column'],
      ['Seats per row', 'Width (number of columns)'],
      ['Single-number ticket', 'Position in memory: row × width + col'],
    ],
    costs: [
      ['read or write seats[r][c]', 'O(1)'],
      ['number to row and seat (÷ and %)', 'O(1)'],
      ['visit every seat', 'O(rows × width)'],
      ['find a guest with no ticket', 'O(rows × width)'],
    ],
    practice: [
      { id: 'seat-spotter', name: 'Seat Spotter', icon: '🪑', blurb: 'Read a seating chart: who sits where, by row and seat, without swapping them.', Game: SeatSpotterGame },
      { id: 'ticket-machine', name: 'Ticket Machine', icon: '🎟️', blurb: 'Turn a single ticket number into a row and seat, and back again.', Game: TicketMachineGame },
    ],
    seenIn: 'Spreadsheets, game boards like chess and tic-tac-toe, the pixels of every photo on your phone, maps made of tiles and seat pickers for cinemas and flights.',
    rounds: [
      [
        { q: 'A ticket says row 2, seat 3. Which number comes first when you look it up?', options: ['The row: find row 2, then seat 3', 'The seat: find seat 3, then row 2', 'Either, it doesn\'t matter'], answer: 0, why: 'Row first, then seat. grid[2][3] and grid[3][2] are different seats.' },
        { q: 'A hall has 5 rows of 8 seats. How many seats in all?', options: ['13', '40', '58'], answer: 1, why: 'Every one of the 5 rows has 8 seats: 5 × 8 = 40.' },
        { q: 'Rows count from 0. Which row is right by the stage?', options: ['Row 1', 'Row 0', 'The last row'], answer: 1, why: 'Like the egg carton, the first row is row 0.' },
      ],
      [
        { q: 'Each row has 4 seats, numbered row by row from 0. What number is row 1, seat 2?', options: ['6', '3', '9'], answer: 0, why: 'Skip one full row of 4, then go 2 in: 1 × 4 + 2 = 6.' },
        { q: 'Each row has 6 seats. Ticket 15 is in which row and seat?', options: ['Row 3, seat 2', 'Row 2, seat 3', 'Row 1, seat 5'], answer: 1, why: '15 ÷ 6 = 2 remainder 3: row 2, seat 3. Row 3, seat 2 is the swap.' },
        { q: 'How long does it take to reach seats[3][5] in a big grid?', options: ['One jump, O(1)', 'One step per seat before it, O(n)', 'It depends on who is sitting there'], answer: 0, why: 'The spot is worked out with row × width + seat, then it is one jump, just like an array.' },
      ],
      [
        { q: 'A hall has 4 rows of 6 seats. Ticket 14: someone divides by 4. What goes wrong?', options: ['Nothing, 4 is fine', 'They get the wrong seat: divide by the 6 seats in a row', 'They get the right row but wrong seat number'], answer: 1, why: 'Rows are 6 seats long, so 14 ÷ 6 = 2 remainder 2: row 2, seat 2. Dividing by the number of rows gives row 3, seat 2.' },
        { q: 'Two loops visit every seat in 10 rows of 20. How many seats get looked at?', options: ['30', '200', '20'], answer: 1, why: 'The inner loop runs 20 times for each of the 10 rows: 10 × 20 = 200.' },
        { q: 'In memory, a grid is stored as…', options: ['One long line, row after row', 'A real table with rows and columns', 'One line, column after column, always'], answer: 0, why: 'Memory is one long line. Most languages lay the grid out row by row: row-major order.' },
      ],
    ],
  },
  {
    id: 'mail-street',
    place: 'Mail Street',
    icon: '📬',
    topic: 'Linear search',
    hook: 'No order? Then check every box, one by one, until you find it.',
    accent: MAIL_ACCENT,
    stage: MAIL_STAGE,
    stageH: 330,
    build: buildLinearSearchSteps,
    Scene: LinearSearchScene,
    Game: MailGame,
    playBlurb: 'Be the mail carrier: open the boxes in order, stop at the letter, or check them all and say "not here". One clean round clears it.',
    speed: {
      best: { growth: 'o1', plain: 'Lucky: the letter is in box 0, so one check.' },
      average: { growth: 'n', plain: 'The letter could be anywhere, so about half the boxes.' },
      worst: { growth: 'n', plain: 'In the last box, or not there at all: every box gets checked.' },
      space: 'O(1) extra: just remember which box you are on.',
      example: '1,000,000 mailboxes: up to 1,000,000 checks.',
      race: [
        { label: 'Linear search', growth: 'n' },
        { label: 'Binary search (sorted boxes)', growth: 'logn' },
      ],
    },
    pages: {
      title: 'Linear search in four pages',
      list: [
        {
          title: '1. One box at a time',
          body: [
            'Linear search is the simplest search there is: start at the first item, check it, then the next, and keep going until you find what you want.',
            'It works on any list, in any order. That is its superpower. When the items are jumbled, nothing about one box tells you where the letter is, so checking them in turn is the only honest way.',
          ],
          table: [
            ['Box', '0', '1', '2', '3', '4', '5', '6'],
            ['Letter', 'Bo', 'Ezra', 'Ada', 'Dot', 'Gil', 'Cy', 'Flo'],
            ['Looking for Dot', 'no', 'no', 'no', 'yes!', '', '', ''],
          ],
          takeaway: "Dot's letter is in box 3, so finding it takes 4 checks: boxes 0, 1, 2 and 3.",
        },
        {
          title: '2. Two ways to finish',
          body: [
            'A search ends in one of two ways. Either you find the item and stop right there, or you reach the end of the list without it and answer "not here".',
            'Both ways have a trap. Keep opening boxes after the find and you waste work. Say "not here" before the last box and you might be wrong: the letter could be in a box you never opened.',
          ],
          table: [
            ['What happened', 'Do', 'Not'],
            ['Box holds the letter', 'Stop: found it', 'Open the next box'],
            ['Box holds someone else\'s', 'Open the next box', 'Skip ahead'],
            ['Last box, still no letter', 'Say "not here"', 'Give up halfway'],
          ],
          takeaway: 'Stop at the find. Only say "not here" after the very last box.',
        },
        {
          title: '3. Lucky, average, unlucky',
          body: [
            'How long it takes depends on where the item is. In box 0 it is one check. In the last box, or missing, it is every box. On average, about half.',
            'Big O looks at the worst case and how it grows: double the street, double the checks. That is O(n), Walker from the Racetrack.',
          ],
          table: [
            ['Boxes', 'Best', 'Average', 'Worst'],
            ['7', '1', 'about 4', '7'],
            ['1,000', '1', 'about 500', '1,000'],
            ['1,000,000', '1', 'about 500,000', '1,000,000'],
          ],
          takeaway: 'Missing items always cost the most: you have to check everything to be sure.',
        },
        {
          title: '4. Linear search in code',
          body: ['One loop over the list. Return the position as soon as it matches; if the loop ends, return -1, the usual way to say "not here".'],
          code: [
            'for i in 0 .. n - 1: // box 0, box 1, ...',
            '  if boxes[i] == want: // look at this one',
            '    return i // found it: stop now',
            'return -1 // checked them all: not here',
          ],
          takeaway: 'Ready? The mail game and two practice games below put it to work.',
        },
      ],
    },
    explain: [
      'Linear search checks the items of a list one by one, in order, until it finds the one it wants or runs out of items.',
      'It works on any list, sorted or not. The cost is one check per item in the worst case: O(n). When the list is sorted, binary search (Locker Hall) can skip most of it.',
    ],
    mapping: [
      ['Mailboxes on the street', 'Array (list)'],
      ['Box number', 'Index, from 0'],
      ['Opening a box', 'Comparing one item: boxes[i] == want'],
      ['Found it! Stop', 'return i'],
      ['Not on this street', 'return -1'],
    ],
    costs: [
      ['letter in box 0 (best)', 'O(1)'],
      ['letter somewhere (average)', 'O(n)'],
      ['last box or missing (worst)', 'O(n)'],
      ['extra space', 'O(1)'],
    ],
    practice: [
      { id: 'check-counter', name: 'Check Counter', icon: '🔢', blurb: 'How many boxes does the carrier open: to find a letter, to prove it missing, at best and at worst?', Game: CheckCounterGame },
      { id: 'stop-or-go', name: 'Stop or Keep Going?', icon: '✉️', blurb: 'Some boxes are open. Stop, open the next one, or say "not here"?', Game: StopOrGoGame },
    ],
    seenIn: 'Ctrl+F on a web page, scrolling your contacts for a name, checking a short to-do list, finding a song in a playlist you never sorted, and inside many programs whenever a list is small or jumbled.',
    rounds: [
      [
        { q: 'The letters are in no order. Which box does linear search open first?', options: ['Box 0, the first one', 'The middle box', 'A random box'], answer: 0, why: 'It starts at the beginning and goes in order, so no box gets skipped.' },
        { q: 'Dot\'s letter is in box 3. How many boxes get opened?', options: ['3', '4', 'All of them'], answer: 1, why: 'Boxes 0, 1, 2 and 3: four checks. Counting starts at 0, so it\'s one more than the box number.' },
        { q: 'Box 2 holds the letter you want. What do you do?', options: ['Stop: found it', 'Open the rest to be sure', 'Go back to box 0'], answer: 0, why: 'The job is done. Every box after the find is wasted work.' },
      ],
      [
        { q: 'A street has 10 boxes and the letter isn\'t there. How many checks before you can say "not here"?', options: ['5', '9', '10'], answer: 2, why: 'Until the last box is open, the letter could still be in it. All 10.' },
        { q: 'What is the worst case for linear search on n items?', options: ['O(1)', 'O(log n)', 'O(n)'], answer: 2, why: 'In the last box or missing: one check per item, so it grows in step with n.' },
        { q: 'Why can\'t you skip boxes on Mail Street?', options: ['The letters are in no order, so any skipped box could hold it', 'Skipping is against the rules of the road', 'You can, it saves time'], answer: 0, why: 'With no order, one box tells you nothing about the others.' },
      ],
      [
        { q: 'A search of 500 boxes takes at most 500 checks. What about 1,000 boxes?', options: ['501', '1,000', '1,000,000'], answer: 1, why: 'One check per box: double the boxes, double the worst case. O(n).' },
        { q: 'The boxes are sorted by name. Which search is usually faster?', options: ['Linear search', 'Binary search: peek in the middle, drop half', 'They are always the same'], answer: 1, why: 'Sorted data lets binary search (Locker Hall) throw away half each time: O(log n).' },
        { q: 'Linear search returns -1. What does that mean?', options: ['The item was in box -1', 'The item is not in the list', 'The list is empty, always'], answer: 1, why: '-1 is not a real position, so code uses it to say "checked everything, not here".' },
      ],
    ],
  },
  {
    id: 'hash-hotel',
    place: 'Hash Hotel',
    icon: '🏨',
    topic: 'Hash table',
    hook: 'A machine turns your name into your room number. No searching the halls.',
    accent: HOTEL_ACCENT,
    stage: HOTEL_STAGE,
    stageH: 350,
    build: buildHashSteps,
    Scene: HashScene,
    Game: HotelGame,
    playBlurb: 'Work the front desk: run the machine to check guests in, put collisions on the bunk bed, then answer "is X staying here?" by opening one room. One clean round clears it.',
    pages: {
      title: 'Hash tables in four pages',
      list: [
        {
          title: '1. A machine for rooms',
          body: [
            'On Mail Street, finding a letter meant opening box after box. A hash table skips the search. A little machine, the hash function, turns each name into a slot number, so you go straight there.',
            'Hash Hotel\'s machine works in two steps. First, letters to a number: A = 1, B = 2 … Z = 26, all added up. Second, that number mod the rooms: divide by how many rooms there are and keep the remainder.',
          ],
          table: [
            ['Guest', 'Letters', 'Sum', 'mod 5', 'Room'],
            ['Ada', '1 + 4 + 1', '6', '6 ÷ 5 = 1 r 1', '1'],
            ['Bo', '2 + 15', '17', '17 ÷ 5 = 3 r 2', '2'],
            ['Kit', '11 + 9 + 20', '40', '40 ÷ 5 = 8 r 0', '0'],
          ],
          takeaway: 'Same name in, same room out, every time. The remainder always fits: 0 up to rooms − 1.',
        },
        {
          title: '2. Collisions and bunk beds',
          body: [
            'Different names can land on the same room. Cy adds up to 28 and Flo to 33, and with 5 rooms both leave a remainder of 3. That is a collision, and every hash table has them.',
            'Hash Hotel handles it with bunk beds: each room keeps a little list, and the new guest joins the list in their own room. This is called chaining. Moving Flo to some empty room would break the machine\'s promise, and nobody could find Flo again.',
          ],
          table: [
            ['Room', '0', '1', '2', '3', '4'],
            ['Guests', 'Kit', 'Ada', 'Bo', 'Cy → Flo', ''],
          ],
          takeaway: 'A collision is not an error. The guest shares the right room; they never wander.',
        },
        {
          title: '3. One look',
          body: [
            'To find a guest, run the machine and open that one room. Check its short list and you are done. Is Gil staying here? 28 mod 5 = 3, room 3 has Cy and Flo, so no. One room proves it.',
            'That is why hash tables are fast: about one step, O(1) on average, however many guests there are. The catch: if the machine is bad, or the rooms get crowded, the lists grow long. Real tables add rooms and re-run the machine for everyone (rehashing) to keep lists short.',
          ],
          table: [
            ['Question', 'Rooms opened', 'Answer'],
            ['Is Flo here?', 'room 3', 'yes, top bunk'],
            ['Is Gil here?', 'room 3', 'no'],
            ['Is Bo here?', 'room 2', 'yes'],
          ],
          takeaway: 'Never search other rooms. If the guest is not in their room, they are not in the hotel.',
        },
        {
          title: '4. A hash table in code',
          body: ['An array of lists, one per room. The hash function picks the list; adding and finding only touch that one list.'],
          code: [
            'rooms = array of 5 empty lists',
            'room(name) = sum of letters mod 5 // the machine',
            'add(name): rooms[room(name)].append(name) // collisions chain',
            'has(name): return name in rooms[room(name)] // one room',
          ],
          takeaway: 'Ready? The hotel game and two practice games below put it to work.',
        },
      ],
    },
    explain: [
      'A hash table stores items in an array of slots. A hash function turns each key, like a name, into a slot number, so adding or finding an item goes straight to one slot.',
      'When two keys land on the same slot (a collision), the slot keeps a short list of both: chaining. With a good hash function and enough slots, the lists stay short, so add, find and remove take O(1) on average.',
    ],
    mapping: [
      ['The hotel', 'Hash table'],
      ['Room numbers', 'Slots (buckets), from 0'],
      ['Front-desk machine', 'Hash function'],
      ['Letters added up, mod the rooms', 'hash(key) % number of slots'],
      ['Bunk beds in one room', 'Chaining: a list per slot'],
      ['"Is X staying here?"', 'Lookup: contains(key)'],
    ],
    costs: [
      ['check in a guest (average)', 'O(1)'],
      ['find a guest (average)', 'O(1)'],
      ['everyone in one room (worst)', 'O(n)'],
      ['add rooms and rehash everyone', 'O(n), but rare'],
    ],
    practice: [
      { id: 'room-machine', name: 'Room Machine', icon: '🧮', blurb: 'Run the front-desk machine by hand: add up the letters, mod the rooms, and spot who will collide.', Game: RoomMachineGame },
      { id: 'bunk-beds', name: 'Bunk Beds', icon: '🛏️', blurb: 'Collisions and lookups: where does the second guest sleep, and how many rooms do you open?', Game: BunkBedsGame },
    ],
    seenIn: 'Your phone\'s contacts finding a name instantly, a dictionary in Python, a Map in JavaScript, a HashMap in Java, a browser remembering which links you visited, and every login system checking a username.',
    rounds: [
      [
        { q: 'What does the front-desk machine do?', options: ['Turns a name into a room number', 'Sorts the guests by name', 'Opens every room until it finds you'], answer: 0, why: 'That is the hash function: name in, room number out. No searching.' },
        { q: 'A name adds up to 17 and the hotel has 5 rooms. Which room?', options: ['Room 3', 'Room 2', 'Room 17'], answer: 1, why: '17 ÷ 5 = 3 remainder 2. The remainder is the room. 3 is only how many times 5 goes in.' },
        { q: 'Two guests get the same room number. What is that called?', options: ['A collision', 'A crash', 'A sort'], answer: 0, why: 'Different keys, same slot: a collision. Every hash table has them.' },
      ],
      [
        { q: 'Flo\'s room already has Cy in it. Where does Flo go?', options: ['The next empty room', 'Flo\'s own room, on the bunk bed', 'Flo is turned away'], answer: 1, why: 'The machine always says the same room. Flo joins that room\'s list (chaining), or nobody could find Flo in one look.' },
        { q: 'Gil\'s room is room 3, and room 3 has no Gil. Is Gil staying here?', options: ['No', 'Maybe: check the other rooms', 'Yes, in another room'], answer: 0, why: 'If Gil were here, the machine says Gil would be in room 3. One room proves it.' },
        { q: 'With short lists in every room, how long does a lookup take?', options: ['O(n): every room', 'O(1) on average', 'O(log n)'], answer: 1, why: 'Run the machine, open one room, read a couple of names: about the same work for 10 guests or 10 million.' },
      ],
      [
        { q: 'A bad machine sends every guest to room 0. What happens to lookups?', options: ['Still O(1)', 'They become O(n): one long list', 'They stop working'], answer: 1, why: 'Room 0\'s list holds everyone, so finding a guest means reading down it, like Mail Street.' },
        { q: '40 guests in 8 rooms, spread evenly. How long is each room\'s list?', options: ['5', '8', '40'], answer: 0, why: '40 ÷ 8 = 5. Guests ÷ rooms is the load factor; keep it small and lookups stay quick.' },
        { q: 'The rooms are getting crowded. What do real hash tables do?', options: ['Add more rooms and re-run the machine for everyone', 'Stop letting guests in', 'Sort every room'], answer: 0, why: 'That is rehashing. It costs O(n) once in a while, but it keeps every list short.' },
      ],
    ],
  },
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
    Game: DinerGame,
    playBlurb: 'Run the diner: stack the next plate or serve the top, so every customer gets their order in ticket order. One clean round clears it.',
    pages: {
      title: 'Stacks in four pages',
      list: [
        {
          title: '1. Only the top',
          body: [
            'A stack is a pile where you only ever touch the top. That gives it just three moves.',
            'There is no "take the third plate". To get at a plate deep down, you pop everything above it first.',
          ],
          table: [
            ['Move', 'What the cook does', 'Cost'],
            ['push(x)', 'Puts plate x on top', 'O(1)'],
            ['pop()', 'Takes the top plate off and serves it', 'O(1)'],
            ['peek()', 'Looks at the top plate, leaves it there', 'O(1)'],
          ],
          takeaway: 'Touching only the top is a limit, and it is also why every move is instant.',
        },
        {
          title: '2. Last in, first out',
          body: ['The newest plate is always on top, so it is always the next one out. Here is the pile from the cartoon, top first:'],
          table: [
            ['Move', 'Pile (top first)', 'Served'],
            ['push 🫐', '🫐', ''],
            ['push 🍓', '🍓 🫐', ''],
            ['push 🍌', '🍌 🍓 🫐', ''],
            ['pop', '🍓 🫐', '🍌'],
            ['push 🍵', '🍵 🍓 🫐', ''],
            ['pop, pop', '🫐', '🍵 🍓'],
          ],
          takeaway: 'Blueberry went in first and is still waiting at the bottom. That is LIFO.',
        },
        {
          title: '3. Reading the ticket',
          body: [
            'In the game, plates come out of the kitchen in a fixed order and the ticket says who wants what. At every turn there is one question: is the top plate the next order?',
            'Yes: serve it now. Stacking on it would bury it. No: stack the next plate and look again. Some tickets a stack can never fill:',
          ],
          table: [
            ['Kitchen order', 'Ticket', 'Can a stack do it?'],
            ['🍓 🍌 🥝', '🍌 🥝 🍓', 'Yes: push, push, pop, push, pop, pop'],
            ['🍓 🍌 🥝', '🥝 🍓 🍌', 'No: 🍓 is stuck under 🍌'],
          ],
          takeaway: 'Serve the top when it matches, stack when it does not. The game always gives a ticket that works.',
        },
        {
          title: '4. A stack in code',
          body: ['Most languages give you a stack for free: an array where you only add and remove at the end. The end of the array is the top of the pile.'],
          code: [
            'pile = [] // empty pile',
            'pile.push("berry") // push',
            'pile.push("banana") // banana is on top',
            'top = pile[pile.length - 1] // peek: "banana"',
            'served = pile.pop() // pop: "banana"',
            'if (pile.length == 0) ... // check before popping',
          ],
          takeaway: 'Undo, the back button and functions calling functions all run on this. Ready? The diner game and two practice games below put it to work.',
        },
      ],
    },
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
    practice: [
      { id: 'serving', name: 'Serving Order', icon: '🍽️', blurb: 'Read the pushes and pops. Tap the plates in the order they are served.', Game: ServingOrderGame },
      { id: 'top', name: 'Top of the Pile', icon: '🥞', blurb: 'Do a few moves on the pile. What is on top now?', Game: TopOfPileGame },
    ],
    seenIn: 'Undo buttons, the browser back button, and how your computer keeps track of functions calling functions.',
    rounds: [
      [
        { q: 'The cook pushes Mango, then Kiwi, then Lime. A customer pops one plate. Which one do they get?', options: ['Mango', 'Kiwi', 'Lime'], answer: 2, why: 'Lime went on last, so it sits on top and comes off first.' },
        { q: 'You type "c", "a", "t" and press Undo once. Which letter disappears?', options: ['c', 't', 'All three'], answer: 1, why: 'Undo history is a stack. The most recent action, typing "t", is undone first.' },
        { q: 'How long does a push take when the stack already has a million plates?', options: ['About the same as with 1 plate', 'A million times longer', 'It depends on the flavor'], answer: 0, why: 'You only ever touch the top, so push is O(1): instant no matter the size.' },
      ],
      [
        { q: "Plates go on in this order: Blueberry, Banana, Cherry. The cook peeks at the pile. Which plate do they see?", options: ["Blueberry", "Banana", "Cherry"], answer: 2, why: "Peek looks at the top without taking it off. Cherry went on last, so it is on top." },
        { q: "Push A, push B, pop, push C, pop. Which plate is still on the pile?", options: ["A", "B", "C"], answer: 0, why: "B comes off right after it goes on, and so does C. Only A, at the bottom, stays." },
        { q: "Which app feature works like a stack?", options: ["The browser back button", "A printer waiting list", "Shuffling a playlist"], answer: 0, why: "Back takes you to the page you visited most recently: last in, first out." },
      ],
      [
        { q: "You push 1, 2, 3, 4, then pop everything. In what order do they come out?", options: ["1, 2, 3, 4", "4, 3, 2, 1", "2, 4, 1, 3"], answer: 1, why: "Each pop takes whatever is on top, so a stack hands things back in reverse order." },
        { q: "The pile is empty and a customer asks for a plate. What does pop give you?", options: ["The bottom plate", "Nothing: there is no plate to pop", "A brand new plate"], answer: 1, why: "Popping an empty stack has nothing to return. Good code checks isEmpty() first." },
        { q: "The plate you want has 5 plates on top of it. How do you get it?", options: ["Pop the 5 plates above it first", "Slide it out from the middle", "Pop once"], answer: 0, why: "You can only touch the top, so reaching a deep plate means popping everything above it. That is O(n)." },
      ],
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
    Game: CafeGame,
    playBlurb: 'Run the counter: serve the front, and send every newcomer to the back, friends included. Get through nine orders with no mistakes to clear it.',
    pages: {
      title: 'Queues in four pages',
      list: [
        {
          title: '1. Two ends, two jobs',
          body: [
            'A queue has a front and a back. New items only join at the back (enqueue). Items only leave from the front (dequeue).',
            'Nothing happens in the middle. Here is a morning at the café:',
          ],
          table: [
            ['Move', 'Line after it (front first)'],
            ['enqueue(Ana)', 'Ana'],
            ['enqueue(Ben)', 'Ana, Ben'],
            ['enqueue(Cy)', 'Ana, Ben, Cy'],
            ['dequeue() gives Ana', 'Ben, Cy'],
            ['enqueue(Dee)', 'Ben, Cy, Dee'],
          ],
          takeaway: 'Join at the back, leave from the front. Those two rules are the whole queue.',
        },
        {
          title: '2. Why nobody cuts in',
          body: [
            'The rule is first in, first out (FIFO): whoever has waited longest goes next. Your place in line is exactly when you arrived.',
            'Let one cutter in and everyone behind the cutter waits longer than they should. In a computer, that could be a print job or a message that never seems to get its turn.',
          ],
          table: [
            ['Line', 'Cy is served…'],
            ['Ana, Ben, Cy', 'third'],
            ['Ana, Gus (cut in), Ben, Cy', 'fourth: Cy waited for someone who came later'],
          ],
          takeaway: 'FIFO is a promise: nobody who arrived later goes before you.',
        },
        {
          title: '3. Peek, and the empty line',
          body: [
            'Two small helpers come with every queue. peek() looks at the front without serving anyone. isEmpty() checks whether anyone is waiting.',
            'Always check before you serve: dequeue on an empty line is an error, like a barista calling out to an empty café.',
          ],
          code: [
            'line.enqueue("Ana") // join the back',
            'line.enqueue("Ben")',
            'line.peek() // "Ana": just looking',
            'if (!line.isEmpty()) {',
            '  next = line.dequeue() // "Ana" leaves the front',
            '}',
          ],
          takeaway: 'peek looks, dequeue removes. Check isEmpty first.',
        },
        {
          title: '4. Fast at both ends',
          body: [
            'A real queue remembers where its front and back are, so joining and leaving never touch anyone else. Both take the same tiny time whether 3 or 3 million are waiting.',
            'The trap: using a plain list and removing item 0. Every item behind it shuffles forward one slot, so each serve costs O(n).',
          ],
          table: [
            ['Job', 'Real queue', 'Plain list, remove item 0'],
            ['Join the back', 'O(1)', 'O(1)'],
            ['Serve the front', 'O(1)', 'O(n): everyone shuffles'],
            ['Find someone in the middle', 'O(n)', 'O(n)'],
          ],
          takeaway: "That's Flash from the Racetrack. Ready? The café game and two practice games below put it to work.",
        },
      ],
    },
    practice: [
      { id: 'front', name: 'Front of the Line', icon: '🚶', blurb: 'People join and get served. Who is at the front now?', Game: FrontOfLineGame },
      { id: 'kind', name: 'Stack or Queue?', icon: '🤔', blurb: 'Undo buttons, printers, car washes: newest first or oldest first?', Game: StackOrQueueGame },
    ],
    seenIn: 'Printer jobs, messages waiting to send, video game matchmaking, and breadth-first search on maps.',
    rounds: [
      [
        { q: 'Ana, then Ben, then Cy join the line. Who is served second?', options: ['Ana', 'Ben', 'Cy'], answer: 1, why: 'Ana is first in, so first out. Ben is next.' },
        { q: 'Which of these behaves like a queue?', options: ['A pile of dirty dishes', 'Songs in an "up next" playlist', 'Your browser back button'], answer: 1, why: 'Songs play in the order they were added: first in, first out.' },
        { q: 'Where does a new customer go?', options: ['The front', 'The middle', 'The back'], answer: 2, why: 'Enqueue always adds to the back, so nobody cuts in.' },
      ],
      [
        { q: "The line is Dee, Eli, Fay from the front. Dee is served, then Gus joins. Who is at the front now?", options: ["Eli", "Fay", "Gus"], answer: 0, why: "Dee left from the front, so Eli moved up. Gus joined at the back." },
        { q: "What does peek (or front) do in a queue?", options: ["Removes the last person", "Looks at who is next without serving them", "Sorts the line"], answer: 1, why: "Peek just looks at the front of the line. Nobody leaves." },
        { q: "Enqueue 1, 2, 3, then dequeue twice. What is left?", options: ["1", "2", "3"], answer: 2, why: "1 and 2 arrived first, so they left first. 3 is still waiting." },
      ],
      [
        { q: "A printer gets pages from Ana, then Ben, then Cy. Whose page prints first?", options: ["Cy", "Ben", "Ana"], answer: 2, why: "The printer keeps a queue. Ana sent first, so Ana prints first." },
        { q: "Why is a queue fair for a coffee line?", options: ["The quickest orders go first", "Nobody is served before someone who arrived earlier", "Everyone is served at once"], answer: 1, why: "First in, first out means your place in line is exactly when you arrived." },
        { q: "How long does serving the front customer take in a line of 10,000 people?", options: ["About the same as a line of 2", "10,000 times longer", "It depends on their order"], answer: 0, why: "Dequeue only touches the front of the line, so it is O(1) no matter how long the line is." },
      ],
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
    Game: TrainGame,
    playBlurb: 'Be the conductor: walk the hooks from the engine, then hook cars in and out without losing any. Three jobs with no mistakes clears it.',
    pages: {
      title: 'Linked lists in four pages',
      list: [
        {
          title: '1. Cars and hooks',
          body: [
            'Each car is a node. It holds its cargo (the value) and one hook (the next pointer) to the car behind it. That is all a car knows.',
            'The engine is the head: the one car you always keep hold of. The last car hooks to nothing, which code calls null.',
          ],
          table: [
            ['Car', 'Holds', 'Hooks to'],
            ['🚂 Engine (head)', '', '🍎 Apples'],
            ['🍎 Apples', 'apples', '✉️ Mail'],
            ['✉️ Mail', 'mail', '🧸 Toys'],
            ['🧸 Toys', 'toys', 'nothing (null)'],
          ],
          takeaway: 'Unlike an array, the cars are not side by side in memory. Only the hooks keep them in order.',
        },
        {
          title: '2. Walking the train',
          body: [
            'There is no way to jump to the third car. The conductor starts at the head and follows one hook at a time, until the hook is null.',
          ],
          code: [
            'car = head // start at the engine',
            'while (car != null) { // until the end',
            '  visit(car) // look at its cargo',
            '  car = car.next // follow the hook',
            '}',
          ],
          takeaway: 'Reaching car number k takes k hooks. Finding a car is O(n).',
        },
        {
          title: '3. Hooking a car in',
          body: [
            'To add Corn after Apples, the order matters. First Corn hooks to the car behind Apples. Only then does Apples let go and hook to Corn.',
            'Do it the other way round and the moment Apples lets go, nothing is holding the rest of the train. It rolls away and is lost.',
          ],
          code: [
            'corn.next = apples.next // 1. hook on first',
            'apples.next = corn // 2. then unhook',
          ],
          takeaway: 'Hook on first, then unhook. Two hooks change, and no other car moves: O(1) once you are there.',
        },
        {
          title: '4. Taking a car out, and the trade-off',
          body: [
            'To take Mail out, stop at the car in front of it. That car skips over Mail and hooks straight to the car behind. Mail rolls off.',
            'You stop one car early because hooks only point backward: once you are standing at Mail, nothing tells you which car is in front.',
          ],
          table: [
            ['Job', 'Array', 'Linked list'],
            ['Jump to car k', 'O(1)', 'O(n): walk k hooks'],
            ['Add or remove at the front', 'O(n): shift all', 'O(1)'],
            ['Add after a car you are at', 'O(n): shift the rest', 'O(1): two hooks'],
          ],
          takeaway: 'Ready? The train game and two practice games below put it to work.',
        },
      ],
    },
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
    practice: [
      { id: 'hooks', name: 'Follow the Hooks', icon: '🪝', blurb: 'The cars are scattered. Follow each hook to put the train back in order.', Game: FollowHooksGame },
      { id: 'fixer', name: 'Hook Fixer', icon: '🔧', blurb: 'Add a car, take one out, or count the hooks to reach it.', Game: HookFixerGame },
    ],
    seenIn: 'Music playlists with next and previous, browser history, and the inner workings of many stacks and queues.',
    rounds: [
      [
        { q: 'To reach the 4th car, what must the conductor do?', options: ['Jump straight to it', 'Walk from the engine through cars 1 to 3', 'Ask car 4 to come forward'], answer: 1, why: 'Cars only know their neighbor behind them, so you follow hooks from the head.' },
        { q: 'You insert a new car after Books. How many hooks change?', options: ['Two', 'Every hook behind it', 'None'], answer: 0, why: 'The new car hooks to the next car, then Books hooks to the new car. Nobody else moves.' },
        { q: 'What does the last car point to?', options: ['The engine', 'Nothing (null)', 'Itself'], answer: 1, why: 'The last node has no next car, so its pointer is empty, usually called null.' },
      ],
      [
        { q: "The engine is uncoupled and car 2 becomes the new front. What changed?", options: ["Every car moved forward one spot", "The head now points to car 2", "Car 2 was copied"], answer: 1, why: "Removing the head just moves the head pointer to the next car. Nothing else moves, so it is O(1)." },
        { q: "The train is Coal, Books, Toys. You remove Books. Which hook changes?", options: ["Coal now hooks to Toys", "Toys now hooks to Coal", "None"], answer: 0, why: "Coal skips over Books by hooking straight to Toys." },
        { q: "Compared to an array, what is a linked list slow at?", options: ["Adding a car at the front", "Jumping straight to the 50th car", "Removing the front car"], answer: 1, why: "There is no shortcut to car 50. You walk from the engine, one hook at a time." },
      ],
      [
        { q: "How do you know you have reached the last car?", options: ["It is painted red", "Its next hook points to nothing (null)", "You counted 10 cars"], answer: 1, why: "The last node has no car behind it, so its next pointer is null." },
        { q: "You lose track of the engine (the head). What happens?", options: ["Nothing, the cars know where the engine is", "You can no longer reach any car", "The last car becomes the head"], answer: 1, why: "Every walk starts at the head, and cars only point to the car behind them. Lose the head and the train is lost." },
        { q: "Which job does a linked list handle well?", options: ["Adding a song right after the one playing", "Finding the middle song instantly", "Jumping to a random song"], answer: 0, why: "You already know the current car, so hooking a new one in after it is O(1)." },
      ],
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
    practice: [
      { id: 'pass', name: 'After One Pass', icon: '👣', blurb: 'Pick the line you get after one bubble sort pass.', Game: OnePassGame },
      { id: 'swaps', name: 'Swap Counter', icon: '🔁', blurb: 'How many swaps does the first pass make?', Game: SwapCounterGame },
    ],
    seenIn: 'Teaching! Real apps use faster sorts like merge sort or quicksort, but they share the same compare-and-move idea.',
    rounds: [
      [
        { q: 'After the first full pass, where is the tallest kid?', options: ['At the front', 'At the very end', 'Anywhere'], answer: 1, why: 'The tallest wins every comparison, so they keep swapping right until they reach the end.' },
        { q: 'Heights are 2, 1, 3. What happens on the first comparison?', options: ['2 and 1 swap', 'Nothing', '1 and 3 swap'], answer: 0, why: '2 is taller than 1, so they are out of order and swap.' },
        { q: 'When can bubble sort stop early?', options: ['After one pass, always', 'When a whole pass makes no swaps', 'Never'], answer: 1, why: 'No swaps means every neighbor is already in order, so the line is sorted.' },
      ],
      [
        { q: "Heights are 3, 2, 1. How many swaps does the first pass make?", options: ["0", "1", "2"], answer: 2, why: "3 swaps with 2, giving 2, 3, 1. Then 3 swaps with 1, giving 2, 1, 3. That is two swaps." },
        { q: "Heights are already 1, 2, 3, 4. What does a smart bubble sort do?", options: ["One pass with no swaps, then stops", "Swaps every pair", "Four full passes"], answer: 0, why: "A pass with no swaps proves the line is sorted, so it stops after one pass. That is the O(n) best case." },
        { q: "Who does each kid compare heights with?", options: ["Only the kid right next to them", "The tallest kid", "Every kid at once"], answer: 0, why: "Bubble sort only ever compares neighbors, then swaps them if they are out of order." },
      ],
      [
        { q: "Heights are 4, 1, 3. What does the line look like after the first comparison?", options: ["1, 4, 3", "4, 3, 1", "1, 3, 4"], answer: 0, why: "4 is taller than 1, so those two swap. 3 has not been compared yet." },
        { q: "Why is bubble sort slow for a big class?", options: ["It needs a bigger room", "In the worst case, kids compare with nearly every other kid: O(n²)", "It forgets the heights"], answer: 1, why: "Up to n passes of up to n comparisons each adds up to about n × n." },
        { q: "After two full passes over 5 kids, what do you know for sure?", options: ["The two tallest are in place at the end", "The whole line is sorted", "The shortest is at the front"], answer: 0, why: "Each pass bubbles the tallest unsorted kid to the end, so two passes lock in the two tallest." },
      ],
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
    Game: LockerGame,
    playBlurb: 'Be the detective: peek in the middle, then keep the right half. Find two numbers with no mistakes to clear it.',
    pages: {
      title: 'Binary search in four pages',
      list: [
        {
          title: '1. Why sorted matters',
          body: [
            'In a sorted hall, every locker to the left of 50 holds a smaller number, and every locker to the right holds a bigger one.',
            'So one peek tells you a lot: if you want 63 and see 50, the whole left side is out. In a jumbled hall, that same peek tells you nothing.',
          ],
          table: [
            ['Hall', 'Peek at the middle shows 50. Looking for 63?'],
            ['Sorted: 4 9 15 22 50 57 63 72 88', 'Keep the right half'],
            ['Jumbled: 72 9 63 4 50 88 15 57 22', 'No idea: check them all'],
          ],
          takeaway: 'Binary search needs sorted data. That one rule is what makes halving possible.',
        },
        {
          title: '2. lo, hi and mid',
          body: [
            'The detective keeps two fingers on the hall: lo on the first locker still in play, hi on the last. The middle locker is mid = (lo + hi) / 2, rounded down.',
            'Too small? Move lo to just past mid. Too big? Move hi to just before mid. Here is the search for 63 in 11 lockers:',
          ],
          table: [
            ['Peek', 'lo', 'hi', 'mid shows', 'So…'],
            ['1', '1', '11', '35', 'too small, lo = 7'],
            ['2', '7', '11', '57', 'too small, lo = 10'],
            ['3', '10', '11', '63', 'found it!'],
          ],
          takeaway: 'Every peek moves lo or hi past mid, so the range always shrinks by more than half.',
        },
        {
          title: '3. Knowing when to stop',
          body: [
            'There are two ways out. Either the middle locker holds the number (found it), or lo passes hi, which means no locker is left that could hold it (not here).',
          ],
          code: [
            'while (lo <= hi) { // lockers still in play',
            '  mid = (lo + hi) / 2 // round down',
            '  if (a[mid] == want) return mid // found it',
            '  if (a[mid] < want) lo = mid + 1 // keep the right',
            '  else hi = mid - 1 // keep the left',
            '}',
            'return -1 // lo passed hi: not here',
          ],
          takeaway: 'Forget the + 1 or - 1 and the range can stop shrinking: the loop runs forever.',
        },
        {
          title: '4. Why it is so fast',
          body: ['Each peek throws away half of what is left. Doubling the hall only adds one more peek.'],
          table: [
            ['Lockers', 'One by one (worst)', 'Binary search (worst)'],
            ['15', '15', '4'],
            ['1,000', '1,000', '10'],
            ['1,000,000', '1,000,000', '20'],
            ['1,000,000,000', '1,000,000,000', '30'],
          ],
          takeaway: "That's O(log n), Halver from the Racetrack. Ready? The locker game and three practice games below put it to work.",
        },
      ],
    },
    practice: [
      { id: 'guess', name: 'Guess My Number', icon: '🤔', blurb: 'Too high, too low: pick the smartest next guess.', Game: GuessNumberGame },
      { id: 'peeks', name: 'Peek Counter', icon: '🔢', blurb: 'A million lockers. How many peeks, at most?', Game: PeekCounterGame },
      { id: 'sorted', name: 'Sorted or Not?', icon: '🧦', blurb: 'Dictionary or laundry pile: can you halve it?', Game: SortedOrNotGame },
    ],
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
    rounds: [
      [
        { q: 'Lockers go 1 to 100. You are looking for 80 and peek at 50. What next?', options: ['Search 1 to 49', 'Search 51 to 100', 'Start over from 1'], answer: 1, why: '80 is bigger than 50 and the lockers are sorted, so it must be on the right.' },
        { q: 'Why must the lockers be sorted?', options: ['So they look neat', 'So one peek tells you which half to throw away', 'It does not matter'], answer: 1, why: 'Order is what lets a single comparison rule out a whole half.' },
        { q: 'Roughly how many peeks for 1,000 sorted lockers?', options: ['About 10', 'About 500', 'About 1,000'], answer: 0, why: 'Halving 1,000 again and again reaches 1 after about 10 steps.' },
      ],
      [
        { q: "Lockers go 1 to 100. You are looking for 30 and peek at 50. What next?", options: ["Search 1 to 49", "Search 51 to 100", "Peek at 51"], answer: 0, why: "30 is smaller than 50 and the lockers are sorted, so it must be on the left." },
        { q: "What can go wrong with binary search on lockers that are not sorted?", options: ["Nothing, it still works", "It may throw away the half your number is in", "It sorts them by itself"], answer: 1, why: "Without order, one peek tells you nothing about which side to keep." },
        { q: "The hall grows from 1,000 lockers to 2,000. How many extra peeks?", options: ["About 1", "About 1,000", "Twice as many"], answer: 0, why: "One extra peek cuts 2,000 back down to 1,000. That is why it is O(log n)." },
      ],
      [
        { q: "Lockers hold 2, 5, 8, 12, 16, 23, 38. You want 23 and the middle is 12. Which side do you keep?", options: ["Left: 2, 5, 8", "Right: 16, 23, 38", "Neither, stop"], answer: 1, why: "23 is bigger than 12, so it can only be on the right." },
        { q: "When does binary search give up?", options: ["After 3 peeks", "When no lockers are left between lo and hi", "When it reaches the last locker"], answer: 1, why: "If lo passes hi, every locker that could hold the number has been ruled out." },
        { q: "Which is binary search in real life?", options: ["Reading every page of a book in order", "Opening a dictionary near the middle, then flipping toward your word", "Shuffling cards"], answer: 1, why: "Each flip rules out the half of the dictionary your word cannot be in." },
      ],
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
    Game: CityMapGame,
    playBlurb: 'Be the ripple: tap every place in the next ring, then ripple out. Reach the whole town with no mistakes to clear it.',
    pages: {
      title: 'BFS in four pages',
      list: [
        {
          title: '1. Places, roads and neighbors',
          body: [
            'A graph is places (nodes) joined by roads (edges). Two places with a road between them are neighbors.',
            'The computer keeps the map as a list of neighbors for each place, called an adjacency list. That list is all BFS ever reads.',
          ],
          table: [
            ['Place', 'Neighbors'],
            ['Home', 'Park, School'],
            ['Park', 'Home, Library, Pool'],
            ['School', 'Home, Library, Market'],
            ['Library', 'Park, School, Market, Bakery'],
          ],
          takeaway: 'Roads go both ways here: if the Park is on Home’s list, Home is on the Park’s list.',
        },
        {
          title: '2. The line makes the ripples',
          body: [
            'BFS keeps a line of places to visit, a queue. Take the place at the front, and every neighbor not seen yet joins the back.',
            'Because the line is first in, first out, every place 1 road away is visited before any place 2 roads away. That is the ripple.',
          ],
          table: [
            ['Visit', 'New at the back', 'Line after'],
            ['Home', 'Park, School', 'Park, School'],
            ['Park', 'Library, Pool', 'School, Library, Pool'],
            ['School', 'Market', 'Library, Pool, Market'],
            ['Library', 'Bakery', 'Pool, Market, Bakery'],
          ],
          takeaway: 'The Library is next to the School too, but it is already in line, so it is not added again.',
        },
        {
          title: '3. Seen once, never again',
          body: ['A seen set remembers every place that has joined the line. Without it, BFS would walk in circles around any loop of roads.'],
          code: [
            'queue = [home]; seen = {home}',
            'while (queue is not empty) {',
            '  place = queue.removeFront() // oldest first',
            '  for (next of neighbors[place]) {',
            '    if (!seen.has(next)) { // first time only',
            '      seen.add(next); queue.addBack(next)',
            '    }',
            '  }',
            '}',
          ],
          takeaway: 'Mark a place seen when it joins the line, not when it is visited, or it can join twice.',
        },
        {
          title: '4. Why it finds the fewest stops',
          body: [
            'BFS finishes every closer place before any farther one, so the first time it reaches a place is by a route with the fewest roads. Remember who reached whom and you can trace the route back.',
            'Each place joins the line once and each road is checked about twice, so the work grows with places plus roads.',
          ],
          table: [
            ['Town', 'Places + roads', 'BFS work'],
            ['Our map', '7 + 9', 'about 16'],
            ['A city', '10,000 + 25,000', 'about 35,000'],
          ],
          takeaway: 'BFS counts stops, not miles. When roads have different lengths, Bus Routes (Dijkstra) takes over. Ready? The ripple game is below.',
        },
      ],
    },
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
    practice: [
      { id: 'ripple', name: 'Ripple Order', icon: '🌊', blurb: 'Tap places 1 road from Home, then 2, then 3, like BFS does.', Game: RippleOrderGame },
      { id: 'fewest', name: 'Fewest Roads', icon: '📍', blurb: 'Read the road list. How few roads from Home to the park?', Game: FewestRoadsGame },
    ],
    seenIn: 'Map directions, "people you may know" suggestions, and finding the fewest moves in a puzzle.',
    rounds: [
      [
        { q: 'Which places does BFS visit right after Home?', options: ['The farthest ones', 'Everything one road away', 'A random place'], answer: 1, why: 'BFS ripples outward: all 1-stop places come before any 2-stop place.' },
        { q: 'What helper does BFS use to remember who to visit next?', options: ['A stack', 'A queue', 'A sorted list'], answer: 1, why: 'A queue keeps places in the order they were discovered, which makes the ripples.' },
        { q: 'In a friendship graph, what is an edge?', options: ['A person', 'A friendship between two people', 'A birthday'], answer: 1, why: 'People are nodes, and each friendship connecting two of them is an edge.' },
      ],
      [
        { q: "Home has roads to the Park and the School. The School has a road to the Library. How many stops from Home to the Library?", options: ["1", "2", "3"], answer: 1, why: "Home to School is one stop, School to Library is the second." },
        { q: "On a town map graph, what is a node?", options: ["A road", "A place, like the Bakery", "The distance"], answer: 1, why: "Places are nodes. The roads between them are edges." },
        { q: "Why does BFS find the route with the fewest stops?", options: ["It picks roads at random", "It finishes every closer place before any farther one", "It always goes straight ahead"], answer: 1, why: "Ripples go out one stop at a time, so the first time BFS reaches a place is by the shortest route." },
      ],
      [
        { q: "BFS reaches the Bakery a second time by a longer path. What does it do?", options: ["Switches to the longer route", "Ignores it, the Bakery is already visited", "Starts the search over"], answer: 1, why: "The first visit was already the shortest route, so later visits are skipped." },
        { q: "A town has 6 places and 7 roads. BFS work grows with...", options: ["Places plus roads", "The number of places squared", "Nothing, it is always 1 step"], answer: 0, why: "BFS looks at each place and each road about once: O(V + E)." },
        { q: "Swap BFS's queue for a stack. What happens?", options: ["It dives deep down one path first (depth-first search)", "Nothing changes", "It finds shorter routes"], answer: 0, why: "A stack visits the newest place first, so it goes deep instead of rippling out, and no longer promises the fewest stops." },
      ],
    ],
  },
];

/** Ids of the stops that have a lesson. The catalog takes this instead of importing the lessons. */
export const BUILT_IDS: ReadonlySet<string> = new Set(LESSONS.map((l) => l.id));
