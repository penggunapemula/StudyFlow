import { useCallback, useMemo, useState } from 'react';
import { useStudyFlow } from '../../context/StudyFlowContext.jsx';
import {
  calcCumulative, calcSemester, clamp, requiredSemesterGpa, toNumber,
} from '../../utils/gpaUtils.js';

const emptyForm = () => ({ name: '', credits: '3', grade: 'A' });

export function useGpaPage() {
  const { data, addItem, updateItem, removeItem, updateSection, toast } = useStudyFlow();
  const { courses, gpa } = data;

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [toDelete, setToDelete] = useState(null);

  /* ----- settings validation (shown inline, calculation uses clamped values) ----- */
  const settingErrors = useMemo(() => {
    const e = {};
    const check = (key, min, max, msg) => {
      if (gpa[key] === '') return;
      const n = Number(gpa[key]);
      if (!Number.isFinite(n) || n < min || n > max) e[key] = msg;
    };
    check('prevGpa', 0, 4, 'Enter a GPA between 0 and 4.');
    check('prevCredits', 0, 400, 'Enter credits between 0 and 400.');
    check('targetGpa', 0, 4, 'Enter a GPA between 0 and 4.');
    return e;
  }, [gpa]);

  const setSetting = (key, value) => updateSection('gpa', { [key]: value });

  /* ----- calculations ----- */
  const result = useMemo(() => {
    const sem = calcSemester(courses);
    const prevGpa = clamp(toNumber(gpa.prevGpa), 0, 4);
    const prevCredits = clamp(toNumber(gpa.prevCredits), 0, 400);
    const target = clamp(toNumber(gpa.targetGpa), 0, 4);
    const cumulative = calcCumulative(prevGpa, prevCredits, sem.points, sem.credits);
    const needed = requiredSemesterGpa(target, prevGpa, prevCredits, sem.credits);
    const progress = target > 0 ? Math.min(100, (cumulative / target) * 100) : 0;

    let message;
    if (sem.credits === 0 && prevCredits === 0) message = 'Add courses or your previous GPA to see a projection.';
    else if (target === 0) message = 'Set a target GPA to track your progress.';
    else if (cumulative >= target) message = 'On track. This semester keeps you at or above your target.';
    else if (needed === null) message = 'Add this semester\'s courses to see what you need.';
    else if (needed > 4) message = `Out of reach this semester. You would need ${needed.toFixed(2)}, above the 4.00 maximum. Spread the gain over more semesters.`;
    else message = `You need a semester GPA of ${needed.toFixed(2)} to reach ${target.toFixed(2)}.`;

    return { sem, prevGpa, prevCredits, target, cumulative, needed, progress, message, reached: cumulative >= target && target > 0 };
  }, [courses, gpa]);

  /* ----- course CRUD ----- */
  const openCreate = () => { setEditingId(null); setForm(emptyForm()); setErrors({}); setModalOpen(true); };
  const openEdit = (c) => {
    setEditingId(c.id);
    setForm({ name: c.name, credits: String(c.credits), grade: c.grade });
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
    const credits = Number(form.credits);
    if (!form.name.trim()) errs.name = 'Enter the course name.';
    if (!Number.isInteger(credits) || credits < 1 || credits > 10) errs.credits = 'Credits (SKS) must be a whole number from 1 to 10.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const clean = { name: form.name.trim(), credits, grade: form.grade };
    if (editingId) { updateItem('courses', editingId, clean); toast('Course updated'); }
    else { addItem('courses', clean); toast('Course added'); }
    setModalOpen(false);
  };

  const confirmDelete = () => {
    removeItem('courses', toDelete.id);
    toast('Course removed');
    setToDelete(null);
  };

  return {
    courses, gpa, result, settingErrors, setSetting,
    modalOpen, editingId, form, errors, openCreate, openEdit, closeModal, changeField, submit,
    toDelete, setToDelete, confirmDelete,
  };
}
