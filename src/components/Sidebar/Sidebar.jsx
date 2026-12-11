import { NavLink } from 'react-router-dom';
import {
  CalendarClock, CalendarDays, GraduationCap, LayoutDashboard, ListChecks, Moon, LogOut, Settings, Sun, Timer, X,
} from 'lucide-react';
import { useStudyFlow } from '../../context/StudyFlowContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import './Sidebar.css';

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/tasks', label: 'My Tasks', icon: ListChecks },
  { to: '/schedule', label: 'Schedule', icon: CalendarClock },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/focus', label: 'Focus Timer', icon: Timer },
  { to: '/gpa', label: 'GPA Calculator', icon: GraduationCap },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const initials = (name) =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('') || 'S';

export function Logo() {
  return (
    <span className="logo">
      <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
        <defs><linearGradient id="sf-logo" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse"><stop stopColor="#5b5ef0" /><stop offset="1" stopColor="#8b5cf6" /></linearGradient></defs>
        <rect width="32" height="32" rx="10" fill="url(#sf-logo)" />
        <path d="M8 11h11a4 4 0 0 1 0 8H12" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M8 21h6" stroke="#c4b5fd" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <span className="logo-text">StudyFlow</span>
    </span>
  );
}

export default function Sidebar({ open, onClose }) {
  const { data, setTheme } = useStudyFlow();
  const { logout } = useAuth();
  const { profile, preferences } = data;
  const dark = preferences.theme === 'dark';

  return (
    <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-label="Main navigation">
      <div className="sidebar-head">
        <Logo />
        <button type="button" className="icon-btn sidebar-close" onClick={onClose} aria-label="Close navigation">
          <X size={18} />
        </button>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-foot">
        <button
          type="button"
          className="theme-toggle"
          onClick={() => setTheme(dark ? 'light' : 'dark')}
          aria-pressed={dark}
        >
          {dark ? <Sun size={16} /> : <Moon size={16} />}
          <span>{dark ? 'Light mode' : 'Dark mode'}</span>
        </button>
        <button type="button" className="theme-toggle logout" onClick={logout}>
          <LogOut size={16} />
          <span>Sign out</span>
        </button>
        <NavLink to="/settings" onClick={onClose} className="profile">
          <span className="avatar">{initials(profile.name)}</span>
          <span className="profile-text">
            <strong>{profile.name}</strong>
            <small>@{profile.username}</small>
          </span>
        </NavLink>
      </div>
    </aside>
  );
}
