import { sanitizeData } from '../data/initialData.js';
import { todayISO } from './dateUtils.js';

export const exportData = (data) => {
  const payload = { app: 'StudyFlow', version: 1, exportedAt: new Date().toISOString(), data };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `studyflow-backup-${todayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

/** Parses and validates a backup file. Throws an Error with a readable message. */
export const parseImport = (text) => {
  let obj;
  try {
    obj = JSON.parse(text);
  } catch {
    throw new Error('This file is not valid JSON.');
  }
  const payload = obj && obj.data ? obj.data : obj;
  const looksValid =
    payload && typeof payload === 'object' &&
    ['tasks', 'schedules', 'events', 'sessions', 'courses', 'profile'].some((k) => k in payload);
  if (!looksValid) throw new Error('This file is not a StudyFlow backup.');
  return sanitizeData(payload);
};
