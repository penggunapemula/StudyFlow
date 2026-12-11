import { addDays, parseISO, toISO, weekdayIndex } from './dateUtils.js';

export const LEADS = [30, 10]; // minutes before the activity

export const isSupported = () => typeof window !== 'undefined' && 'Notification' in window;
export const getPermission = () => (isSupported() ? Notification.permission : 'unsupported');

export const requestPermission = async () => {
  if (!isSupported()) return 'unsupported';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
};

/** Shows a desktop notification. Returns true when the browser accepted it. */
export const showNotification = (title, body, tag) => {
  if (getPermission() !== 'granted') return false;
  try {
    const n = new Notification(title, { body, tag, icon: '/favicon.svg' });
    n.onclick = () => { window.focus(); n.close(); };
    return true;
  } catch {
    return false;
  }
};

const at = (iso, time) => {
  const d = parseISO(iso);
  const [h, m] = time.split(':').map(Number);
  d.setHours(h, m, 0, 0);
  return d;
};

/** Everything with a start time in the next `days` days that is still in the future (respects category switches). */
export function collectOccurrences(data, now = new Date(), days = 2) {
  const nf = data.preferences.notifications;
  const out = [];
  const start = toISO(now);
  for (let i = 0; i < days; i += 1) {
    const date = addDays(start, i);
    const wd = weekdayIndex(date);
    if (nf.classes) {
      data.schedules.filter((s) => s.day === wd).forEach((s) => out.push({
        key: `class:${s.id}:${date}`, kind: 'Class', verb: 'starts', title: s.subject,
        time: s.startTime, startsAt: at(date, s.startTime), detail: [s.room, s.lecturer].filter(Boolean).join(' · '),
      }));
    }
    if (nf.events) {
      data.events.filter((e) => e.date === date && e.time).forEach((e) => out.push({
        key: `event:${e.id}:${date}`, kind: 'Event', verb: 'starts', title: e.title,
        time: e.time, startsAt: at(date, e.time), detail: e.type,
      }));
    }
    if (nf.tasks) {
      data.tasks.filter((t) => t.dueDate === date && t.dueTime && t.status !== 'Completed').forEach((t) => out.push({
        key: `task:${t.id}:${date}`, kind: 'Deadline', verb: 'is due', title: t.title,
        time: t.dueTime, startsAt: at(date, t.dueTime), detail: t.subject,
      }));
    }
  }
  return out.filter((o) => o.startsAt > now).sort((a, b) => a.startsAt - b.startsAt);
}

/**
 * Reminders that should fire right now. The 30-minute reminder covers (10, 30] minutes,
 * the 10-minute reminder covers (0, 10], so a late-opened app never shows a stale reminder.
 */
export function dueReminders(occurrences, prefs, notified, now = new Date()) {
  const leads = LEADS.filter((l) => prefs[`remind${l}`]);
  const due = [];
  occurrences.forEach((o) => {
    const mins = (o.startsAt - now) / 60000;
    leads.forEach((lead, i) => {
      const lower = leads[i + 1] ?? 0;
      const id = `${o.key}:${lead}`;
      if (mins <= lead && mins > lower && !notified[id]) due.push({ ...o, lead, mins, id });
    });
  });
  return due;
}

export const reminderText = (r) => {
  const n = Math.max(1, Math.round(r.mins));
  return {
    title: `${r.title} ${r.verb} in ${n} min`,
    body: `${r.kind} at ${r.time}${r.detail ? ` · ${r.detail}` : ''}`,
  };
};
