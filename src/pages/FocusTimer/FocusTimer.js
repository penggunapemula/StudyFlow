import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useStudyFlow } from '../../context/StudyFlowContext.jsx';
import { todayISO } from '../../utils/dateUtils.js';
import { showNotification } from '../../utils/notificationUtils.js';

export const MODES = {
  focus: { label: 'Focus', hint: 'Time to concentrate' },
  short: { label: 'Short break', hint: 'Stretch and breathe' },
  long: { label: 'Long break', hint: 'Step away for a while' },
};
export const SESSIONS_BEFORE_LONG_BREAK = 4;

const TimerContext = createContext(null);

const beep = () => {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    /* audio is optional */
  }
};

/* ----- ambient sound, generated with WebAudio (no audio files, no network) ----- */
const noiseBuffer = (ctx, type) => {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const out = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < out.length; i += 1) {
    const white = Math.random() * 2 - 1;
    if (type === 'brown') { last = (last + 0.02 * white) / 1.02; out[i] = last * 3.5; } else out[i] = white;
  }
  return buffer;
};

const stopAmbient = (ref, immediate = false) => {
  const cur = ref.current;
  if (!cur?.src) return;
  const { ctx, src, gain } = cur;
  try {
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + (immediate ? 0.02 : 0.45));
    src.stop(ctx.currentTime + (immediate ? 0.05 : 0.5));
  } catch { /* already stopped */ }
  ref.current = { ctx };
};

const startAmbient = (ref, type) => {
  try {
    stopAmbient(ref, true);
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = ref.current?.ctx || new Ctx();
    ctx.resume?.();
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx, type);
    src.loop = true;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = type === 'rain' ? 6500 : 500;
    if (type === 'rain') {
      const high = ctx.createBiquadFilter();
      high.type = 'highpass';
      high.frequency.value = 700;
      src.connect(high);
      high.connect(low);
    } else {
      src.connect(low);
    }
    low.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    gain.gain.linearRampToValueAtTime(type === 'rain' ? 0.14 : 0.4, ctx.currentTime + 1);
    ref.current = { ctx, src, gain };
  } catch { /* audio is optional */ }
};

export const AMBIENT_OPTIONS = [['off', 'Off'], ['rain', 'Rain'], ['brown', 'Brown noise']];

export const formatClock = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

/**
 * Timer engine kept in a provider so the countdown keeps running while the user visits other pages.
 * It is timestamp-based: remaining time is always derived from Date.now(), never from counting ticks.
 */
