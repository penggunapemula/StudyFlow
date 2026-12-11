import { CalendarClock, MapPin, Pencil, Plus, Trash2, User } from 'lucide-react';
import Modal from '../../components/Modal/Modal.jsx';
import ConfirmDialog from '../../components/Modal/ConfirmDialog.jsx';
import EmptyState from '../../components/EmptyState/EmptyState.jsx';
import { SCHEDULE_COLORS } from '../../data/initialData.js';
import { DAY_NAMES, DAY_SHORT, pad, toMinutes } from '../../utils/dateUtils.js';
import { ROW_HEIGHT, useSchedulePage } from './Schedule.js';
import './Schedule.css';

export default function Schedule() {
  const s = useSchedulePage();
  const first = s.hours[0];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Schedule</h1>
          <p className="page-sub">{s.schedules.length} classes per week</p>
        </div>
        <div className="page-actions">
          <div className="segmented" role="group" aria-label="View">
            <button type="button" aria-pressed={s.view === 'week'} onClick={() => s.setView('week')}>Weekly</button>
            <button type="button" aria-pressed={s.view === 'list'} onClick={() => s.setView('list')}>List</button>
          </div>
          <label className="sr-only" htmlFor="day-filter">Filter by day</label>
          <select id="day-filter" className="select day-filter" value={s.dayFilter} onChange={(e) => s.setDayFilter(e.target.value)}>
            <option value="all">All days</option>
            {DAY_NAMES.map((d, i) => <option key={d} value={i}>{d}</option>)}
          </select>
          <button type="button" className="btn btn-primary" onClick={() => s.openCreate(s.dayFilter === 'all' ? 0 : Number(s.dayFilter))}>
            <Plus size={16} /> Add class
          </button>
        </div>
      </div>

      {s.schedules.length === 0 ? (
        <EmptyState
          icon={CalendarClock} title="Your timetable is empty" message="Add your first class to build a weekly timetable."
          action={<button type="button" className="btn btn-primary" onClick={() => s.openCreate(0)}><Plus size={16} /> Add class</button>}
        />
      ) : s.view === 'week' ? (
        <div className="card tt-card">
          <div className="tt-scroll">
            <div className="tt" style={{ '--cols': s.visibleDays.length, '--row': `${ROW_HEIGHT}px` }}>
              <div className="tt-head">
                <div className="tt-corner" />
                {s.visibleDays.map((d) => (
                  <div key={d} className={`tt-day ${d === s.todayIdx ? 'is-today' : ''}`}>
                    <span>{DAY_SHORT[d]}</span>
                  </div>
                ))}
              </div>
              <div className="tt-body">
                <div className="tt-times">
                  {s.hours.map((h) => <div key={h} className="tt-time" style={{ height: ROW_HEIGHT }}>{pad(h)}:00</div>)}
                </div>
                {s.visibleDays.map((d) => (
                  <div key={d} className={`tt-col ${d === s.todayIdx ? 'is-today' : ''}`} style={{ height: s.hours.length * ROW_HEIGHT }}>
                    {s.byDay[d].map((c) => {
                      const top = ((toMinutes(c.startTime) - first * 60) / 60) * ROW_HEIGHT;
                      const height = ((toMinutes(c.endTime) - toMinutes(c.startTime)) / 60) * ROW_HEIGHT - 3;
                      return (
                        <button
                          key={c.id} type="button" className="tt-block" style={{ top, height, '--c': c.color }}
                          onClick={() => s.openEdit(c)} aria-label={`Edit ${c.subject}, ${DAY_NAMES[d]} ${c.startTime} to ${c.endTime}`}
                        >
                          <strong>{c.subject}</strong>
                          <span>{c.startTime} – {c.endTime}</span>
                          {height > 58 && c.room && <span>{c.room}</span>}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="list-view">
          {s.visibleDays.map((d) => (
            <section key={d} className="card">
              <div className="card-head">
                <h2 className="card-title">{DAY_NAMES[d]} {d === s.todayIdx && <span className="badge primary">Today</span>}</h2>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => s.openCreate(d)}><Plus size={14} /> Add</button>
              </div>
              {s.byDay[d].length === 0 ? (
                <p className="muted">No classes.</p>
              ) : (
                <ul>
                  {s.byDay[d].map((c) => (
                    <li key={c.id} className="list-row">
                      <span className="color-bar" style={{ background: c.color }} />
                      <div className="row-text">
                        <strong>{c.subject}</strong>
                        <small>
                          {c.lecturer && <span className="meta"><User size={12} /> {c.lecturer}</span>}
                          {c.room && <span className="meta"><MapPin size={12} /> {c.room}</span>}
                        </small>
                      </div>
                      <span className="row-time">{c.startTime} – {c.endTime}</span>
                      <button type="button" className="icon-btn" onClick={() => s.openEdit(c)} aria-label={`Edit ${c.subject}`}><Pencil size={16} /></button>
                      <button type="button" className="icon-btn danger" onClick={() => s.setToDelete(c)} aria-label={`Delete ${c.subject}`}><Trash2 size={16} /></button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}

      <Modal
        open={s.modalOpen} onClose={s.closeModal} title={s.editingId ? 'Edit class' : 'Add class'}
        footer={(
          <>
            {s.editingId && (
              <button
                type="button" className="btn btn-danger-soft push-left"
                onClick={() => { s.setToDelete(s.schedules.find((x) => x.id === s.editingId)); s.closeModal(); }}
              >
                <Trash2 size={15} /> Delete
              </button>
            )}
            <button type="button" className="btn btn-secondary" onClick={s.closeModal}>Cancel</button>
            <button type="submit" form="schedule-form" className="btn btn-primary">{s.editingId ? 'Save changes' : 'Add class'}</button>
          </>
        )}
      >
        <form id="schedule-form" className="form-grid" onSubmit={s.submit} noValidate>
          <div className="field full">
            <label htmlFor="s-subject">Subject</label>
            <input id="s-subject" className="input" value={s.form.subject} aria-invalid={!!s.errors.subject} onChange={(e) => s.changeField('subject', e.target.value)} />
            {s.errors.subject && <span className="field-error">{s.errors.subject}</span>}
          </div>
          <div className="field">
            <label htmlFor="s-lecturer">Lecturer</label>
            <input id="s-lecturer" className="input" value={s.form.lecturer} onChange={(e) => s.changeField('lecturer', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="s-room">Room</label>
            <input id="s-room" className="input" value={s.form.room} onChange={(e) => s.changeField('room', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="s-day">Day</label>
            <select id="s-day" className="select" value={s.form.day} onChange={(e) => s.changeField('day', Number(e.target.value))}>
              {DAY_NAMES.map((d, i) => <option key={d} value={i}>{d}</option>)}
            </select>
          </div>
          <div className="field">
            <span className="field-label" id="s-color-label">Category color</span>
            <div className="swatches" role="radiogroup" aria-labelledby="s-color-label">
              {SCHEDULE_COLORS.map((c) => (
                <button
                  key={c.value} type="button" role="radio" aria-checked={s.form.color === c.value} aria-label={c.name}
                  className={`swatch ${s.form.color === c.value ? 'on' : ''}`} style={{ background: c.value }}
                  onClick={() => s.changeField('color', c.value)}
                />
              ))}
            </div>
          </div>
          <div className="field">
            <label htmlFor="s-start">Start time</label>
            <input id="s-start" className="input" type="time" value={s.form.startTime} aria-invalid={!!s.errors.startTime} onChange={(e) => s.changeField('startTime', e.target.value)} />
            {s.errors.startTime && <span className="field-error">{s.errors.startTime}</span>}
          </div>
          <div className="field">
            <label htmlFor="s-end">End time</label>
            <input id="s-end" className="input" type="time" value={s.form.endTime} aria-invalid={!!s.errors.endTime} onChange={(e) => s.changeField('endTime', e.target.value)} />
            {s.errors.endTime && <span className="field-error">{s.errors.endTime}</span>}
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!s.toDelete} title="Remove this class?"
        message={s.toDelete ? `"${s.toDelete.subject}" on ${DAY_NAMES[s.toDelete.day]} will be removed from your schedule.` : ''}
        confirmLabel="Remove class" onConfirm={s.confirmDelete} onCancel={() => s.setToDelete(null)}
      />
    </div>
  );
}
