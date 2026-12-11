import { addDays, isISODate, isTime, toISO, todayISO } from '../utils/dateUtils.js';
import { GRADE_POINTS } from '../utils/gpaUtils.js';

export const STORAGE_KEY = 'studyflow:data:v1';
export const storageKeyFor = (userId) => `${STORAGE_KEY}:${userId}`;
export const DATA_VERSION = 1;

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const PRIORITIES = ['Low', 'Medium', 'High'];
export const STATUSES = ['To Do', 'In Progress', 'Completed'];
export const EVENT_TYPES = ['Academic', 'Exam', 'Holiday', 'Personal'];
export const SCHEDULE_COLORS = [
  { name: 'Indigo', value: '#4f46e5' },
  { name: 'Purple', value: '#8b5cf6' },
  { name: 'Blue', value: '#0284c7' },
  { name: 'Green', value: '#16a34a' },
  { name: 'Orange', value: '#ea8a0c' },
  { name: 'Rose', value: '#e11d48' },
];

const defaultProfile = {
  name: 'Student',
  username: 'student',
  major: '',
  university: '',
  dailyTargetMinutes: 120,
};
const defaultNotifications = {
  enabled: false, remind30: true, remind10: true, classes: true, events: true, tasks: true, timer: true,
};
const defaultPreferences = {
  theme: 'light',
  timer: { focus: 25, short: 5, long: 15 },
  notifications: { ...defaultNotifications },
};
const defaultGpa = { prevGpa: '', prevCredits: '', targetGpa: '3.50' };

export const createEmptyData = () => ({
  version: DATA_VERSION,
  profile: { ...defaultProfile },
  preferences: {
    ...defaultPreferences,
    timer: { ...defaultPreferences.timer },
    notifications: { ...defaultNotifications },
  },
  tasks: [],
  schedules: [],
  events: [],
  sessions: [],
  courses: [],
  gpa: { ...defaultGpa },
});

