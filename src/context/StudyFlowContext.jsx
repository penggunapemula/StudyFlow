import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage.js';
import {
  createEmptyData, createUserData, sanitizeData, storageKeyFor, uid,
} from '../data/initialData.js';
import { setGlobalTheme } from '../utils/authUtils.js';

const StudyFlowContext = createContext(null);

export function StudyFlowProvider({ children, userId }) {
  const [data, setData] = useLocalStorage(storageKeyFor(userId), createEmptyData, sanitizeData);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    document.documentElement.dataset.theme = data.preferences.theme;
    setGlobalTheme(data.preferences.theme);
  }, [data.preferences.theme]);

  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback((message, type = 'success') => {
    const id = uid();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  /* Generic collection helpers: every page uses the same source of truth. */
  const addItem = useCallback((key, item) => {
    const id = uid();
    setData((d) => ({ ...d, [key]: [...d[key], { ...item, id }] }));
    return id;
  }, [setData]);
  const updateItem = useCallback((key, id, patch) => {
    setData((d) => ({ ...d, [key]: d[key].map((i) => (i.id === id ? { ...i, ...patch } : i)) }));
  }, [setData]);
  const removeItem = useCallback((key, id) => {
    setData((d) => ({ ...d, [key]: d[key].filter((i) => i.id !== id) }));
  }, [setData]);
  const updateSection = useCallback((key, patch) => {
    setData((d) => ({ ...d, [key]: { ...d[key], ...patch } }));
  }, [setData]);

  const setTaskStatus = useCallback((id, status) => {
    updateItem('tasks', id, {
      status,
      completedAt: status === 'Completed' ? new Date().toISOString() : null,
    });
  }, [updateItem]);

  const setTheme = useCallback((theme) => updateSection('preferences', { theme }), [updateSection]);
  const clearSessions = useCallback(() => setData((d) => ({ ...d, sessions: [] })), [setData]);
  const importData = useCallback((next) => setData(sanitizeData(next)), [setData]);
  const resetData = useCallback((mode) => {
    setData((prev) => {
      const base = createUserData({
        name: prev.profile.name, username: prev.profile.username, withDemo: mode === 'demo',
      });
      return {
        ...base,
        profile: { ...base.profile, dailyTargetMinutes: prev.profile.dailyTargetMinutes },
        preferences: prev.preferences,
      };
    });
  }, [setData]);

  const value = useMemo(() => ({
    data, toasts, toast, dismissToast,
    addItem, updateItem, removeItem, updateSection,
    setTaskStatus, setTheme, clearSessions, importData, resetData,
  }), [data, toasts, toast, dismissToast, addItem, updateItem, removeItem, updateSection,
    setTaskStatus, setTheme, clearSessions, importData, resetData]);

  return <StudyFlowContext.Provider value={value}>{children}</StudyFlowContext.Provider>;
}

export function useStudyFlow() {
  const ctx = useContext(StudyFlowContext);
  if (!ctx) throw new Error('useStudyFlow must be used inside <StudyFlowProvider>');
  return ctx;
}
