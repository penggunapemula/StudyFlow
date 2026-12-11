import { Calendar, Check, Pencil, Trash2 } from 'lucide-react';
import { describeDue, formatDate, getTaskState } from '../../utils/dateUtils.js';
import { STATUSES } from '../../data/initialData.js';
import './TaskCard.css';

const STATE_BADGE = {
  overdue: { label: 'Overdue', cls: 'danger' },
  today: { label: 'Due today', cls: 'warning' },
  upcoming: { label: 'Upcoming', cls: 'primary' },
  completed: { label: 'Completed', cls: 'success' },
};
const PRIORITY_BADGE = { High: 'danger', Medium: 'warning', Low: '' };

export default function TaskCard({ task, onToggle, onEdit, onDelete, onStatusChange, compact = false }) {
  const state = getTaskState(task);
  const done = state === 'completed';
  const badge = STATE_BADGE[state];

  return (
    <article className={`task-card state-${state} ${compact ? 'compact' : ''}`}>
      <button
        type="button"
        className="task-check"
        role="checkbox"
        aria-checked={done}
        aria-label={done ? `Mark "${task.title}" as not completed` : `Mark "${task.title}" as completed`}
        onClick={(e) => onToggle(task, e)}
      >
        {done && <Check size={14} strokeWidth={3} />}
      </button>

      <div className="task-body">
        <h3 className={`task-title ${done ? 'is-done' : ''}`}>{task.title}</h3>
        {!compact && task.description && <p className="task-desc">{task.description}</p>}
        <div className="task-meta">
          <span className={`badge ${badge.cls}`}>{badge.label}</span>
          <span className={`badge ${PRIORITY_BADGE[task.priority]}`}>{task.priority}</span>
          {task.subject && <span className="task-subject">{task.subject}</span>}
          <span className="task-due"><Calendar size={13} /> {formatDate(task.dueDate)}{task.dueTime ? `, ${task.dueTime}` : ''} · {describeDue(task)}</span>
        </div>
      </div>

      {(onStatusChange || onEdit || onDelete) && (
        <div className="task-actions">
          {onStatusChange && (
            <select
              className="select task-status"
              value={task.status}
              onChange={(e) => onStatusChange(task, e.target.value, e)}
              aria-label={`Status for ${task.title}`}
            >
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          )}
          {onEdit && <button type="button" className="icon-btn" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`}><Pencil size={16} /></button>}
          {onDelete && <button type="button" className="icon-btn danger" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`}><Trash2 size={16} /></button>}
        </div>
      )}
    </article>
  );
}
