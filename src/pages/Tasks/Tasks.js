import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useStudyFlow } from '../../context/StudyFlowContext.jsx';
import { celebrate } from '../../components/Celebrate/celebrate.js';
import { getTaskState, todayISO, isISODate } from '../../utils/dateUtils.js';

export const TIMING_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'today', label: 'Due today' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
];

const emptyForm = () => ({
  title: '', description: '', subject: '', dueDate: todayISO(), dueTime: '', priority: 'Medium', status: 'To Do',
});

export const validateTask = (form) => {
  const errors = {};
  if (!form.title.trim()) errors.title = 'Give the task a title.';
  else if (form.title.trim().length > 120) errors.title = 'Keep the title under 120 characters.';
  if (!isISODate(form.dueDate)) errors.dueDate = 'Choose a due date.';
  return errors;
};

export function useTasksPage() {
  const { data, addItem, updateItem, removeItem, setTaskStatus, toast } = useStudyFlow();
  const location = useLocation();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [timing, setTiming] = useState('all');
  const [sort, setSort] = useState('asc');
  const [view, setViewState] = useState(() => {
    try { return localStorage.getItem('studyflow:tasksView') === 'board' ? 'board' : 'list'; } catch { return 'list'; }
  });
  const setView = (next) => {
    setViewState(next);
    try { localStorage.setItem('studyflow:tasksView', next); } catch { /* ignore */ }
  };

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [toDelete, setToDelete] = useState(null);

  const openCreate = useCallback(() => {
    setEditingId(null);
    setForm(emptyForm());
    setErrors({});
    setModalOpen(true);
  }, []);

  // The topbar "New task" button navigates here with a state flag.
  // It also receives "search" from the command palette.
  useEffect(() => {
    const incoming = location.state;
    if (!incoming?.create && !incoming?.search) return;
    if (incoming.create) openCreate();
    if (incoming.search) {
      setSearch(incoming.search);
      setStatus('all'); setPriority('all'); setTiming('all');
    }
    navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate, openCreate]);

  const openEdit = (task) => {
    setEditingId(task.id);
    setForm({
      title: task.title, description: task.description, subject: task.subject,
      dueDate: task.dueDate, dueTime: task.dueTime || '', priority: task.priority, status: task.status,
    });
    setErrors({});
    setModalOpen(true);
  };
  const closeModal = useCallback(() => setModalOpen(false), []);

  const changeField = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const submit = (e) => {
    e.preventDefault();
    const errs = validateTask(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const clean = {
      ...form, title: form.title.trim(), description: form.description.trim(), subject: form.subject.trim(),
    };
    if (editingId) {
      const existing = data.tasks.find((t) => t.id === editingId);
      updateItem('tasks', editingId, {
        ...clean,
        completedAt: clean.status === 'Completed' ? existing?.completedAt || new Date().toISOString() : null,
      });
      toast('Task updated');
    } else {
      addItem('tasks', {
        ...clean,
        completedAt: clean.status === 'Completed' ? new Date().toISOString() : null,
        createdAt: new Date().toISOString(),
      });
      toast('Task created');
    }
    setModalOpen(false);
  };

  const toggleTask = (task, e) => {
    const next = task.status === 'Completed' ? 'To Do' : 'Completed';
    setTaskStatus(task.id, next);
    toast(next === 'Completed' ? 'Task completed' : 'Task reopened');
    if (next === 'Completed') celebrate(e?.currentTarget);
  };
  const changeStatus = (task, next, e) => {
    setTaskStatus(task.id, next);
    toast(`Status changed to ${next}`);
    if (next === 'Completed' && task.status !== 'Completed') celebrate(e?.target);
  };
  const moveTask = (id, next, el) => {
    const task = data.tasks.find((x) => x.id === id);
    if (!task || task.status === next) return;
    setTaskStatus(id, next);
    toast(`Moved to ${next}`);
    if (next === 'Completed') celebrate(el);
  };
  const confirmDelete = () => {
    removeItem('tasks', toDelete.id);
    toast('Task deleted');
    setToDelete(null);
  };

  const counts = useMemo(() => {
    const c = { all: data.tasks.length, overdue: 0, today: 0, upcoming: 0, completed: 0 };
    data.tasks.forEach((t) => { c[getTaskState(t)] += 1; });
    return c;
  }, [data.tasks]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.tasks
      .filter((t) => (status === 'all' || t.status === status))
      .filter((t) => (priority === 'all' || t.priority === priority))
      .filter((t) => (timing === 'all' || getTaskState(t) === timing))
      .filter((t) => !q || `${t.title} ${t.description} ${t.subject}`.toLowerCase().includes(q))
      .sort((a, b) => (sort === 'asc' ? 1 : -1) * `${a.dueDate} ${a.dueTime || '23:59'}`.localeCompare(`${b.dueDate} ${b.dueTime || '23:59'}`));
  }, [data.tasks, search, status, priority, timing, sort]);

  const hasFilters = search || status !== 'all' || priority !== 'all' || timing !== 'all';
  const clearFilters = () => { setSearch(''); setStatus('all'); setPriority('all'); setTiming('all'); };

  return {
    tasks: data.tasks, visible, counts, hasFilters, clearFilters,
    search, setSearch, status, setStatus, priority, setPriority, timing, setTiming, sort, setSort,
    modalOpen, editingId, form, errors, openCreate, openEdit, closeModal, changeField, submit,
    toggleTask, changeStatus, toDelete, setToDelete, confirmDelete,
    view, setView, moveTask,
  };
}
