import { useEffect, useState } from 'react';

/**
 * useState persisted to localStorage.
 * Falls back to `initial` when the stored value is missing, corrupted or rejected by `sanitize`.
 */
export default function useLocalStorage(key, initial, sanitize) {
  const [value, setValue] = useState(() => {
    const fallback = () => (typeof initial === 'function' ? initial() : initial);
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fallback();
      const parsed = JSON.parse(raw);
      return sanitize ? sanitize(parsed) : parsed;
    } catch {
      return fallback();
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or unavailable: keep working in memory */
    }
  }, [key, value]);

  return [value, setValue];
}
