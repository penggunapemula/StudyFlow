import { addDays, diffDays, startOfWeek, todayISO, toISO } from './dateUtils.js';

export const LEVEL_TITLES = ['Freshman', 'Explorer', 'Scholar', 'Achiever', 'Strategist', 'Master', 'Legend'];
export const XP_PER_TASK = 20; // plus 1 XP per focused minute
const XP_STEP = 150; // level n starts at XP_STEP * (n - 1)^2
const xpAtLevel = (level) => XP_STEP * (level - 1) ** 2;

const intensity = (minutes, tasks) => {
  const score = minutes + tasks * 20;
  if (score <= 0) return 0;
  if (score < 25) return 1;
  if (score < 60) return 2;
  if (score < 120) return 3;
  return 4;
};

/** Everything the Momentum panel shows, derived from the existing data (nothing extra is stored). */
export function computeProgress(data, today = todayISO(), weeks = 15) {
  const days = {};
  const bump = (date, key, n) => {
    if (!days[date]) days[date] = { minutes: 0, tasks: 0 };
    days[date][key] += n;
  };
  data.sessions.forEach((s) => bump(s.date, 'minutes', s.minutes));
  const done = data.tasks.filter((t) => t.status === 'Completed');
  done.forEach((t) => { if (t.completedAt) bump(toISO(new Date(t.completedAt)), 'tasks', 1); });

  const isActive = (d) => !!days[d] && (days[d].minutes > 0 || days[d].tasks > 0);

  // A streak stays alive until the end of today even if today has no activity yet.
  let cursor = isActive(today) ? today : addDays(today, -1);
  let streak = 0;
  while (isActive(cursor)) { streak += 1; cursor = addDays(cursor, -1); }

  const activeDates = Object.keys(days).filter(isActive).sort();
  let longest = 0;
  let run = 0;
  activeDates.forEach((d, i) => {
    run = i > 0 && diffDays(d, activeDates[i - 1]) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  });

  const totalMinutes = data.sessions.reduce((s, x) => s + x.minutes, 0);
  const xp = totalMinutes + done.length * XP_PER_TASK;
  const level = Math.floor(Math.sqrt(xp / XP_STEP)) + 1;
  const floor = xpAtLevel(level);
  const ceil = xpAtLevel(level + 1);

  const start = startOfWeek(addDays(today, -(weeks - 1) * 7));
  const grid = Array.from({ length: weeks }, (_, w) => Array.from({ length: 7 }, (_, i) => {
    const date = addDays(start, w * 7 + i);
    const d = days[date] || { minutes: 0, tasks: 0 };
    return { date, minutes: d.minutes, tasks: d.tasks, level: intensity(d.minutes, d.tasks), future: date > today };
  }));

  const bestDayMinutes = Math.max(0, ...Object.values(days).map((d) => d.minutes));
  const longestSession = Math.max(0, ...data.sessions.map((s) => s.minutes));
  const onTime = done.filter((t) => t.completedAt && toISO(new Date(t.completedAt)) <= t.dueDate).length;

  const def = (id, title, desc, icon, current, goal) => ({
    id, title, desc, icon, current: Math.min(current, goal), goal, unlocked: current >= goal,
  });
  const achievements = [
    def('first-step', 'First step', 'Complete your first task', 'Sparkles', done.length, 1),
    def('task-slayer', 'Task slayer', 'Complete 10 tasks', 'Trophy', done.length, 10),
    def('on-time', 'Right on time', 'Finish 5 tasks by their deadline', 'Target', onTime, 5),
    def('deep-focus', 'Deep focus', 'Finish a 45 minute session', 'Zap', longestSession, 45),
    def('hour-power', 'Hour power', 'Study 60 minutes in one day', 'Clock', bestDayMinutes, 60),
    def('streak-3', 'On a roll', 'Reach a 3 day streak', 'Flame', longest, 3),
    def('streak-7', 'Unstoppable', 'Reach a 7 day streak', 'Rocket', longest, 7),
    def('marathon', 'Marathon', 'Study 10 hours in total', 'Medal', totalMinutes, 600),
  ];

  return {
    streak, longest, xp, level, title: LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)],
    xpIntoLevel: xp - floor, xpForNext: ceil - floor, levelProgress: Math.min(100, ((xp - floor) / (ceil - floor)) * 100),
    grid, achievements, unlockedCount: achievements.filter((a) => a.unlocked).length,
    activeDays: activeDates.length,
  };
}
