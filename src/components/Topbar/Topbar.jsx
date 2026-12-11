import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Plus, Search, Timer } from 'lucide-react';
import { useFocusTimer } from '../../pages/FocusTimer/FocusTimer.js';
import { formatLongDate } from '../../utils/dateUtils.js';
import { NAV_ITEMS } from '../Sidebar/Sidebar.jsx';
import './Topbar.css';

const fmt = (ms) => {
  const s = Math.ceil(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

const SHORTCUT = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K';

export default function Topbar({ onMenu, onSearch }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const timer = useFocusTimer();
  const current = NAV_ITEMS.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)));

  return (
    <header className="topbar">
      <button type="button" className="icon-btn menu-btn" onClick={onMenu} aria-label="Open navigation">
        <Menu size={20} />
      </button>
      <div className="topbar-title">
        <h2>{current?.label ?? 'StudyFlow'}</h2>
        <span className="topbar-date">{formatLongDate()}</span>
      </div>
      <div className="topbar-actions">
        <button type="button" className="search-trigger" onClick={onSearch} aria-label="Open command palette">
          <Search size={15} /> <span className="st-text">Search or jump to</span> <kbd>{SHORTCUT}</kbd>
        </button>
        {timer.status !== 'idle' && (
          <Link to="/focus" className={`timer-chip ${timer.status}`} aria-label="Open focus timer">
            <Timer size={15} /> {fmt(timer.remaining)}
          </Link>
        )}
        <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/tasks', { state: { create: Date.now() } })}>
          <Plus size={16} /> <span className="btn-label">New task</span>
        </button>
      </div>
    </header>
  );
}