/** Demo data, with dates relative to today so the dashboard always looks alive. */
export const createInitialData = () => {
  const today = todayISO();
  const d = (n) => addDays(today, n);
  const at = (n, h, m) => {
    const x = new Date();
    x.setDate(x.getDate() + n);
    x.setHours(h, m, 0, 0);
    return x.toISOString();
  };
  const t = (title, description, subject, due, priority, status, doneOffset) => ({
    id: uid(), title, description, subject, dueDate: d(due), dueTime: '', priority, status,
    completedAt: status === 'Completed' ? at(doneOffset ?? due, 15, 0) : null,
    createdAt: at(-7, 9, 0),
  });
  const s = (subject, lecturer, room, day, startTime, endTime, color) => ({
    id: uid(), subject, lecturer, room, day, startTime, endTime, color,
  });
  const session = (offset, minutes, hour, label) => ({
    id: uid(), type: 'focus', minutes, label, date: d(offset), completedAt: at(offset, hour, 0),
  });
  const course = (name, credits, grade) => ({ id: uid(), name, credits, grade });
  const [indigo, purple, blue, green, orange, rose] = SCHEDULE_COLORS.map((c) => c.value);

  // About three months of earlier study history, so the activity heatmap has something to show.
  const topics = ['Calculus', 'Database Systems', 'Data Structures', 'Software Engineering', 'Reading'];
  const history = [];
  for (let off = -60; off <= -8; off += 1) {
    const w = Math.abs((off * 37) % 11);
    if (w >= 5) history.push(session(off, 25 * (1 + (w % 3)), 8 + (w % 10), topics[w % topics.length]));
  }

  return {
    ...createEmptyData(),
    profile: {
      name: 'Alex Pratama', username: 'alexp', major: 'Computer Science',
      university: 'State University', dailyTargetMinutes: 120,
    },
    tasks: [
      t('Database normalization worksheet', 'Normalize the ERD to 3NF and document each step.', 'Database Systems', -2, 'High', 'In Progress'),
      t('Calculus problem set 5', 'Chapters 7.1 to 7.4, odd-numbered problems.', 'Calculus II', 0, 'High', 'To Do'),
      t('Read chapter 6: Graph algorithms', 'Take notes on BFS, DFS and Dijkstra.', 'Data Structures', 1, 'Medium', 'To Do'),
      t('Software requirement specification draft', 'Group project: functional and non-functional requirements.', 'Software Engineering', 3, 'High', 'In Progress'),
      t('Prepare English presentation slides', 'Five-minute talk about a tech trend.', 'Technical English', 5, 'Low', 'To Do'),
      t('Discrete math quiz revision', 'Logic, sets and relations.', 'Discrete Mathematics', 6, 'Medium', 'To Do'),
      t('Data structures lab report', 'Linked list and stack implementation.', 'Data Structures', 10, 'Medium', 'To Do'),
      t('Submit KRS form', 'Course registration for next semester.', 'Administration', -1, 'Low', 'Completed', -2),
      t('Binary tree coding exercise', 'Insert, delete and traversal in JavaScript.', 'Data Structures', -3, 'Medium', 'Completed', -3),
      t('Statistics homework 3', '', 'Calculus II', 2, 'Low', 'Completed', 0),
    ],
    schedules: [
      s('Data Structures', 'Dr. Hendra Wijaya', 'Lab 2.1', 0, '08:00', '09:40', indigo),
      s('Calculus II', 'Prof. Sari Dewi', 'Room B-301', 0, '10:00', '11:40', purple),
      s('Database Systems', 'Dr. Rina Kusuma', 'Lab 3.2', 1, '09:00', '11:30', blue),
      s('Technical English', 'Ms. Laura Chen', 'Room A-105', 1, '13:00', '14:40', orange),
      s('Software Engineering', 'Dr. Budi Santoso', 'Room B-204', 2, '08:00', '10:30', green),
      s('Discrete Mathematics', 'Prof. Anton Reza', 'Room B-301', 2, '13:00', '14:40', rose),
      s('Data Structures', 'Dr. Hendra Wijaya', 'Room A-201', 3, '10:00', '11:40', indigo),
      s('Database Systems', 'Dr. Rina Kusuma', 'Room A-201', 3, '13:00', '14:40', blue),
      s('Calculus II', 'Prof. Sari Dewi', 'Room B-301', 4, '08:00', '09:40', purple),
      s('Software Engineering', 'Dr. Budi Santoso', 'Lab 3.2', 4, '10:00', '11:40', green),
    ],
    events: [
      { id: uid(), title: 'Study group: Data Structures', date: d(2), time: '16:00', type: 'Personal', notes: 'Library, 2nd floor discussion room.' },
      { id: uid(), title: 'Midterm exams begin', date: d(14), time: '', type: 'Exam', notes: 'Check the exam schedule on the faculty portal.' },
      { id: uid(), title: 'Faculty seminar', date: d(7), time: '10:00', type: 'Academic', notes: 'Guest lecture on cloud computing.' },
      { id: uid(), title: 'National holiday', date: d(20), time: '', type: 'Holiday', notes: 'No classes.' },
    ],
    sessions: [
      session(-6, 50, 9, 'Calculus'), session(-5, 75, 14, 'Database Systems'),
      session(-4, 25, 10, 'Reading'), session(-3, 100, 16, 'Data Structures'),
      session(-2, 50, 19, 'Software Engineering'), session(-1, 75, 15, 'Discrete Math'),
      session(0, 25, 8, 'Calculus'),
      ...history,
    ],
    courses: [
      course('Data Structures', 3, 'A'), course('Calculus II', 3, 'AB'),
      course('Database Systems', 3, 'A'), course('Software Engineering', 3, 'B'),
      course('Discrete Mathematics', 3, 'BC'), course('Technical English', 2, 'A'),
    ],
    gpa: { prevGpa: '3.42', prevCredits: '58', targetGpa: '3.50' },
  };
};

/** Fresh data for a newly registered account (optionally pre-filled with demo content). */
export const createUserData = ({ name, username, withDemo }) => {
  const base = withDemo ? createInitialData() : createEmptyData();
  return {
    ...base,
    profile: { ...base.profile, name, username, major: '', university: '' },
  };
};

/* ---------- Sanitizers: make any stored/imported value safe to use ---------- */

