import { useCallback, useMemo, useState } from 'react';
import { useStudyFlow } from '../../context/StudyFlowContext.jsx';
import { EVENT_TYPES } from '../../data/initialData.js';
import { isISODate, isTime, monthMatrix, todayISO, weekdayIndex } from '../../utils/dateUtils.js';

export { EVENT_TYPES };

const emptyForm = (date) => ({ title: '', date, time: '', type: 'Academic', notes: '' });

export function useCalendarPage() {
  const { data, addItem, updateItem, removeItem, toast } = useStudyFlow();
  const today = todayISO();
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [selected, setSelected] = useState(today);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(() => emptyForm(today));
  const [errors, setErrors] = useState({});
  const [toDelete, setToDelete] = useState(null);

  const cells = useMemo(() => monthMatrix(cursor.year, cursor.month), [cursor]);

  const itemsFor = useCallback((iso) => ({
    tasks: data.tasks.filter((t) => t.dueDate === iso),
    classes: data.schedules.filter((s) => s.day === weekdayIndex(iso)).sort((a, b) => a.startTime.localeCompare(b.startTime)),
    events: data.events.filter((e) => e.date === iso).sort((a, b) => (a.time || '').localeCompare(b.time || '')),
  }), [data.tasks, data.schedules, data.events]);

  const cellData = useMemo(() => {
    const map = {};
    cells.forEach((iso) => { map[iso] = itemsFor(iso); });
    return map;
  }, [cells, itemsFor]);

  const selectedItems = useMemo(() => itemsFor(selected), [itemsFor, selected]);

  const shiftMonth = (delta) => setCursor(({ year, month }) => {
    const d = new Date(year, month + delta, 1);
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const goToday = () => {
    const d = new Date();
    setCursor({ year: d.getFullYear(), month: d.getMonth() });
    setSelected(todayISO());
  };
  const selectDate = (iso) => {
    setSelected(iso);
    const [y, m] = iso.split('-').map(Number);
    if (m - 1 !== cursor.month || y !== cursor.year) setCursor({ year: y, month: m - 1 });
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm(selected));
    setErrors({});
    setModalOpen(true);
  };
  const openEdit = (ev) => {
    setEditingId(ev.id);
    setForm({ title: ev.title, date: ev.date, time: ev.time, type: ev.type, notes: ev.notes });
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
    const errs = {};
    if (!form.title.trim()) errs.title = 'Give the event a title.';
    if (!isISODate(form.date)) errs.date = 'Choose a date.';
    if (form.time && !isTime(form.time)) errs.time = 'Enter a valid time.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const clean = { ...form, title: form.title.trim(), notes: form.notes.trim() };
    if (editingId) {
      updateItem('events', editingId, clean);
      toast('Event updated');
    } else {
      addItem('events', clean);
      toast('Event added');
    }
    setSelected(clean.date);
    const [y, m] = clean.date.split('-').map(Number);
    setCursor({ year: y, month: m - 1 });
    setModalOpen(false);
  };

  const confirmDelete = () => {
    removeItem('events', toDelete.id);
    toast('Event deleted');
    setToDelete(null);
  };

  return {
    today, cursor, cells, cellData, selected, selectedItems,
    shiftMonth, goToday, selectDate,
    modalOpen, editingId, form, errors, openCreate, openEdit, closeModal, changeField, submit,
    toDelete, setToDelete, confirmDelete,
  };
}
