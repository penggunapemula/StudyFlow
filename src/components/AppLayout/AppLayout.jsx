import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import Sidebar from '../Sidebar/Sidebar.jsx';
import Topbar from '../Topbar/Topbar.jsx';
import CommandPalette from '../CommandPalette/CommandPalette.jsx';
import { useStudyFlow } from '../../context/StudyFlowContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import useReminders from '../../hooks/useReminders.js';
import './AppLayout.css';

const TOAST_ICON = { success: CheckCircle2, error: XCircle, info: Info };

export default function AppLayout() {
  const [drawer, setDrawer] = useState(false);
  const { toasts, dismissToast } = useStudyFlow();
  const { pathname } = useLocation();
  const { user } = useAuth();
  useReminders(user.id);
  const [palette, setPalette] = useState(false);

  // Ctrl/Cmd + K opens the command palette from anywhere.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette((open) => !open);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => { setDrawer(false); window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    if (!drawer) return undefined;
    const onKey = (e) => e.key === 'Escape' && setDrawer(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawer]);

  return (
    <div className="app-shell">
      <Sidebar open={drawer} onClose={() => setDrawer(false)} />
      {drawer && <div className="drawer-backdrop" onClick={() => setDrawer(false)} aria-hidden="true" />}
      <div className="app-main">
        <Topbar onMenu={() => setDrawer(true)} onSearch={() => setPalette(true)} />
        <main className="app-content">
          <Outlet />
        </main>
      </div>

      <CommandPalette open={palette} onClose={() => setPalette(false)} />

      <div className="toast-region" role="status" aria-live="polite">
        {toasts.map((t) => {
          const Icon = TOAST_ICON[t.type] || Info;
          return (
            <div key={t.id} className={`toast toast-${t.type}`}>
              <Icon size={18} />
              <span>{t.message}</span>
              <button type="button" className="icon-btn" onClick={() => dismissToast(t.id)} aria-label="Dismiss notification"><X size={14} /></button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
