/* Case Files: Whispering Hollow — story data (original). */
window.MY_STORY = [
{
  id: 'diamond', title: 'The Midnight Diamond', place: 'Ravenmoor Manor', time: 'Midnight, during a storm',
  intro: [
    'A storm hammers Ravenmoor Manor. At midnight, Lady Ashford opens her study safe — and finds it empty.',
    'The Midnight Diamond, worth a fortune, is gone. Nobody has left the house since dinner.',
    'Three people had the chance. Search the rooms, question them, and name the thief.'
  ],
  locations: [
    { id: 'study', name: 'Study', kind: 'in', pal: ['#3b2a1e', '#1c130c'], props: [
      { t: 'window', x: .14, y: .16, w: .2, h: .38, obj: 'o_window' },
      { t: 'safe', x: .62, y: .42, w: .16, h: .26, obj: 'o_safe' },
      { t: 'desk', x: .3, y: .58, w: .3, h: .2, obj: 'o_desk' }] },
    { id: 'garden', name: 'Garden', kind: 'out', pal: ['#14202a', '#0a1016'], props: [
      { t: 'path', x: .2, y: .66, w: .5, h: .3, obj: 'o_path' },
      { t: 'bench', x: .62, y: .56, w: .26, h: .16, obj: 'o_bench' },
      { t: 'bush', x: .06, y: .5, w: .2, h: .2 }] },
    { id: 'library', name: 'Library', kind: 'in', pal: ['#2a2018', '#140e09'], props: [
      { t: 'shelf', x: .08, y: .14, w: .36, h: .56, obj: 'o_shelf' },
      { t: 'armchair', x: .56, y: .46, w: .26, h: .3, obj: 'o_chair' }] },
    { id: 'hall', name: 'Front Hall', kind: 'in', pal: ['#2c2a24', '#15130f'], props: [
      { t: 'coatrack', x: .16, y: .3, w: .18, h: .52, obj: 'o_coats' },
      { t: 'clock', x: .62, y: .16, w: .14, h: .6, obj: 'o_clock' }] }
  ],
  objects: {
    o_window: { text: 'The study window is unlatched from the inside. Rain has soaked the carpet beneath it.', clue: 'c_window' },
    o_safe: { text: 'A thin green silk thread is caught on the hinge of the safe door.', clue: 'c_thread' },
    o_desk: { text: "Lady Ashford's papers. A dinner seating plan, a guest list, nothing more." },
    o_path: { text: "Fresh footprints in the mud: a man's shoe, leading from the study window toward the guest wing.", clue: 'c_steps' },
    o_bench: { text: 'An empty stone bench, dripping with rain.' },
    o_shelf: { text: 'Rows of old books. One shelf has been dusted recently — nothing else.' },
    o_chair: { text: "An auction catalog lies on the armchair. Page 12 — the Midnight Diamond — is circled, with a note: 'Buyer waiting.'", clue: 'c_catalog' },
    o_coats: { text: "Everyone's umbrellas are dry — except Dr. Moreau's, which is still dripping onto the floor.", clue: 'c_umbrella' },
    o_clock: { text: 'The grandfather clock ticks loudly. It shows the correct time.' }
  },
  clues: {
    c_window: 'Study window opened from inside',
    c_thread: 'Green silk thread on the safe',
    c_steps: "Man's footprints from the study window",
    c_catalog: 'Catalog with the diamond circled',
    c_umbrella: "Dr. Moreau's umbrella is wet"
  },
  suspects: [
    { id: 'hale', name: 'Mr. Hale', role: 'The butler', look: { skin: '#e8c4a0', hair: '#c9c9c9', style: 'short', coat: '#1d1f26', collar: 'bow', acc: 'mustache' },
      qs: [
        { q: 'Where were you at midnight?', a: "Locking the wine cellar, as every night. Cook was with me the whole time." },
        { q: 'Who opened the safe tonight?', need: 'c_thread', a: "Only Miss Clara, at seven o'clock — to fetch her ladyship's pearls. I stood beside her." },
        { q: 'Did anything seem strange?', a: 'The doctor asked me twice where the study was. Odd, for a guest who claims to be tired.' }] },
    { id: 'clara', name: 'Clara Vance', role: "Lady Ashford's niece", look: { skin: '#f1d2b8', hair: '#7a3b22', style: 'bun', coat: '#2f6b4a', collar: 'round', acc: 'earrings' },
      qs: [
        { q: 'Where were you at midnight?', a: 'In my room, writing letters. I heard the storm, nothing else.' },
        { q: 'Your green thread was on the safe.', need: 'c_thread', a: "I opened it at seven to bring Aunt her pearls. Hale was there — ask him." },
        { q: 'Do you need money?', a: '...Yes. I owe a great deal. But I would never steal from her. Never.' }] },
    { id: 'moreau', name: 'Dr. Moreau', role: 'A visiting collector', look: { skin: '#d9a982', hair: '#2a211c', style: 'slick', coat: '#3b2a4a', collar: 'tie', acc: 'glasses' },
      qs: [
        { q: 'Where were you at midnight?', a: 'Asleep in the guest wing. I never left my room, I assure you.' },
        { q: 'Why is your umbrella wet?', need: 'c_umbrella', a: '...I took a short walk before bed. For my nerves. Is that a crime?' },
        { q: 'You circled the diamond in this catalog.', need: 'c_catalog', a: "A collector's curiosity, nothing more. Everyone admires that stone." }] }
  ],
  culprit: 'moreau', key: ['c_umbrella', 'c_steps'],
  solve: [
    "Dr. Moreau's wet umbrella broke his story. He swore he never left his room — yet he had been out in the rain.",
    'He slipped through the study window, opened the safe, and walked back to the guest wing through the storm.',
    'The Midnight Diamond is found sewn inside the lining of his coat. Case closed.'
  ]
},
{
  id: 'recipe', title: 'The Vanished Recipe', place: "Bell's Bakery, Wellbrook", time: 'Festival morning, 7 a.m.',
  intro: [
    "On the morning of the Wellbrook Bread Festival, old Mrs. Bell's secret recipe book disappears from her bakery.",
    'Forty years of recipes — gone in a few minutes, just after sunrise.',
    'The town needs answers before the festival starts. Find out who took it.'
  ],
  locations: [
    { id: 'front', name: 'Shop Front', kind: 'in', pal: ['#5a3a24', '#2a1a0f'], props: [
      { t: 'counter', x: .1, y: .5, w: .56, h: .26, obj: 'o_counter' },
      { t: 'board', x: .66, y: .16, w: .22, h: .3, obj: 'o_board' }] },
    { id: 'kitchen', name: 'Kitchen', kind: 'in', pal: ['#4a3a2a', '#231a12'], props: [
      { t: 'oven', x: .1, y: .3, w: .3, h: .44, obj: 'o_oven' },
      { t: 'apron', x: .6, y: .2, w: .14, h: .34, obj: 'o_apron' }] },
    { id: 'store', name: 'Storeroom', kind: 'in', pal: ['#3a2f24', '#1a140e'], props: [
      { t: 'pantry', x: .1, y: .14, w: .34, h: .56, obj: 'o_rshelf' },
      { t: 'sacks', x: .56, y: .52, w: .32, h: .24, obj: 'o_sacks' }] },
    { id: 'alley', name: 'Back Alley', kind: 'out', pal: ['#232a33', '#10141a'], props: [
      { t: 'bin', x: .14, y: .5, w: .18, h: .26, obj: 'o_bin' },
      { t: 'crates', x: .58, y: .52, w: .26, h: .24, obj: 'o_crates' }] }
  ],
  objects: {
    o_counter: { text: "A card on the counter: 'Happy 40 years, Martha! Your friendly rival — Rosa.'", clue: 'c_card' },
    o_board: { text: "Today's menu, written in chalk. Nothing unusual." },
    o_oven: { text: 'The oven is still warm. Someone baked here very early this morning.' },
    o_apron: { text: "Tom's apron hangs on the hook. In the pocket: a torn page corner, covered in old handwriting.", clue: 'c_page' },
    o_rshelf: { text: 'The shelf where the recipe book lived. Small floury handprints on the wood.', clue: 'c_hands' },
    o_sacks: { text: 'Heavy flour sacks. Something hard is hidden underneath — but they are too heavy to lift alone.' },
    o_bin: { text: "A torn entry form for the Festival Bake-Off. Name: 'T. Brennan'.", clue: 'c_form' },
    o_crates: { text: 'Empty milk crates, stacked by the door.' }
  },
  clues: {
    c_card: "Rosa's friendly card",
    c_page: 'Torn recipe page in an apron',
    c_hands: 'Small floury handprints',
    c_form: "Bake-Off entry form: 'T. Brennan'"
  },
  suspects: [
    { id: 'rosa', name: 'Rosa Marin', role: 'Rival baker', look: { skin: '#c99068', hair: '#1c1412', style: 'long', coat: '#9a2f34', collar: 'round', acc: 'scarf' },
      qs: [
        { q: 'Where were you at seven?', a: 'Opening my own shop across the street. Half the town was in line.' },
        { q: 'You left a card for Mrs. Bell.', need: 'c_card', a: "Of course. We compete every year — but she taught me to bake. I'd never hurt her." },
        { q: 'Who wants that book most?', a: "Anyone entering the Bake-Off. Her rye bread wins every year." }] },
    { id: 'tom', name: 'Tom Brennan', role: "Mrs. Bell's apprentice", look: { skin: '#f0cfae', hair: '#c98a3a', style: 'messy', coat: '#e8e2d6', collar: 'apron', acc: 'none' },
      qs: [
        { q: 'Where were you at seven?', a: 'Sweeping the storeroom, like every morning.' },
        { q: 'You entered the Bake-Off?', need: 'c_form', a: '...I wanted one chance to win something on my own. Is that so wrong?' },
        { q: 'What is this page in your apron?', need: 'c_page', a: "I only copied one recipe! I was going to put the book back, I swear!" }] },
    { id: 'pike', name: 'Mr. Pike', role: 'Food critic', look: { skin: '#e3b894', hair: '#5a5a5a', style: 'bald', coat: '#2b3d55', collar: 'tie', acc: 'monocle' },
      qs: [
        { q: 'Where were you at seven?', a: 'At breakfast in the Wellbrook Hotel. The waiter will remember my complaints.' },
        { q: 'Why visit the bakery today?', a: 'To taste the festival bread, as I do every year. It is my job.' },
        { q: 'Did you see anyone?', a: 'A young man running from the back alley at seven. Flour all over his sleeves.' }] }
  ],
  culprit: 'tom', key: ['c_page', 'c_hands', 'c_form'],
  solve: [
    "Tom took the book to copy Mrs. Bell's famous rye recipe for the Bake-Off.",
    'He hid it under the flour sacks, planning to return it before anyone noticed.',
    'The book is safe. Mrs. Bell forgives him — and promises to teach him properly. Case closed.'
  ]
},
{
  id: 'light', title: 'The Lighthouse Signal', place: 'Greyhaven Lighthouse', time: '10 p.m., a foggy night',
  intro: [
    'At ten o\'clock, the Greyhaven lighthouse went dark. A fishing boat nearly hit the rocks in the fog.',
    'This was no accident: someone switched off the light on purpose.',
    'Three people were near the lighthouse tonight. Find out who did it, and why.'
  ],
  locations: [
    { id: 'lamp', name: 'Lamp Room', kind: 'in', pal: ['#26303a', '#10161c'], props: [
      { t: 'lamp', x: .36, y: .14, w: .28, h: .5, obj: 'o_lamp' },
      { t: 'fusebox', x: .76, y: .3, w: .14, h: .24, obj: 'o_fuse' }] },
    { id: 'stairs', name: 'Spiral Stairs', kind: 'in', pal: ['#2e2a26', '#141210'], props: [
      { t: 'stairs', x: .2, y: .1, w: .5, h: .8, obj: 'o_stairs' }] },
    { id: 'office', name: "Keeper's Office", kind: 'in', pal: ['#3a2e22', '#1a140e'], props: [
      { t: 'desk', x: .3, y: .56, w: .4, h: .22, obj: 'o_log' },
      { t: 'board', x: .08, y: .16, w: .22, h: .3, obj: 'o_note' }] },
    { id: 'beach', name: 'Rocky Beach', kind: 'out', pal: ['#1a2630', '#0a1016'], props: [
      { t: 'boat', x: .14, y: .6, w: .34, h: .18, obj: 'o_boat' },
      { t: 'crates', x: .6, y: .56, w: .26, h: .22, obj: 'o_bcrates' }] }
  ],
  objects: {
    o_lamp: { text: 'The great lamp is cold. The bulb and lens are perfectly fine.' },
    o_fuse: { text: 'The main fuse is missing. It was pulled out by hand — it did not burn out.', clue: 'c_fuse' },
    o_stairs: { text: 'A leather glove with tar stains lies on the steps.', clue: 'c_glove' },
    o_log: { text: "The visitors' log: 'Mr. Crane, 9:40 p.m. — to admire the view.'", clue: 'c_logbook' },
    o_note: { text: "Ivy's shift note: 'Lamp checked at 9:30. All fine.'", clue: 'c_shift' },
    o_boat: { text: 'Fresh tracks in the sand where a small boat came ashore tonight.' },
    o_bcrates: { text: "Wooden crates hidden behind the rocks, stamped 'CRANE & CO.'", clue: 'c_crates' }
  },
  clues: {
    c_fuse: 'Fuse pulled out by hand',
    c_glove: 'Tar-stained glove on the stairs',
    c_logbook: 'Crane signed the log at 9:40',
    c_shift: "Ivy's note: lamp fine at 9:30",
    c_crates: "Crates stamped 'CRANE & CO.'"
  },
  suspects: [
    { id: 'ivy', name: 'Ivy Moss', role: "Keeper's assistant", look: { skin: '#f3d7c2', hair: '#d7b25a', style: 'bob', coat: '#3d5a6b', collar: 'round', acc: 'none' },
      qs: [
        { q: 'Where were you at ten?', a: 'I checked the lamp at half past nine, then went down to make tea.' },
        { q: 'Crane signed in after you left.', need: 'c_logbook', a: 'Yes! He said he wanted to see the stars. In this fog? I thought it was strange.' },
        { q: 'Who can open the fuse box?', a: 'Anyone who knows where it is. It has no lock.' }] },
    { id: 'gus', name: 'Old Gus', role: 'Fisherman', look: { skin: '#c48e62', hair: '#e8e8e8', style: 'beard', coat: '#5a4630', collar: 'knit', acc: 'cap' },
      qs: [
        { q: 'Where were you at ten?', a: 'Out at sea, mending nets by lantern. Nearly hit the rocks when the light died!' },
        { q: 'Is this tar-stained glove yours?', need: 'c_glove', a: "Not mine. My gloves are wool. There's tar on every crate in this harbor." },
        { q: 'Did you see another boat?', a: 'A small boat with no lights, heading for the beach. Smugglers, I thought.' }] },
    { id: 'crane', name: 'Mr. Crane', role: 'Harbor merchant', look: { skin: '#e6bf98', hair: '#3a2a1a', style: 'slick', coat: '#232323', collar: 'tie', acc: 'hat' },
      qs: [
        { q: 'Where were you at ten?', a: 'At the harbor inn, all evening. Ask anyone.' },
        { q: 'You signed the log at 9:40.', need: 'c_logbook', a: '...I may have stopped by. Briefly. For the view.' },
        { q: 'Your crates are on the beach.', need: 'c_crates', a: 'Those could be anyone\'s! ...Fine. I want a lawyer.' }] }
  ],
  culprit: 'crane', key: ['c_logbook', 'c_crates'],
  solve: [
    'Mr. Crane climbed the lighthouse at 9:40 and pulled the fuse, so his boat could land unseen in the dark.',
    'His crates of smuggled goods were waiting behind the rocks. The missing fuse is found in his coat pocket.',
    'The light of Greyhaven shines again — and every boat comes home safely. Case closed.'
  ]
}];
