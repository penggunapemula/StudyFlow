import { History, Pause, Play, RotateCcw, Trash2 } from 'lucide-react';
import { formatDate, formatClock as clockTime, formatMinutes } from '../../utils/dateUtils.js';
import ConfirmDialog from '../../components/Modal/ConfirmDialog.jsx';
import EmptyState from '../../components/EmptyState/EmptyState.jsx';
import StatCard from '../../components/StatCard/StatCard.jsx';
import { Clock, Flame, Hourglass } from 'lucide-react';
import {
  AMBIENT_OPTIONS, MODES, SESSIONS_BEFORE_LONG_BREAK, formatClock, useFocusPage,
} from './FocusTimer.js';
import './FocusTimer.css';

const RADIUS = 118;
const CIRC = 2 * Math.PI * RADIUS;

export default function FocusTimer() {
  const {
    timer, stats, history, form, errors, changeDuration, saveDurations, resetDurations,
    deleteSession, confirmClear, setConfirmClear, clearHistory,
  } = useFocusPage();
  const { mode, status, remaining, progress, label, setLabel } = timer;
  const cycle = timer.todayFocusCount % SESSIONS_BEFORE_LONG_BREAK;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Focus Timer</h1>
          <p className="page-sub">Work in focused rounds, then rest. Finished focus sessions are saved automatically.</p>
        </div>
      </div>

      <div className="focus-layout">
        <section className="card timer-card" aria-label="Pomodoro timer">
          <div className="segmented" role="group" aria-label="Timer mode">
            {Object.entries(MODES).map(([key, m]) => (
              <button key={key} type="button" aria-pressed={mode === key} onClick={() => timer.switchMode(key)}>{m.label}</button>
            ))}
          </div>

          <div className={`dial mode-${mode} ${status}`}>
            <svg viewBox="0 0 260 260" aria-hidden="true">
              <circle className="dial-track" cx="130" cy="130" r={RADIUS} />
              <circle
                className="dial-progress" cx="130" cy="130" r={RADIUS}
                strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - progress)}
                transform="rotate(-90 130 130)"
              />
            </svg>
            <div className="dial-center">
              <span className="dial-time" role="timer" aria-live="off">{formatClock(remaining)}</span>
              <span className="dial-hint">{status === 'paused' ? 'Paused' : MODES[mode].hint}</span>
            </div>
          </div>

          {mode === 'focus' && (
            <div className="field timer-label">
              <label htmlFor="focus-label" className="sr-only">What are you studying?</label>
              <input
                id="focus-label" className="input" placeholder="What are you studying? (optional)"
                value={label} maxLength={60} onChange={(e) => setLabel(e.target.value)}
              />
            </div>
          )}

          <div className="timer-controls">
            {status === 'idle' && <button type="button" className="btn btn-primary btn-lg" onClick={timer.start}><Play size={18} /> Start</button>}
            {status === 'running' && <button type="button" className="btn btn-primary btn-lg" onClick={timer.pause}><Pause size={18} /> Pause</button>}
            {status === 'paused' && <button type="button" className="btn btn-primary btn-lg" onClick={timer.resume}><Play size={18} /> Resume</button>}
            <button type="button" className="btn btn-secondary btn-lg" onClick={timer.reset} disabled={status === 'idle' && progress === 0}>
              <RotateCcw size={18} /> Reset
            </button>
          </div>

          <div className="cycle" aria-label={`${cycle} of ${SESSIONS_BEFORE_LONG_BREAK} sessions before the long break`}>
            {Array.from({ length: SESSIONS_BEFORE_LONG_BREAK }, (_, i) => (
              <span key={i} className={i < cycle ? 'dot on' : 'dot'} />
            ))}
            <small>{cycle} of {SESSIONS_BEFORE_LONG_BREAK} before a long break</small>
          </div>

          <div className="ambient">
            <span className="ambient-label" id="ambient-label">Ambient sound</span>
            <div className="segmented" role="group" aria-labelledby="ambient-label">
              {AMBIENT_OPTIONS.map(([key, text]) => (
                <button key={key} type="button" aria-pressed={timer.ambient === key} onClick={() => timer.setAmbient(key)}>{text}</button>
              ))}
            </div>
            <small>Plays softly while a focus session is running.</small>
          </div>
        </section>

        <div className="focus-side">
          <div className="focus-stats">
            <StatCard icon={Flame} label="Sessions today" value={stats.todayCount} tone="warning" />
            <StatCard icon={Clock} label="Studied today" value={formatMinutes(stats.todayMinutes)} tone="primary" />
            <StatCard icon={Hourglass} label="Total study time" value={formatMinutes(stats.totalMinutes)} hint={`${stats.totalCount} sessions`} tone="purple" />
          </div>

          <form className="card" onSubmit={saveDurations} noValidate>
            <div className="card-head"><h2 className="card-title">Custom durations</h2></div>
            <div className="duration-grid">
              {[['focus', 'Focus'], ['short', 'Short break'], ['long', 'Long break']].map(([key, text]) => (
                <div className="field" key={key}>
                  <label htmlFor={`dur-${key}`}>{text} (min)</label>
                  <input
                    id={`dur-${key}`} className="input" type="number" min="1" max="180" inputMode="numeric"
                    value={form[key]} aria-invalid={!!errors[key]}
                    onChange={(e) => changeDuration(key, e.target.value)}
                  />
                  {errors[key] && <span className="field-error">{errors[key]}</span>}
                </div>
              ))}
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetDurations}>Use defaults</button>
              <button type="submit" className="btn btn-primary btn-sm">Save durations</button>
            </div>
          </form>
        </div>
      </div>

      <section className="card">
        <div className="card-head">
          <h2 className="card-title">Focus session history</h2>
          {history.length > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmClear(true)}>Clear history</button>
          )}
        </div>
        {history.length === 0 ? (
          <EmptyState icon={History} title="No sessions yet" message="Complete a focus round and it will show up here." />
        ) : (
          <ul>
            {history.map((s) => (
              <li className="list-row" key={s.id}>
                <span className="session-badge">{s.minutes}m</span>
                <div className="session-text">
                  <strong>{s.label || 'Focus session'}</strong>
                  <small>{formatDate(s.date)} · {clockTime(s.completedAt)}</small>
                </div>
                <button type="button" className="icon-btn danger" onClick={() => deleteSession(s.id)} aria-label="Delete session"><Trash2 size={16} /></button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={confirmClear} title="Clear focus history?"
        message="This removes every saved focus session and resets your total study time. This cannot be undone."
        confirmLabel="Clear history" onConfirm={clearHistory} onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}
