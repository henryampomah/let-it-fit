import { DAY_MS, HOUR_MS } from '../lib/time';

/**
 * Six ILLUSTRATIVE challenges. Titles, briefs and requirements are invented for this
 * prototype; they are not the official CBC challenge content.
 *
 * Dates are generated from a schedule anchor saved on first visit, so the demo always shows a
 * realistic mix of past, open and upcoming challenges. Each challenge opens at 09:00 GMT and
 * closes 48 hours later, when the next one opens.
 */
export interface ChallengeContent {
  id: number;
  title: string;
  theme: string;
  summary: string;
  brief: string[];
  requirements: string[];
  judging: string[];
}

export interface Challenge extends ChallengeContent {
  opensAt: number;
  closesAt: number;
}

export const TOTAL_CHALLENGES = 6;
export const OPEN_HOUR_GMT = 9;
export const CHALLENGE_LENGTH_MS = 2 * DAY_MS;

const CONTENT: ChallengeContent[] = [
  {
    id: 1,
    title: 'Campus Route Finder',
    theme: 'Getting around',
    summary: 'Help a first-year find the quickest walk from their hall to any lecture venue.',
    brief: [
      'New students lose time every morning working out where a lecture venue is. Build a small tool that takes a starting hall and a destination and gives clear walking directions.',
      'Keep it simple enough to use while walking: large text, few taps, and directions that make sense without a map.',
    ],
    requirements: [
      'Let the user pick a starting point and a destination from a list of at least eight campus locations.',
      'Show step-by-step directions and an estimated walking time.',
      'Work on a phone screen 360 pixels wide.',
      'Include a short README that explains how to run the project.',
    ],
    judging: ['Usefulness to a new student', 'Clarity of directions', 'Mobile usability', 'Code quality and README'],
  },
  {
    id: 2,
    title: 'Study Group Matcher',
    theme: 'Learning together',
    summary: 'Match students who share a course and a free time slot into small study groups.',
    brief: [
      'Revision is easier with others, but finding people with the same course and a matching free hour is hard. Build a tool that suggests study groups.',
      'Use made-up student records only. Do not collect real names, phone numbers or student IDs.',
    ],
    requirements: [
      'Accept a list of students with courses and free time slots (sample data is fine).',
      'Suggest groups of three to five students who share a course and a time slot.',
      'Explain why each group was suggested.',
      'Use fictional data only.',
    ],
    judging: ['Quality of the matching', 'Explanation of results', 'Handling of edge cases', 'Presentation'],
  },
  {
    id: 3,
    title: 'Hall Market Board',
    theme: 'Student economy',
    summary: 'A notice board where students in a hall can list and find second-hand items.',
    brief: [
      'Textbooks, fans and kettles change hands every semester. Build a simple board where a student can post an item and others can browse and filter it.',
      'Focus on trust and clarity: what is the item, what condition is it in, and how do you arrange a handover safely on campus?',
    ],
    requirements: [
      'Post an item with a title, category, condition and price in cedis.',
      'Browse and filter listings by category and price.',
      'Mark an item as sold.',
      'Show safety guidance for in-person handovers.',
    ],
    judging: ['Ease of posting', 'Browsing and filtering', 'Attention to safety', 'Visual polish'],
  },
  {
    id: 4,
    title: 'Exam Timetable, Clearly',
    theme: 'Information design',
    summary: 'Turn a dense exam timetable into a personal schedule a student can read at a glance.',
    brief: [
      'Exam timetables are long tables that are hard to read on a phone. Build a tool where a student selects their courses and sees only their own exams, in date order.',
      'Make clashes and back-to-back papers impossible to miss.',
    ],
    requirements: [
      'Load a sample timetable of at least 20 papers.',
      'Let the student select their courses and see a personal schedule.',
      'Highlight clashes and papers on consecutive days with text, not colour alone.',
      'Allow the schedule to be printed or saved.',
    ],
    judging: ['Readability', 'Clash detection', 'Accessibility', 'Usefulness'],
  },
  {
    id: 5,
    title: 'Canteen Waste Tracker',
    theme: 'Sustainability',
    summary: 'Help a campus canteen record leftover food and spot patterns that reduce waste.',
    brief: [
      'Canteens cook in bulk and some food is thrown away each day. Build a tool that records daily leftovers and shows simple trends.',
      'The person entering data is busy, so recording a day should take under a minute.',
    ],
    requirements: [
      'Record leftovers per dish per day.',
      'Show a weekly summary and the dishes with the most waste.',
      'Suggest one practical action based on the data.',
      'Include sample data covering at least two weeks.',
    ],
    judging: ['Speed of data entry', 'Insightfulness of summaries', 'Practicality', 'Presentation'],
  },
  {
    id: 6,
    title: 'Holiday Showcase',
    theme: 'Finish strong',
    summary: 'Polish your best build from the holiday and present it in a short showcase page.',
    brief: [
      'Pick the project you are proudest of from this challenge series, improve it, and present it to the club.',
      'Tell the story: the problem, what you built, what you learned and what you would do next.',
    ],
    requirements: [
      'Choose one earlier entry, or a new project, and improve it.',
      'Write a showcase page covering the problem, solution and lessons learned.',
      'Include at least two screenshots or a short screen recording link.',
      'List the tools you used, including any AI assistance.',
    ],
    judging: ['Quality of improvement', 'Storytelling', 'Reflection', 'Overall craft'],
  },
];

/** The anchor is 09:00 GMT four days before the first visit, so challenge 3 opens on the day of the first visit. */
export function defaultScheduleAnchor(now: number): number {
  const d = new Date(now);
  const today = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return today - 4 * DAY_MS + OPEN_HOUR_GMT * HOUR_MS;
}

export function buildChallenges(anchor: number): Challenge[] {
  return CONTENT.map((c, i) => {
    const opensAt = anchor + i * CHALLENGE_LENGTH_MS;
    return { ...c, opensAt, closesAt: opensAt + CHALLENGE_LENGTH_MS };
  });
}
