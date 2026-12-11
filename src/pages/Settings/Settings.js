import { useEffect, useMemo, useRef, useState } from 'react';
import { useStudyFlow } from '../../context/StudyFlowContext.jsx';
import { exportData, parseImport } from '../../utils/exportUtils.js';
import {
  collectOccurrences, getPermission, requestPermission, showNotification,
} from '../../utils/notificationUtils.js';

export function useSettingsPage() {
  const { data, updateSection, setTheme, importData, resetData, toast } = useStudyFlow();
  const { profile } = data;

  const [form, setForm] = useState({
    name: profile.name, username: profile.username, major: profile.major, university: profile.university,
    targetHours: String(+(profile.dailyTargetMinutes / 60).toFixed(2)),
  });
  const [errors, setErrors] = useState({});
  const [pendingImport, setPendingImport] = useState(null);
  const [resetMode, setResetMode] = useState(null); // 'demo' | 'empty' | null
  const fileRef = useRef(null);

  /* ----- reminders / desktop notifications ----- */
  const notif = data.preferences.notifications;
  const [permission, setPermission] = useState(getPermission);
  const setNotif = (patch) => updateSection('preferences', { notifications: { ...notif, ...patch } });

  const toggleReminders = async () => {
    if (notif.enabled) {
      setNotif({ enabled: false });
      toast('Reminders turned off', 'info');
      return;
    }
    const result = await requestPermission();
    setPermission(result);
    setNotif({ enabled: true });
    if (result === 'granted') toast('Reminders on. You will be notified 30 and 10 minutes before.');
    else if (result === 'unsupported') toast('This browser has no desktop notifications. In-app alerts will be used.', 'info');
    else toast('Desktop notifications are blocked. Allow them in your browser\'s site settings. In-app alerts still work.', 'error');
  };

  const sendTest = async () => {
    let current = getPermission();
    if (current === 'default') { current = await requestPermission(); setPermission(current); }
    const shown = showNotification('StudyFlow test', 'Reminders are working.', 'test');
    toast(shown ? 'Test notification sent' : 'Showing an in-app alert because desktop notifications are not allowed.', shown ? 'success' : 'info');
  };

  const upcoming = useMemo(
    () => collectOccurrences(data, new Date(), 2).slice(0, 4),
    [data],
  );

  // Keep the form in sync when the profile changes from outside (import or reset).
  useEffect(() => {
    setForm({
      name: profile.name, username: profile.username, major: profile.major, university: profile.university,
      targetHours: String(+(profile.dailyTargetMinutes / 60).toFixed(2)),
    });
  }, [profile]);

  const changeField = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const saveProfile = (e) => {
    e.preventDefault();
    const errs = {};
    const username = form.username.trim().replace(/^@/, '');
    const hours = Number(form.targetHours);
    if (!form.name.trim()) errs.name = 'Enter your name.';
    if (!/^[a-zA-Z0-9_.]{3,20}$/.test(username)) errs.username = 'Use 3 to 20 letters, numbers, dots or underscores.';
    if (!Number.isFinite(hours) || hours < 0.25 || hours > 16) errs.targetHours = 'Enter between 0.25 and 16 hours.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    updateSection('profile', {
      name: form.name.trim(), username, major: form.major.trim(), university: form.university.trim(),
      dailyTargetMinutes: Math.round(hours * 60),
    });
    setForm((f) => ({ ...f, username }));
    toast('Profile saved');
  };

  const handleExport = () => { exportData(data); toast('Backup downloaded'); };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = parseImport(await file.text());
      setPendingImport({ data: parsed, name: file.name });
    } catch (err) {
      toast(err.message || 'Could not read this file.', 'error');
    }
  };
  const confirmImport = () => {
    importData(pendingImport.data);
    setPendingImport(null);
    toast('Data imported');
  };

  const confirmReset = () => {
    resetData(resetMode);
    const fresh = resetMode === 'demo' ? 'Demo data restored' : 'All data cleared';
    setResetMode(null);
    setErrors({});
    toast(fresh);
  };

  return {
    notif, setNotif, permission, toggleReminders, sendTest, upcoming,
    data, form, errors, changeField, saveProfile, setTheme, theme: data.preferences.theme,
    handleExport, fileRef, handleFile, pendingImport, setPendingImport, confirmImport,
    resetMode, setResetMode, confirmReset,
  };
}