export function TimerProvider({ children }) {
  const { data, addItem, toast } = useStudyFlow();
  const durations = data.preferences.timer;

  const [mode, setMode] = useState('focus');
  const [status, setStatus] = useState('idle'); // idle | running | paused
  const [remaining, setRemaining] = useState(durations.focus * 60000);
  const [label, setLabel] = useState('');
  const [ambient, setAmbient] = useState('off');
  const audio = useRef(null);
  const endAt = useRef(0);
  const finished = useRef(false);

  const today = todayISO();
  const todayFocusCount = useMemo(
    () => data.sessions.filter((s) => s.date === today).length,
    [data.sessions, today],
  );

  // Keep the idle display in sync with custom durations.
  useEffect(() => {
    if (status === 'idle') setRemaining(durations[mode] * 60000);
  }, [durations, mode, status]);

  const complete = () => {
    if (finished.current) return;
    finished.current = true;
    setStatus('idle');
    beep();
    const nf = data.preferences.notifications;
    if (nf.enabled && nf.timer) {
      showNotification(
        mode === 'focus' ? 'Focus session complete' : 'Break is over',
        mode === 'focus' ? 'Nice work. Take a short break.' : 'Ready for another round?',
        'timer',
      );
    }
    if (mode === 'focus') {
      addItem('sessions', {
        type: 'focus', minutes: durations.focus, label: label.trim(),
        completedAt: new Date().toISOString(), date: todayISO(),
      });
      const next = (todayFocusCount + 1) % SESSIONS_BEFORE_LONG_BREAK === 0 ? 'long' : 'short';
      toast('Focus session saved. Time for a break.');
      setMode(next);
      setRemaining(durations[next] * 60000);
    } else {
      toast('Break is over. Ready for another round?', 'info');
      setMode('focus');
      setRemaining(durations.focus * 60000);
    }
  };
  const completeRef = useRef(complete);
  completeRef.current = complete;

  useEffect(() => {
    if (status !== 'running') return undefined;
    const tick = () => {
      const left = endAt.current - Date.now();
      if (left <= 0) {
        setRemaining(0);
        completeRef.current();
      } else {
        setRemaining(left);
      }
    };
    const id = setInterval(tick, 200);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [status]);

  useEffect(() => {
    document.title = status === 'idle' ? 'StudyFlow' : `${formatClock(remaining)} · ${MODES[mode].label} · StudyFlow`;
    return () => { document.title = 'StudyFlow'; };
  }, [status, remaining, mode]);

  // Ambient sound plays only while a focus session is actually running.
  useEffect(() => {
    if (ambient === 'off' || status !== 'running' || mode !== 'focus') {
      stopAmbient(audio);
      return undefined;
    }
    startAmbient(audio, ambient);
    return () => stopAmbient(audio);
  }, [ambient, status, mode]);
  useEffect(() => () => { stopAmbient(audio, true); audio.current?.ctx?.close?.(); }, []);

  const start = useCallback(() => {
    const total = durations[mode] * 60000;
    const left = remaining > 0 ? remaining : total;
    endAt.current = Date.now() + left;
    finished.current = false;
    setRemaining(left);
    setStatus('running');
  }, [durations, mode, remaining]);

  const pause = useCallback(() => {
    setRemaining(Math.max(0, endAt.current - Date.now()));
    setStatus('paused');
  }, []);

  const reset = useCallback(() => {
    setStatus('idle');
    setRemaining(durations[mode] * 60000);
  }, [durations, mode]);

  const switchMode = useCallback((next) => {
    setMode(next);
    setStatus('idle');
    setRemaining(durations[next] * 60000);
  }, [durations]);

  const total = durations[mode] * 60000;
  const value = {
    mode, status, remaining, total, label, setLabel, durations, ambient, setAmbient,
    progress: total > 0 ? Math.min(1, Math.max(0, 1 - remaining / total)) : 0,
    todayFocusCount, start, pause, resume: start, reset, switchMode,
  };
  return createElement(TimerContext.Provider, { value }, children);
}

export function useFocusTimer() {
  const ctx = useContext(TimerContext);
  if (!ctx) throw new Error('useFocusTimer must be used inside <TimerProvider>');
  return ctx;
}

/** Page-level logic: stats, history and custom durations. */
export function useFocusPage() {
  const { data, updateSection, removeItem, clearSessions, toast } = useStudyFlow();
  const timer = useFocusTimer();
  const [form, setForm] = useState({ ...data.preferences.timer });
  const [errors, setErrors] = useState({});
  const [confirmClear, setConfirmClear] = useState(false);

  const today = todayISO();
  const stats = useMemo(() => {
    const sessions = data.sessions;
    const todays = sessions.filter((s) => s.date === today);
    return {
      todayCount: todays.length,
      todayMinutes: todays.reduce((s, x) => s + x.minutes, 0),
      totalMinutes: sessions.reduce((s, x) => s + x.minutes, 0),
      totalCount: sessions.length,
    };
  }, [data.sessions, today]);

  const history = useMemo(
    () => [...data.sessions].sort((a, b) => b.completedAt.localeCompare(a.completedAt)).slice(0, 12),
    [data.sessions],
  );

  const changeDuration = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const saveDurations = (e) => {
    e.preventDefault();
    const next = {};
    const errs = {};
    ['focus', 'short', 'long'].forEach((k) => {
      const n = Number(form[k]);
      if (!Number.isInteger(n) || n < 1 || n > 180) errs[k] = 'Enter 1 to 180 minutes';
      else next[k] = n;
    });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    updateSection('preferences', { timer: next });
    toast('Timer durations saved');
  };

  const resetDurations = () => {
    const def = { focus: 25, short: 5, long: 15 };
    setForm(def);
    setErrors({});
    updateSection('preferences', { timer: def });
    toast('Durations reset to 25 / 5 / 15');
  };

  const deleteSession = (id) => { removeItem('sessions', id); toast('Session removed'); };
  const clearHistory = () => { clearSessions(); setConfirmClear(false); toast('Focus history cleared'); };

  return {
    timer, stats, history, form, errors, changeDuration, saveDurations, resetDurations,
    deleteSession, confirmClear, setConfirmClear, clearHistory,
  };
}
