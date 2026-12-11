import { Link } from 'react-router-dom';
import { CalendarDays, ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react';
import Modal from '../../components/Modal/Modal.jsx';
import ConfirmDialog from '../../components/Modal/ConfirmDialog.jsx';
import {
  DAY_SHORT, MONTH_NAMES, formatDate, getTaskState,
} from '../../utils/dateUtils.js';
import { EVENT_TYPES, useCalendarPage } from './Calendar.js';
import './Calendar.css';

const EVENT_BADGE = { Academic: 'purple', Exam: 'danger', Holiday: 'success', Personal: 'primary' };

export default function Calendar() {
  const c = useCalendarPage();
  const sel = c.selectedItems;
  const nothing = !sel.tasks.length && !sel.classes.length && !sel.events.length;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Calendar</h1>
          <p className="page-sub">Deadlines, classes and events in one view.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={c.openCreate}><Plus size={16} /> Add event</button>
      </div>

      <div className="cal-layout">
        <section className="card cal-card" aria-label="Monthly calendar">
          <div className="cal-head">
            <h2 className="cal-month">{MONTH_NAMES[c.cursor.month]} {c.cursor.year}</h2>
            <div className="cal-nav">
              <button type="button" className="btn btn-secondary btn-sm" onClick={c.goToday}>Today</button>
              <button type="button" className="icon-btn" onClick={() => c.shiftMonth(-1)} aria-label="Previous month"><ChevronLeft size={18} /></button>
              <button type="button" className="icon-btn" onClick={() => c.shiftMonth(1)} aria-label="Next month"><ChevronRight size={18} /></button>
            </div>
          </div>

          <div className="cal-legend">
            <span><i className="dot d-task" /> Deadline</span>
            <span><i className="dot d-class" /> Class</span>
            <span><i className="dot d-event" /> Event</span>
          </div>

          <div className="cal-grid cal-weekdays">
            {DAY_SHORT.map((d) => <div key={d}>{d}</div>)}
          </div>
          <div className="cal-grid">
            {c.cells.map((iso) => {
              const { tasks, classes, events } = c.cellData[iso];
              const inMonth = Number(iso.slice(5, 7)) - 1 === c.cursor.month;
              const label = `${formatDate(iso, { weekday: 'long', day: 'numeric', month: 'long' })}: ${tasks.length} deadlines, ${classes.length} classes, ${events.length} events`;
              return (
                <button
                  key={iso} type="button" aria-label={label} aria-pressed={c.selected === iso}
                  className={`cal-cell ${inMonth ? '' : 'out'} ${iso === c.today ? 'today' : ''} ${c.selected === iso ? 'selected' : ''}`}
                  onClick={() => c.selectDate(iso)}
                >
                  <span className="cal-num">{Number(iso.slice(8))}</span>
                  <span className="cal-chips">
                    {tasks.slice(0, 2).map((t) => <span key={t.id} className={`chip chip-task ${getTaskState(t)}`}>{t.title}</span>)}
                    {events.slice(0, 2).map((e) => <span key={e.id} className="chip chip-event">{e.title}</span>)}
                    {classes.length > 0 && <span className="chip chip-class">{classes.length} class{classes.length > 1 ? 'es' : ''}</span>}
                  </span>
                  <span className="cal-dots" aria-hidden="true">
                    {tasks.length > 0 && <i className="dot d-task" />}
                    {classes.length > 0 && <i className="dot d-class" />}
                    {events.length > 0 && <i className="dot d-event" />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <aside className="card day-panel" aria-label="Selected date details">
          <div className="card-head">
            <div>
              <h2 className="card-title">{formatDate(c.selected, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
              <p className="muted small-text">{c.selected === c.today ? 'Today' : formatDate(c.selected, { year: 'numeric' })}</p>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={c.openCreate}><Plus size={14} /> Event</button>
          </div>

          {nothing && (
            <div className="day-empty">
              <CalendarDays size={22} />
              <p>Nothing planned. Add an event to remember something for this day.</p>
            </div>
          )}

          {sel.events.length > 0 && (
            <div className="day-section">
              <h3>Events</h3>
              {sel.events.map((ev) => (
                <div className="day-item" key={ev.id}>
                  <div className="day-item-main">
                    <strong>{ev.title}</strong>
                    <div className="day-item-meta">
                      <span className={`badge ${EVENT_BADGE[ev.type]}`}>{ev.type}</span>
                      {ev.time && <span>{ev.time}</span>}
                    </div>
                    {ev.notes && <p className="muted small-text">{ev.notes}</p>}
                  </div>
                  <button type="button" className="icon-btn" onClick={() => c.openEdit(ev)} aria-label={`Edit ${ev.title}`}><Pencil size={15} /></button>
                  <button type="button" className="icon-btn danger" onClick={() => c.setToDelete(ev)} aria-label={`Delete ${ev.title}`}><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
          )}

          {sel.tasks.length > 0 && (
            <div className="day-section">
              <h3>Deadlines</h3>
              {sel.tasks.map((t) => {
                const state = getTaskState(t);
                return (
                  <div className="day-item" key={t.id}>
                    <div className="day-item-main">
                      <strong className={state === 'completed' ? 'done' : ''}>{t.title}</strong>
                      <div className="day-item-meta">
                        <span className={`badge ${{ overdue: 'danger', today: 'warning', upcoming: 'primary', completed: 'success' }[state]}`}>
                          {{ overdue: 'Overdue', today: 'Due today', upcoming: 'Upcoming', completed: 'Completed' }[state]}
                        </span>
                        {t.subject && <span>{t.subject}</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
              <Link to="/tasks" className="card-link">Manage tasks</Link>
            </div>
          )}

          {sel.classes.length > 0 && (
            <div className="day-section">
              <h3>Classes</h3>
              {sel.classes.map((s) => (
                <div className="day-item" key={s.id}>
                  <span className="color-bar" style={{ background: s.color }} />
                  <div className="day-item-main">
                    <strong>{s.subject}</strong>
                    <div className="day-item-meta"><span>{s.startTime} – {s.endTime}</span>{s.room && <span>{s.room}</span>}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>

      <Modal
        open={c.modalOpen} onClose={c.closeModal} title={c.editingId ? 'Edit event' : 'Add event'}
        footer={(
          <>
            <button type="button" className="btn btn-secondary" onClick={c.closeModal}>Cancel</button>
            <button type="submit" form="event-form" className="btn btn-primary">{c.editingId ? 'Save changes' : 'Add event'}</button>
          </>
        )}
      >
        <form id="event-form" className="form-grid" onSubmit={c.submit} noValidate>
          <div className="field full">
            <label htmlFor="e-title">Title</label>
            <input id="e-title" className="input" value={c.form.title} aria-invalid={!!c.errors.title} onChange={(e) => c.changeField('title', e.target.value)} />
            {c.errors.title && <span className="field-error">{c.errors.title}</span>}
          </div>
          <div className="field">
            <label htmlFor="e-date">Date</label>
            <input id="e-date" className="input" type="date" value={c.form.date} aria-invalid={!!c.errors.date} onChange={(e) => c.changeField('date', e.target.value)} />
            {c.errors.date && <span className="field-error">{c.errors.date}</span>}
          </div>
          <div className="field">
            <label htmlFor="e-time">Time (optional)</label>
            <input id="e-time" className="input" type="time" value={c.form.time} onChange={(e) => c.changeField('time', e.target.value)} />
          </div>
          <div className="field full">
            <label htmlFor="e-type">Type</label>
            <select id="e-type" className="select" value={c.form.type} onChange={(e) => c.changeField('type', e.target.value)}>
              {EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="field full">
            <label htmlFor="e-notes">Notes</label>
            <textarea id="e-notes" className="textarea" value={c.form.notes} onChange={(e) => c.changeField('notes', e.target.value)} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!c.toDelete} title="Delete this event?"
        message={c.toDelete ? `"${c.toDelete.title}" will be permanently removed.` : ''}
        confirmLabel="Delete event" onConfirm={c.confirmDelete} onCancel={() => c.setToDelete(null)}
      />
    </div>
  );
}
