import { Bell, Download, Moon, RefreshCw, Sun, Trash2, Upload } from 'lucide-react';
import ConfirmDialog from '../../components/Modal/ConfirmDialog.jsx';
import { initials } from '../../components/Sidebar/Sidebar.jsx';
import { useSettingsPage } from './Settings.js';
import './Settings.css';

export default function Settings() {
  const s = useSettingsPage();
  const { data } = s;
  const counts = [
    ['Tasks', data.tasks.length], ['Classes', data.schedules.length], ['Events', data.events.length],
    ['Focus sessions', data.sessions.length], ['Courses', data.courses.length],
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-sub">Your profile, appearance and data. Everything is stored in this browser.</p>
        </div>
      </div>

      <div className="settings-grid">
        <form className="card" onSubmit={s.saveProfile} noValidate>
          <div className="card-head"><h2 className="card-title">Profile</h2></div>
          <div className="profile-preview">
            <span className="avatar big">{initials(s.form.name)}</span>
            <div>
              <strong>{s.form.name || 'Your name'}</strong>
              <p className="muted">@{s.form.username.replace(/^@/, '') || 'username'}</p>
            </div>
          </div>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="p-name">Full name</label>
              <input id="p-name" className="input" value={s.form.name} aria-invalid={!!s.errors.name} onChange={(e) => s.changeField('name', e.target.value)} />
              {s.errors.name && <span className="field-error">{s.errors.name}</span>}
            </div>
            <div className="field">
              <label htmlFor="p-user">Username</label>
              <input id="p-user" className="input" value={s.form.username} aria-invalid={!!s.errors.username} onChange={(e) => s.changeField('username', e.target.value)} />
              {s.errors.username && <span className="field-error">{s.errors.username}</span>}
            </div>
            <div className="field">
              <label htmlFor="p-major">Major</label>
              <input id="p-major" className="input" value={s.form.major} onChange={(e) => s.changeField('major', e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="p-uni">University</label>
              <input id="p-uni" className="input" value={s.form.university} onChange={(e) => s.changeField('university', e.target.value)} />
            </div>
            <div className="field full">
              <label htmlFor="p-target">Daily study target (hours)</label>
              <input id="p-target" className="input" type="number" step="0.25" min="0.25" max="16" inputMode="decimal" value={s.form.targetHours} aria-invalid={!!s.errors.targetHours} onChange={(e) => s.changeField('targetHours', e.target.value)} />
              {s.errors.targetHours ? <span className="field-error">{s.errors.targetHours}</span> : <span className="field-hint">Shown as a progress bar on your dashboard.</span>}
            </div>
          </div>
          <div className="form-end"><button type="submit" className="btn btn-primary">Save profile</button></div>
        </form>

        <div className="settings-col">
          <section className="card">
            <div className="card-head"><h2 className="card-title">Appearance</h2></div>
            <div className="theme-options" role="radiogroup" aria-label="Theme">
              <button type="button" role="radio" aria-checked={s.theme === 'light'} className={`theme-option ${s.theme === 'light' ? 'on' : ''}`} onClick={() => s.setTheme('light')}>
                <Sun size={18} /> Light mode
              </button>
              <button type="button" role="radio" aria-checked={s.theme === 'dark'} className={`theme-option ${s.theme === 'dark' ? 'on' : ''}`} onClick={() => s.setTheme('dark')}>
                <Moon size={18} /> Dark mode
              </button>
            </div>
          </section>

          <section className="card" aria-labelledby="reminders-title">
            <div className="card-head">
              <h2 className="card-title" id="reminders-title">Reminders</h2>
              <span className={`badge ${{ granted: 'success', denied: 'danger', default: 'warning', unsupported: '' }[s.permission]}`}>
                {{ granted: 'Desktop alerts allowed', denied: 'Desktop alerts blocked', default: 'Not asked yet', unsupported: 'Not supported' }[s.permission]}
              </span>
            </div>
            <p className="muted">Get a notification 30 and 10 minutes before a class, event or deadline with a time. StudyFlow must stay open in a browser tab.</p>

            <div className="switch-row main">
              <div>
                <strong>Enable reminders</strong>
                <small>Asks your browser for permission the first time.</small>
              </div>
              <button type="button" role="switch" aria-checked={s.notif.enabled} aria-label="Enable reminders" className="switch" onClick={s.toggleReminders}><span /></button>
            </div>

            {s.notif.enabled && (
              <>
                {[
                  ['remind30', '30 minutes before'], ['remind10', '10 minutes before'],
                  ['classes', 'Classes'], ['events', 'Events with a time'],
                  ['tasks', 'Deadlines with a time'], ['timer', 'Focus timer finished'],
                ].map(([key, label]) => (
                  <div className="switch-row" key={key}>
                    <span>{label}</span>
                    <button type="button" role="switch" aria-checked={s.notif[key]} aria-label={label} className="switch" onClick={() => s.setNotif({ [key]: !s.notif[key] })}><span /></button>
                  </div>
                ))}
                <div className="data-actions">
                  <button type="button" className="btn btn-secondary" onClick={s.sendTest}><Bell size={16} /> Send test notification</button>
                </div>
                <h3 className="subhead">Next reminders</h3>
                {s.upcoming.length === 0 ? (
                  <p className="muted">Nothing with a start time in the next two days.</p>
                ) : (
                  <ul className="upcoming">
                    {s.upcoming.map((o) => (
                      <li key={o.key}>
                        <span className="badge primary">{o.kind}</span>
                        <span className="up-title">{o.title}</span>
                        <span className="up-time">{o.time}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </section>

          <section className="card">
            <div className="card-head"><h2 className="card-title">Your data</h2></div>
            <ul className="data-counts">
              {counts.map(([label, n]) => <li key={label}><strong>{n}</strong><span>{label}</span></li>)}
            </ul>
            <div className="data-actions">
              <button type="button" className="btn btn-secondary" onClick={s.handleExport}><Download size={16} /> Export JSON</button>
              <button type="button" className="btn btn-secondary" onClick={() => s.fileRef.current?.click()}><Upload size={16} /> Import JSON</button>
              <input ref={s.fileRef} type="file" accept="application/json,.json" className="sr-only" onChange={s.handleFile} aria-label="Choose a StudyFlow backup file" tabIndex={-1} />
            </div>
          </section>

          <section className="card danger-zone">
            <div className="card-head"><h2 className="card-title">Reset</h2></div>
            <p className="muted">Start over with sample data, or clear everything to use StudyFlow with your own.</p>
            <div className="data-actions">
              <button type="button" className="btn btn-secondary" onClick={() => s.setResetMode('demo')}><RefreshCw size={16} /> Restore demo data</button>
              <button type="button" className="btn btn-danger-soft" onClick={() => s.setResetMode('empty')}><Trash2 size={16} /> Clear all data</button>
            </div>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={!!s.resetMode}
        title={s.resetMode === 'demo' ? 'Restore demo data?' : 'Clear all data?'}
        message={s.resetMode === 'demo'
          ? 'Your current tasks, schedule, events, focus sessions and GPA courses will be replaced by the sample data.'
          : 'Every task, class, event, focus session and course will be permanently deleted. Export a backup first if you may need it.'}
        confirmLabel={s.resetMode === 'demo' ? 'Restore demo data' : 'Clear everything'}
        onConfirm={s.confirmReset} onCancel={() => s.setResetMode(null)}
      />
      <ConfirmDialog
        open={!!s.pendingImport} title="Import this backup?" tone="primary" confirmLabel="Replace my data"
        message={s.pendingImport ? `"${s.pendingImport.name}" will replace all the data currently stored in this browser.` : ''}
        onConfirm={s.confirmImport} onCancel={() => s.setPendingImport(null)}
      />
    </div>
  );
}
