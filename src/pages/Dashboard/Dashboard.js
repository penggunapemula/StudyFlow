import { useMemo } from 'react';
import { useStudyFlow } from '../../context/StudyFlowContext.jsx';
import { celebrate } from '../../components/Celebrate/celebrate.js';
import { computeProgress } from '../../utils/progressUtils.js';
import {
  DAY_SHORT, addDays, diffDays, startOfWeek, todayISO, toISO, weekdayIndex,
} from '../../utils/dateUtils.js';

export function useDashboard() {
  const { data, setTaskStatus, toast } = useStudyFlow();

  const stats = useMemo(() => {
    const today = todayISO();
    const { tasks, schedules, sessions, profile } = data;

    const completed = tasks.filter((t) => t.status === 'Completed');
    const pending = tasks.filter((t) => t.status !== 'Completed');
    const byDue = (a, b) => a.dueDate.localeCompare(b.dueDate);
    const upcomingDeadlines = pending.filter((t) => t.dueDate >= today && diffDays(t.dueDate, today) <= 7);
    const overdue = pending.filter((t) => t.dueDate < today);

    const totalMinutes = sessions.reduce((s, x) => s + x.minutes, 0);
    const todayMinutes = sessions.filter((s) => s.date === today).reduce((s, x) => s + x.minutes, 0);

    const weekStart = startOfWeek(today);
    const week = DAY_SHORT.map((label, i) => {
      const date = addDays(weekStart, i);
      return {
        label,
        date,
        isToday: date === today,
        minutes: sessions.filter((s) => s.date === date).reduce((s, x) => s + x.minutes, 0),
        tasksDone: completed.filter((t) => t.completedAt && toISO(new Date(t.completedAt)) === date).length,
      };
    });

    return {
      today,
      progress: computeProgress(data, today),
      total: tasks.length,
      completedCount: completed.length,
      pendingCount: pending.length,
      overdueCount: overdue.length,
      upcomingCount: upcomingDeadlines.length,
      completion: tasks.length ? Math.round((completed.length / tasks.length) * 100) : 0,
      totalMinutes,
      todayMinutes,
      targetMinutes: profile.dailyTargetMinutes,
      targetProgress: Math.min(100, Math.round((todayMinutes / profile.dailyTargetMinutes) * 100)),
      week,
      upcomingTasks: [...pending].sort(byDue).slice(0, 5),
      todaySchedule: schedules.filter((s) => s.day === weekdayIndex(today)).sort((a, b) => a.startTime.localeCompare(b.startTime)),
      recentSessions: [...sessions].sort((a, b) => b.completedAt.localeCompare(a.completedAt)).slice(0, 5),
    };
  }, [data]);

  const toggleTask = (task, e) => {
    const next = task.status === 'Completed' ? 'To Do' : 'Completed';
    setTaskStatus(task.id, next);
    toast(next === 'Completed' ? 'Task completed' : 'Task reopened');
    if (next === 'Completed') celebrate(e?.currentTarget);
  };

  return {
    profile: data.profile, stats, toggleTask, remindersOn: data.preferences.notifications.enabled,
  };
}