const str = (v, fallback = '') => (typeof v === 'string' ? v : fallback);
const oneOf = (v, list, fallback) => (list.includes(v) ? v : fallback);
const num = (v, fallback, min = -Infinity, max = Infinity) => {
  const n = typeof v === 'number' ? v : parseFloat(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};
const list = (v, normalize) =>
  (Array.isArray(v) ? v : [])
    .filter((x) => x && typeof x === 'object')
    .map(normalize)
    .filter(Boolean);
const idOf = (x) => (typeof x.id === 'string' && x.id ? x.id : uid());
const isoOr = (v, fallback) => (isISODate(v) ? v : fallback);

export const sanitizeData = (raw) => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Invalid data');
  const base = createEmptyData();
  const today = todayISO();
  const p = raw.profile && typeof raw.profile === 'object' ? raw.profile : {};
  const pref = raw.preferences && typeof raw.preferences === 'object' ? raw.preferences : {};
  const tm = pref.timer && typeof pref.timer === 'object' ? pref.timer : {};
  const g = raw.gpa && typeof raw.gpa === 'object' ? raw.gpa : {};
  const nf = pref.notifications && typeof pref.notifications === 'object' ? pref.notifications : {};
  const bool = (v, fallback) => (typeof v === 'boolean' ? v : fallback);

  return {
    version: DATA_VERSION,
    profile: {
      name: str(p.name, base.profile.name).trim() || base.profile.name,
      username: str(p.username, base.profile.username).trim() || base.profile.username,
      major: str(p.major),
      university: str(p.university),
      dailyTargetMinutes: num(p.dailyTargetMinutes, 120, 5, 1440),
    },
    preferences: {
      theme: oneOf(pref.theme, ['light', 'dark'], 'light'),
      timer: {
        focus: num(tm.focus, 25, 1, 180),
        short: num(tm.short, 5, 1, 180),
        long: num(tm.long, 15, 1, 180),
      },
      notifications: {
        enabled: bool(nf.enabled, false),
        remind30: bool(nf.remind30, true),
        remind10: bool(nf.remind10, true),
        classes: bool(nf.classes, true),
        events: bool(nf.events, true),
        tasks: bool(nf.tasks, true),
        timer: bool(nf.timer, true),
      },
    },
    tasks: list(raw.tasks, (x) => ({
      id: idOf(x),
      title: str(x.title, 'Untitled task') || 'Untitled task',
      description: str(x.description),
      subject: str(x.subject),
      dueDate: isoOr(x.dueDate, today),
      dueTime: isTime(x.dueTime) ? x.dueTime : '',
      priority: oneOf(x.priority, PRIORITIES, 'Medium'),
      status: oneOf(x.status, STATUSES, 'To Do'),
      completedAt: typeof x.completedAt === 'string' ? x.completedAt : null,
      createdAt: typeof x.createdAt === 'string' ? x.createdAt : new Date().toISOString(),
    })),
    schedules: list(raw.schedules, (x) => {
      const startTime = isTime(x.startTime) ? x.startTime : '08:00';
      const endTime = isTime(x.endTime) && x.endTime > startTime ? x.endTime : '09:40';
      return {
        id: idOf(x),
        subject: str(x.subject, 'Untitled class') || 'Untitled class',
        lecturer: str(x.lecturer),
        room: str(x.room),
        day: Math.round(num(x.day, 0, 0, 6)),
        startTime,
        endTime: endTime > startTime ? endTime : '23:59',
        color: typeof x.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(x.color) ? x.color : SCHEDULE_COLORS[0].value,
      };
    }),
    events: list(raw.events, (x) => ({
      id: idOf(x),
      title: str(x.title, 'Untitled event') || 'Untitled event',
      date: isoOr(x.date, today),
      time: isTime(x.time) ? x.time : '',
      type: oneOf(x.type, EVENT_TYPES, 'Academic'),
      notes: str(x.notes),
    })),
    sessions: list(raw.sessions, (x) => {
      const completedAt = typeof x.completedAt === 'string' && !Number.isNaN(Date.parse(x.completedAt))
        ? x.completedAt : new Date().toISOString();
      return {
        id: idOf(x),
        type: 'focus',
        minutes: num(x.minutes, 25, 0, 1440),
        label: str(x.label),
        completedAt,
        date: isoOr(x.date, toISO(new Date(completedAt))),
      };
    }),
    courses: list(raw.courses, (x) => ({
      id: idOf(x),
      name: str(x.name, 'Untitled course') || 'Untitled course',
      credits: num(x.credits, 3, 1, 10),
      grade: x.grade in GRADE_POINTS ? x.grade : 'A',
    })),
    gpa: {
      prevGpa: g.prevGpa === undefined || g.prevGpa === null ? '' : String(g.prevGpa),
      prevCredits: g.prevCredits === undefined || g.prevCredits === null ? '' : String(g.prevCredits),
      targetGpa: g.targetGpa === undefined || g.targetGpa === null ? '3.50' : String(g.targetGpa),
    },
  };
};
