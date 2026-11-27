// Original lines written for studylofi (no attributions).
export const QUOTES = [
  "It is all a part of the process.",
  "Small steps still move you forward.",
  "You don't have to finish today. You just have to start.",
  "Rest is part of the work.",
  "Progress, not perfection.",
  "One page at a time.",
  "Be gentle with yourself today.",
  "Focus on the next 25 minutes. That's all.",
  "Done is better than perfect.",
  "You've handled hard things before.",
  "Slow is smooth, smooth is fast.",
  "Drink some water. Stretch. Then keep going.",
  "Your future self is cheering for you.",
  "Curiosity is a superpower.",
  "Confusion is the first step to understanding.",
  "It's okay to ask for help.",
  "A messy draft beats a blank page.",
  "Breathe in. Breathe out. Begin.",
  "You are allowed to take breaks.",
  "Little by little becomes a lot.",
  "Today's effort is tomorrow's ease.",
  "You are learning, not failing.",
  "Mistakes are proof you're trying.",
  "Make it work, then make it nice.",
  "The best time to start was earlier. The next best is now.",
  "Comparison steals focus. Look at your own path.",
  "Celebrate the small wins.",
  "Quiet mind, steady hands.",
  "You're doing better than you think.",
  "Enthusiasm can change the whole day.",
  "One email at a time.",
  "Close a tab. Open your focus.",
  "Ship the small thing first.",
  "Clear desk, clear head.",
  "Log off on time. The work will wait.",
  "Good work is a lot of ordinary days.",
] as const;

const DAY_MS = 86_400_000;

/** Same quote all day (local time), a different one each day. */
export function dailyIndex(date: Date, length: number = QUOTES.length) {
  const localDay = Math.floor((date.getTime() - date.getTimezoneOffset() * 60_000) / DAY_MS);
  // stride by a prime so consecutive days don't walk the list in order
  return (((localDay * 7) % length) + length) % length;
}
