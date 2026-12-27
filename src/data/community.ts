/** Fictional people and posts for the prototype. Any resemblance to real students is coincidental. */
export interface Participant {
  name: string;
  hall: string;
  entries: number;
  points: number;
}

export const POINTS_PER_ENTRY = 100;

export const PARTICIPANTS: Participant[] = [
  { name: 'Akosua Fictional', hall: 'Volta Hall', entries: 2, points: 245 },
  { name: 'Kwame Sample', hall: 'Commonwealth Hall', entries: 2, points: 230 },
  { name: 'Efua Placeholder', hall: 'Legon Hall', entries: 2, points: 220 },
  { name: 'Yaw Example', hall: 'Akuafo Hall', entries: 2, points: 205 },
  { name: 'Abena Testcase', hall: 'Mensah Sarbah Hall', entries: 2, points: 200 },
  { name: 'Kofi Mockup', hall: 'Jean Nelson Hall', entries: 1, points: 140 },
  { name: 'Adwoa Prototype', hall: 'Elizabeth Sey Hall', entries: 1, points: 125 },
  { name: 'Kojo Wireframe', hall: 'Alexander Kwapong Hall', entries: 1, points: 115 },
  { name: 'Esi Storyboard', hall: 'Hilla Limann Hall', entries: 1, points: 110 },
  { name: 'Nana Sketch', hall: 'Volta Hall', entries: 1, points: 100 },
  { name: 'Afua Draft', hall: 'Legon Hall', entries: 0, points: 0 },
];

export interface Post {
  id: number;
  kind: 'Announcement' | 'Discussion' | 'Showcase';
  author: string;
  title: string;
  body: string;
  replies: number;
  age: string;
}

export const POSTS: Post[] = [
  {
    id: 1,
    kind: 'Announcement',
    author: 'CBC Organisers (fictional)',
    title: 'Deadlines are at 09:00 GMT',
    body: 'Every challenge closes at 09:00 GMT, exactly 48 hours after it opens. Submit early if you can: edits are allowed until the deadline.',
    replies: 12,
    age: '2 days ago',
  },
  {
    id: 2,
    kind: 'Discussion',
    author: 'Kwame Sample',
    title: 'How are you storing sample data for challenge 2?',
    body: 'I used a JSON file with 40 made-up students. Curious whether anyone generated theirs with a script.',
    replies: 8,
    age: '1 day ago',
  },
  {
    id: 3,
    kind: 'Showcase',
    author: 'Akosua Fictional',
    title: 'My route finder now works offline',
    body: 'Added a service worker so directions load in lecture halls with weak signal. Happy to share what I learned.',
    replies: 5,
    age: '20 hours ago',
  },
  {
    id: 4,
    kind: 'Discussion',
    author: 'Efua Placeholder',
    title: 'Looking for feedback partners',
    body: 'Anyone want to swap five-minute reviews before the deadline? Reply with your repository link.',
    replies: 14,
    age: '6 hours ago',
  },
];

export const OFFICE_HOURS = [
  { day: 'Mondays', time: '16:00 to 17:00 GMT', topic: 'Getting unstuck: bring your bug' },
  { day: 'Wednesdays', time: '16:00 to 17:00 GMT', topic: 'Design and accessibility reviews' },
  { day: 'Fridays', time: '18:00 to 19:00 GMT', topic: 'Show and tell' },
];
