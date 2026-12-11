import { useEffect, useRef } from 'react';
import { useStudyFlow } from '../context/StudyFlowContext.jsx';
import {
  collectOccurrences, dueReminders, reminderText, showNotification,
} from '../utils/notificationUtils.js';

/**
 * Checks every 15 seconds for classes, events and deadlines that start in 30 or 10 minutes
 * and notifies once per reminder. Works while StudyFlow is open in a browser tab
 * (there is no server to wake a closed page).
 */
export default function useReminders(userId) {
  const { data, toast } = useStudyFlow();
  const enabled = data.preferences.notifications.enabled;
  const dataRef = useRef(data);
  dataRef.current = data;

  useEffect(() => {
    if (!enabled || !userId) return undefined;
    const storeKey = `studyflow:notified:${userId}`;
    const load = () => {
      try { return JSON.parse(localStorage.getItem(storeKey)) || {}; } catch { return {}; }
    };

    const check = () => {
      const now = new Date();
      const d = dataRef.current;
      const notified = load();
      const due = dueReminders(collectOccurrences(d, now), d.preferences.notifications, notified, now);
      if (!due.length) return;

      due.forEach((r) => {
        notified[r.id] = Date.now();
        const { title, body } = reminderText(r);
        const shown = showNotification(title, body, r.id);
        if (!shown || !document.hidden) toast(`${title}. ${body}`, 'info');
      });
      const cutoff = Date.now() - 3 * 86400000;
      Object.keys(notified).forEach((k) => { if (notified[k] < cutoff) delete notified[k]; });
      try { localStorage.setItem(storeKey, JSON.stringify(notified)); } catch { /* ignore */ }
    };

    check();
    const id = setInterval(check, 15000);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', check);
    };
  }, [enabled, userId, toast]);
}
