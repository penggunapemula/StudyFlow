import { Columns3, List, ListChecks, Plus, Search } from 'lucide-react';
import TaskCard from '../../components/TaskCard/TaskCard.jsx';
import Modal from '../../components/Modal/Modal.jsx';
import ConfirmDialog from '../../components/Modal/ConfirmDialog.jsx';
import EmptyState from '../../components/EmptyState/EmptyState.jsx';
import { PRIORITIES, STATUSES } from '../../data/initialData.js';
import TaskBoard from './TaskBoard.jsx';
import { TIMING_FILTERS, useTasksPage } from './Tasks.js';
import './Tasks.css';

export default function Tasks() {
  const t = useTasksPage();

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Tasks</h1>
          <p className="page-sub">{t.counts.all} tasks · {t.counts.overdue} overdue · {t.counts.today} due today</p>
        </div>
        <div className="page-actions">
          <div className="segmented" role="group" aria-label="View">
            <button type="button" aria-pressed={t.view === 'list'} onClick={() => t.setView('list')}><List size={15} /> List</button>
            <button type="button" aria-pressed={t.view === 'board'} onClick={() => t.setView('board')}><Columns3 size={15} /> Board</button>
          </div>
          <button type="button" className="btn btn-primary" onClick={t.openCreate}><Plus size={16} /> New task</button>
        </div>
      </div>

      <div className="card filters-card">
        <div className="toolbar">
          <div className="search-box">
            <Search size={16} />
            <label htmlFor="task-search" className="sr-only">Search tasks</label>
            <input id="task-search" className="input" type="search" placeholder="Search by title, subject or notes" value={t.search} onChange={(e) => t.setSearch(e.target.value)} />
          </div>
          <label className="sr-only" htmlFor="f-status">Filter by status</label>
          <select id="f-status" className="select" value={t.status} onChange={(e) => t.setStatus(e.target.value)}>
            <option value="all">All statuses</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <label className="sr-only" htmlFor="f-priority">Filter by priority</label>
          <select id="f-priority" className="select" value={t.priority} onChange={(e) => t.setPriority(e.target.value)}>
            <option value="all">All priorities</option>
            {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
          </select>
          <label className="sr-only" htmlFor="f-sort">Sort by deadline</label>
          <select id="f-sort" className="select" value={t.sort} onChange={(e) => t.setSort(e.target.value)}>
            <option value="asc">Deadline: earliest first</option>
            <option value="desc">Deadline: latest first</option>
          </select>
        </div>
        <div className="segmented" role="group" aria-label="Filter by deadline state">
          {TIMING_FILTERS.map((f) => (
            <button key={f.key} type="button" aria-pressed={t.timing === f.key} onClick={() => t.setTiming(f.key)}>
              {f.label} <span className="count">{t.counts[f.key]}</span>
            </button>
          ))}
        </div>
      </div>

      {t.visible.length === 0 ? (
        t.tasks.length === 0 ? (
          <EmptyState
            icon={ListChecks} title="No tasks yet" message="Add your first assignment to start tracking deadlines."
            action={<button type="button" className="btn btn-primary" onClick={t.openCreate}><Plus size={16} /> New task</button>}
          />
        ) : (
          <EmptyState
            icon={Search} title="No tasks match these filters" message="Try a different search or clear the filters."
            action={t.hasFilters && <button type="button" className="btn btn-secondary" onClick={t.clearFilters}>Clear filters</button>}
          />
        )
      ) : (
        t.view === 'board' ? (
          <TaskBoard
            tasks={t.visible} onToggle={t.toggleTask} onEdit={t.openEdit} onDelete={t.setToDelete}
            onStatusChange={t.changeStatus} onMove={t.moveTask}
          />
        ) : (
          <div className="task-list">
            {t.visible.map((task) => (
              <TaskCard
                key={task.id} task={task} onToggle={t.toggleTask} onEdit={t.openEdit}
                onDelete={t.setToDelete} onStatusChange={t.changeStatus}
              />
            ))}
          </div>
        )
      )}

      <Modal
        open={t.modalOpen} onClose={t.closeModal} title={t.editingId ? 'Edit task' : 'New task'}
        footer={(
          <>
            <button type="button" className="btn btn-secondary" onClick={t.closeModal}>Cancel</button>
            <button type="submit" form="task-form" className="btn btn-primary">{t.editingId ? 'Save changes' : 'Create task'}</button>
          </>
        )}
      >
        <form id="task-form" className="form-grid" onSubmit={t.submit} noValidate>
          <div className="field full">
            <label htmlFor="t-title">Title</label>
            <input id="t-title" className="input" value={t.form.title} maxLength={120} aria-invalid={!!t.errors.title} onChange={(e) => t.changeField('title', e.target.value)} />
            {t.errors.title && <span className="field-error">{t.errors.title}</span>}
          </div>
          <div className="field full">
            <label htmlFor="t-desc">Description</label>
            <textarea id="t-desc" className="textarea" value={t.form.description} onChange={(e) => t.changeField('description', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="t-subject">Subject</label>
            <input id="t-subject" className="input" value={t.form.subject} placeholder="e.g. Calculus II" onChange={(e) => t.changeField('subject', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="t-due">Due date</label>
            <input id="t-due" className="input" type="date" value={t.form.dueDate} aria-invalid={!!t.errors.dueDate} onChange={(e) => t.changeField('dueDate', e.target.value)} />
            {t.errors.dueDate && <span className="field-error">{t.errors.dueDate}</span>}
          </div>
          <div className="field">
            <label htmlFor="t-time">Due time (optional)</label>
            <input id="t-time" className="input" type="time" value={t.form.dueTime} onChange={(e) => t.changeField('dueTime', e.target.value)} />
            <span className="field-hint">Add a time to get reminders 30 and 10 minutes before.</span>
          </div>
          <div className="field">
            <label htmlFor="t-priority">Priority</label>
            <select id="t-priority" className="select" value={t.form.priority} onChange={(e) => t.changeField('priority', e.target.value)}>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="t-status">Status</label>
            <select id="t-status" className="select" value={t.form.status} onChange={(e) => t.changeField('status', e.target.value)}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!t.toDelete} title="Delete this task?"
        message={t.toDelete ? `"${t.toDelete.title}" will be permanently removed.` : ''}
        confirmLabel="Delete task" onConfirm={t.confirmDelete} onCancel={() => t.setToDelete(null)}
      />
    </div>
  );
}
