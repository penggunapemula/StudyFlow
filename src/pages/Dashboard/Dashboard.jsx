import { Link } from 'react-router-dom';
import {
  Bar, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  Bell, CalendarClock, CheckCircle2, Clock, Hourglass, ListTodo, Timer, TriangleAlert, ListChecks,
} from 'lucide-react';
import StatCard from '../../components/StatCard/StatCard.jsx';
import Momentum from '../../components/Momentum/Momentum.jsx';
import TaskCard from '../../components/TaskCard/TaskCard.jsx';
import EmptyState from '../../components/EmptyState/EmptyState.jsx';
import { formatClock, formatDate, formatLongDate, formatMinutes, getGreeting } from '../../utils/dateUtils.js';
import { useDashboard } from './Dashboard.js';
import './Dashboard.css';

export default function Dashboard() {
  const { profile, stats, toggleTask, remindersOn } = useDashboard();
  const firstName = profile.name.split(' ')[0];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">{getGreeting()}, {firstName}</h1>
          <p className="page-sub">
            {formatLongDate()} · {stats.upcomingCount} deadline{stats.upcomingCount === 1 ? '' : 's'} this week
            {stats.progress.streak > 1 ? ` · ${stats.progress.streak}-day streak` : ''}
          </p>
        </div>
        <Link to="/focus" className="btn btn-primary"><Timer size={16} /> Start focus session</Link>
      </div>

      {!remindersOn && (
        <Link to="/settings" className="reminder-banner">
          <span className="rb-icon"><Bell size={18} /></span>
          <span className="rb-text"><strong>Never miss a class</strong><small>Turn on reminders to get a laptop notification 30 and 10 minutes before.</small></span>
          <span className="btn btn-primary btn-sm">Set up</span>
        </Link>
      )}

      <div className="stat-grid">
        <StatCard icon={ListTodo} label="Total tasks" value={stats.total} tone="primary" />
        <StatCard icon={CheckCircle2} label="Completed" value={stats.completedCount} tone="success" />
        <StatCard icon={Hourglass} label="Pending" value={stats.pendingCount} hint={stats.overdueCount ? `${stats.overdueCount} overdue` : 'None overdue'} tone="warning" />
        <StatCard icon={TriangleAlert} label="Due this week" value={stats.upcomingCount} hint="Next 7 days" tone="danger" />
        <StatCard icon={Clock} label="Total study time" value={formatMinutes(stats.totalMinutes)} hint={`${formatMinutes(stats.todayMinutes)} today`} tone="purple" />
      </div>

      <Momentum progress={stats.progress} />

      <div className="dash-grid">
        <section className="card progress-card" aria-label="Progress">
          <div className="card-head"><h2 className="card-title">Task completion</h2></div>
          <div className="big-number">{stats.completion}<span>%</span></div>
          <div className="progress success" role="progressbar" aria-valuenow={stats.completion} aria-valuemin={0} aria-valuemax={100} aria-label="Task completion">
            <span style={{ width: `${stats.completion}%` }} />
          </div>
          <p className="muted small">{stats.completedCount} of {stats.total} tasks done</p>

          <div className="divider" />
          <div className="card-head tight"><h3 className="card-title">Daily study target</h3></div>
          <div className="progress" role="progressbar" aria-valuenow={stats.targetProgress} aria-valuemin={0} aria-valuemax={100} aria-label="Daily study target">
            <span style={{ width: `${stats.targetProgress}%` }} />
          </div>
          <p className="muted small">{formatMinutes(stats.todayMinutes)} of {formatMinutes(stats.targetMinutes)} today</p>
        </section>

        <section className="card chart-card" aria-label="Weekly productivity">
          <div className="card-head">
            <h2 className="card-title">Weekly productivity</h2>
            <div className="legend">
              <span><i className="lg bar" /> Study minutes</span>
              <span><i className="lg line" /> Tasks done</span>
            </div>
          </div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={stats.week} margin={{ top: 8, right: 0, left: -18, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                <YAxis yAxisId="m" tickLine={false} axisLine={false} tick={{ fill: 'var(--text-faint)', fontSize: 11 }} allowDecimals={false} domain={[0, (max) => Math.max(max, stats.targetMinutes)]} />
                <YAxis yAxisId="t" orientation="right" hide allowDecimals={false} domain={[0, (max) => Math.max(4, max)]} />
                <Tooltip
                  cursor={{ fill: 'var(--surface-2)' }}
                  contentStyle={{ background: 'var(--surface-solid)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text)' }}
                  formatter={(v, name) => (name === 'Study minutes' ? [`${v} min`, name] : [v, name])}
                />
                <ReferenceLine yAxisId="m" y={stats.targetMinutes} stroke="var(--warning)" strokeDasharray="4 4" />
                <Bar yAxisId="m" dataKey="minutes" name="Study minutes" fill="var(--primary)" radius={[6, 6, 0, 0]} maxBarSize={36} />
                <Line yAxisId="t" dataKey="tasksDone" name="Tasks done" stroke="var(--secondary)" strokeWidth={2.5} dot={{ r: 3, fill: 'var(--secondary)' }} type="monotone" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <p className="muted small">Dashed line marks your daily target of {formatMinutes(stats.targetMinutes)}.</p>
        </section>

        <section className="card">
          <div className="card-head">
            <h2 className="card-title">Upcoming tasks</h2>
            <Link to="/tasks" className="card-link">View all</Link>
          </div>
          {stats.upcomingTasks.length === 0 ? (
            <EmptyState icon={ListChecks} title="You're all caught up" message="No pending tasks. Add one to plan your next deadline." />
          ) : (
            <div className="stack">
              {stats.upcomingTasks.map((t) => <TaskCard key={t.id} task={t} compact onToggle={toggleTask} />)}
            </div>
          )}
        </section>

        <div className="dash-col">
          <section className="card">
            <div className="card-head">
              <h2 className="card-title">Today's schedule</h2>
              <Link to="/schedule" className="card-link">Timetable</Link>
            </div>
            {stats.todaySchedule.length === 0 ? (
              <EmptyState icon={CalendarClock} title="No classes today" message="Enjoy the free time or add a class in Schedule." />
            ) : (
              <ul>
                {stats.todaySchedule.map((s) => (
                  <li className="list-row" key={s.id}>
                    <span className="color-bar" style={{ background: s.color }} />
                    <div className="row-text">
                      <strong>{s.subject}</strong>
                      <small>{s.room}{s.lecturer ? ` · ${s.lecturer}` : ''}</small>
                    </div>
                    <span className="row-time">{s.startTime} – {s.endTime}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card">
            <div className="card-head">
              <h2 className="card-title">Recent focus sessions</h2>
              <Link to="/focus" className="card-link">Open timer</Link>
            </div>
            {stats.recentSessions.length === 0 ? (
              <EmptyState icon={Timer} title="No sessions yet" message="Finish a focus round and it will appear here." />
            ) : (
              <ul>
                {stats.recentSessions.map((s) => (
                  <li className="list-row" key={s.id}>
                    <span className="session-pill">{s.minutes}m</span>
                    <div className="row-text">
                      <strong>{s.label || 'Focus session'}</strong>
                      <small>{formatDate(s.date)} · {formatClock(s.completedAt)}</small>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
