import { useCallback, useMemo, useState } from 'react';
import { useStudyFlow } from '../../context/StudyFlowContext.jsx';
import { SCHEDULE_COLORS } from '../../data/initialData.js';
import { isTime, toMinutes, weekdayIndex, todayISO } from '../../utils/dateUtils.js';

export const ROW_HEIGHT = 56; // px per hour in the weekly timetable

const emptyForm = () => ({
  subject: '', lecturer: '', room: '', day: 0, startTime: '08:00', endTime: '09:40', color: SCHEDULE_COLORS[0].value,
});

export const validateSchedule = (f) => {
  const errors = {};
  if (!f.subject.trim()) errors.subject = 'Enter the subject name.';
  if (!isTime(f.startTime)) errors.startTime = 'Choose a start time.';
  if (!isTime(f.endTime)) errors.endTime = 'Choose an end time.';
  else if (isTime(f.startTime) && toMinutes(f.endTime) <= toMinutes(f.startTime)) errors.endTime = 'End time must be after the start time.';
  return errors;
};

export function useSchedulePage() {
  const { data, addItem, updateItem, removeItem, toast } = useStudyFlow();
  const [view, setView] = useState('week');
  const [dayFilter, setDayFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [toDelete, setToDelete] = useState(null);

  const openCreate = (day = 0) => {
    setEditingId(null);
    setForm({ ...emptyForm(), day: typeof day === 'number' ? day : 0 });
    setErrors({});
    setModalOpen(true);
  };
  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      subject: item.subject, lecturer: item.lecturer, room: item.room, day: item.day,
      startTime: item.startTime, endTime: item.endTime, color: item.color,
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
    const errs = validateSchedule(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const clean = {
      ...form, subject: form.subject.trim(), lecturer: form.lecturer.trim(), room: form.room.trim(), day: Number(form.day),
    };
    if (editingId) {
      updateItem('schedules', editingId, clean);
      toast('Class updated');
    } else {
      addItem('schedules', clean);
      toast('Class added to your schedule');
    }
    setModalOpen(false);
  };

  const confirmDelete = () => {
    removeItem('schedules', toDelete.id);
    toast('Class removed');
    setToDelete(null);
  };

  const visibleDays = useMemo(
    () => (dayFilter === 'all' ? [0, 1, 2, 3, 4, 5, 6] : [Number(dayFilter)]),
    [dayFilter],
  );

  // Timetable hour range always includes 07:00-17:00 and grows to fit any class.
  const hours = useMemo(() => {
    let start = 7;
    let end = 17;
    data.schedules.forEach((s) => {
      start = Math.min(start, Math.floor(toMinutes(s.startTime) / 60));
      end = Math.max(end, Math.ceil(toMinutes(s.endTime) / 60));
    });
    return Array.from({ length: end - start }, (_, i) => start + i);
  }, [data.schedules]);

  const byDay = useMemo(() => {
    const map = Array.from({ length: 7 }, () => []);
    data.schedules.forEach((s) => map[s.day].push(s));
    map.forEach((list) => list.sort((a, b) => a.startTime.localeCompare(b.startTime)));
    return map;
  }, [data.schedules]);

  return {
    schedules: data.schedules, byDay, hours, visibleDays, todayIdx: weekdayIndex(todayISO()),
    view, setView, dayFilter, setDayFilter,
    modalOpen, editingId, form, errors, openCreate, openEdit, closeModal, changeField, submit,
    toDelete, setToDelete, confirmDelete,
  };
}
