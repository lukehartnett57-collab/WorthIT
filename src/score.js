// WorthIT Score logic.
// Starts at 50 and moves up or down for each answer, so the result can always be explained.

// Quick Check questions and answer options
export const QUESTIONS = [
  {
    key: 'frequency',
    title: 'How often will you use it?',
    options: [
      { value: 'daily', label: 'Daily' },
      { value: 'weekly', label: 'A few times a week' },
      { value: 'monthly', label: 'A few times a month' },
      { value: 'rarely', label: 'Rarely' },
    ],
  },
  {
    key: 'need',
    title: 'Is it a need or a want?',
    options: [
      { value: 'need', label: 'I need it' },
      { value: 'both', label: 'A bit of both' },
      { value: 'want', label: 'I just want it' },
    ],
  },
  {
    key: 'similar',
    title: 'Do you already own something similar?',
    options: [
      { value: 'no', label: 'No' },
      { value: 'yes', label: 'Yes' },
    ],
  },
  {
    key: 'duration',
    title: 'How long have you wanted it?',
    options: [
      { value: 'today', label: 'Just saw it' },
      { value: 'days', label: 'A few days' },
      { value: 'weeks', label: '1–4 weeks' },
      { value: 'months', label: 'Over a month' },
    ],
  },
];

// Rough number of uses in one year for each answer
const USES_PER_YEAR = { daily: 365, weekly: 156, monthly: 36, rarely: 6 };

// Points added or taken away for each answer
const FREQUENCY_POINTS = { daily: 20, weekly: 10, monthly: 0, rarely: -15 };
const NEED_POINTS = { need: 15, both: 5, want: -5 };
const SIMILAR_POINTS = { no: 5, yes: -15 };
const DURATION_POINTS = { today: -15, days: -5, weeks: 5, months: 10 };

// Formats a number as euro
const euro = (n) => '€' + n.toFixed(2);

// Works out the WorthIT Score and the reasons
export function calculateScore(check, hourlyWage) {
  const { price, frequency, need, similar, duration } = check;
  let score = 50;
  const reasons = [];

  // 1. Work hours
  if (hourlyWage > 0) {
    const hours = price / hourlyWage;
    let pts = 0;
    if (hours <= 2) pts = 10;
    else if (hours <= 8) pts = 0;
    else if (hours <= 20) pts = -5;
    else pts = -10;
    score += pts;
    reasons.push({
      title: 'Work time',
      text: `${euro(price)} is about ${hours.toFixed(1)} hours of work`,
      points: pts,
    });
  }

  // 2. Cost per use (over one year)
  const uses = USES_PER_YEAR[frequency];
  score += FREQUENCY_POINTS[frequency];
  reasons.push({
    title: 'Cost per use',
    text: `About ${euro(price / uses)} per use over a year`,
    points: FREQUENCY_POINTS[frequency],
  });

  // 3. Need vs want
  score += NEED_POINTS[need];
  reasons.push({
    title: 'Need vs want',
    text: need === 'need' ? 'You need this' : need === 'both' ? 'Part need, part want' : 'Mostly a want',
    points: NEED_POINTS[need],
  });

  // 4. Similar item
  score += SIMILAR_POINTS[similar];
  reasons.push({
    title: 'Similar item',
    text: similar === 'yes' ? 'You already own something similar' : 'Nothing similar at home',
    points: SIMILAR_POINTS[similar],
  });

  // 5. How long wanted
  score += DURATION_POINTS[duration];
  reasons.push({
    title: 'How long wanted',
    text: duration === 'today' ? 'Just saw it, could be an impulse' : 'You have wanted it for a while',
    points: DURATION_POINTS[duration],
  });

  // Keep the score between 0 and 100
  score = Math.max(0, Math.min(100, Math.round(score)));
  return { score, reasons, ...verdict(score) };
}

// Label, colour and suggested cool-off for a score
export function verdict(score) {
  if (score >= 75) return { label: 'Worth It', color: '#14B8A6', coolOff: 24 };
  if (score >= 50) return { label: 'Think About It', color: '#F59E0B', coolOff: 48 };
  return { label: 'Probably Not', color: '#FB7185', coolOff: 72 };
}
