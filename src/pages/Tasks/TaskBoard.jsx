import { useState } from 'react';
import TaskCard from '../../components/TaskCard/TaskCard.jsx';
import { STATUSES } from '../../data/initialData.js';

const TONE = { 'To Do': '', 'In Progress': 'primary', Completed: 'success' };

/** Kanban view. Cards can be dragged between columns; each card also has a status select for keyboard users. */
export default function TaskBoard({ tasks, onToggle, onEdit, onDelete, onStatusChange, onMove }) {
  const [dragId, setDragId] = useState(null);
  const [over, setOver] = useState(null);

  return (
    <div className="board">
      {STATUSES.map((status) => {
        const column = tasks.filter((t) => t.status === status);
        return (
          <section
            key={status} className={`board-col ${over === status ? 'over' : ''}`} aria-label={`${status}, ${column.length} tasks`}
            onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setOver(status); }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(null); }}
            onDrop={(e) => {
              e.preventDefault();
              const id = e.dataTransfer.getData('text/plain') || dragId;
              setOver(null);
              setDragId(null);
              if (id) onMove(id, status, e.currentTarget);
            }}
          >
            <header className="board-head">
              <h3>{status}</h3>
              <span className={`badge ${TONE[status]}`}>{column.length}</span>
            </header>
            <div className="board-cards">
              {column.length === 0 && <p className="board-empty">Drop a task here</p>}
              {column.map((task) => (
                <div
                  key={task.id} className={`board-item ${dragId === task.id ? 'dragging' : ''}`} draggable
                  onDragStart={(e) => { e.dataTransfer.setData('text/plain', task.id); e.dataTransfer.effectAllowed = 'move'; setDragId(task.id); }}
                  onDragEnd={() => { setDragId(null); setOver(null); }}
                >
                  <TaskCard task={task} compact onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} onStatusChange={onStatusChange} />
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
