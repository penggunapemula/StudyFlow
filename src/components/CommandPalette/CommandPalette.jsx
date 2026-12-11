import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarClock, CalendarDays, CornerDownLeft, Download, GraduationCap, LayoutDashboard, ListChecks, LogOut,
  Moon, Pause, Play, Plus, Search, Settings, Sun, Timer,
} from 'lucide-react';
import { useStudyFlow } from '../../context/StudyFlowContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFocusTimer } from '../../pages/FocusTimer/FocusTimer.js';
import { exportData } from '../../utils/exportUtils.js';
import './CommandPalette.css';

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const { data, setTheme, toast } = useStudyFlow();
  const { logout } = useAuth();
  const timer = useFocusTimer();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const dark = data.preferences.theme === 'dark';

  // Reset while closed so the next opening already starts empty (resetting on open races with fast typing).
  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    } else {
      setQuery('');
      setActive(0);
    }
  }, [open]);

  const commands = useMemo(() => {
    const go = (label, to, icon, keywords = '') => ({ id: `go-${to}`, group: 'Go to', label, icon, keywords, run: () => navigate(to) });
    const timerLabel = timer.status === 'running' ? 'Pause focus timer' : timer.status === 'paused' ? 'Resume focus timer' : 'Start focus timer';
    return [
      go('Dashboard', '/', LayoutDashboard, 'home overview'),
      go('My Tasks', '/tasks', ListChecks, 'todo assignments'),
      go('Schedule', '/schedule', CalendarClock, 'timetable classes'),
      go('Calendar', '/calendar', CalendarDays, 'events deadlines'),
      go('Focus Timer', '/focus', Timer, 'pomodoro'),
      go('GPA Calculator', '/gpa', GraduationCap, 'ip ipk grades'),
      go('Settings', '/settings', Settings, 'profile reminders notifications'),
      { id: 'new-task', group: 'Actions', label: 'New task', icon: Plus, keywords: 'create add', run: () => navigate('/tasks', { state: { create: Date.now() } }) },
      {
        id: 'timer', group: 'Actions', label: timerLabel, icon: timer.status === 'running' ? Pause : Play, keywords: 'pomodoro start stop',
        run: () => { if (timer.status === 'running') timer.pause(); else timer.start(); },
      },
      { id: 'theme', group: 'Actions', label: dark ? 'Switch to light mode' : 'Switch to dark mode', icon: dark ? Sun : Moon, keywords: 'theme appearance', run: () => setTheme(dark ? 'light' : 'dark') },
      { id: 'export', group: 'Actions', label: 'Export backup (JSON)', icon: Download, keywords: 'download save', run: () => { exportData(data); toast('Backup downloaded'); } },
      { id: 'logout', group: 'Actions', label: 'Sign out', icon: LogOut, keywords: 'logout', run: logout },
    ];
  }, [navigate, timer, dark, setTheme, data, toast, logout]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const cmds = q ? commands.filter((c) => `${c.label} ${c.keywords}`.toLowerCase().includes(q)) : commands;
    const tasks = q.length >= 2
      ? data.tasks.filter((t) => `${t.title} ${t.subject}`.toLowerCase().includes(q)).slice(0, 5).map((t) => ({
        id: `task-${t.id}`, group: 'Tasks', label: t.title, hint: t.subject || t.status, icon: ListChecks,
        run: () => navigate('/tasks', { state: { search: t.title } }),
      }))
      : [];
    return [...cmds, ...tasks];
  }, [query, commands, data.tasks, navigate]);

  useEffect(() => { setActive(0); }, [query]);
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active, items]);

  if (!open) return null;

  const choose = (item) => {
    if (!item) return;
    onClose();
    item.run();
  };
  const onKeyDown = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (items.length ? (a + 1) % items.length : 0)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (items.length ? (a - 1 + items.length) % items.length : 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(items[active]); }
  };

  return (
    <div className="cmd-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="cmd" role="dialog" aria-modal="true" aria-label="Command palette" onKeyDown={onKeyDown}>
        <div className="cmd-input">
          <Search size={18} />
          <input
            ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Jump to a page, run an action, or find a task"
            role="combobox" aria-expanded="true" aria-controls="cmd-list" aria-activedescendant={items[active] ? `cmd-${items[active].id}` : undefined}
            aria-label="Search commands" autoComplete="off" spellCheck="false"
          />
          <kbd>Esc</kbd>
        </div>

        <ul className="cmd-list" id="cmd-list" role="listbox" ref={listRef}>
          {items.length === 0 && <li className="cmd-empty">Nothing matches "{query}".</li>}
          {items.map((item, i) => {
            const Icon = item.icon;
            const header = i === 0 || items[i - 1].group !== item.group;
            return (
              <li key={item.id} role="presentation">
                {header && <div className="cmd-group">{item.group}</div>}
                <div
                  id={`cmd-${item.id}`} role="option" aria-selected={i === active} className={`cmd-item ${i === active ? 'active' : ''}`}
                  onMouseMove={() => setActive(i)} onClick={() => choose(item)}
                >
                  <span className="cmd-icon"><Icon size={16} /></span>
                  <span className="cmd-label">{item.label}</span>
                  {item.hint && <span className="cmd-hint">{item.hint}</span>}
                  {i === active && <CornerDownLeft size={14} className="cmd-enter" />}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="cmd-foot"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>Enter</kbd> select</span></div>
      </div>
    </div>
  );
}
