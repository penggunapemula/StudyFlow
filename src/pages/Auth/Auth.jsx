import { Link } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Moon, Sun } from 'lucide-react';
import { Logo } from '../../components/Sidebar/Sidebar.jsx';
import { useAuthPage } from './Auth.js';
import './Auth.css';

export default function Auth({ mode }) {
  const a = useAuthPage(mode);
  const { form, errors } = a;

  return (
    <div className="auth-shell">
      <button type="button" className="icon-btn auth-theme" onClick={a.toggleTheme} aria-label={a.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
        {a.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <div className="auth-card">
        <Logo />
        <h1>{a.isRegister ? 'Create your account' : 'Welcome back'}</h1>
        <p className="auth-sub">
          {a.isRegister ? 'Plan classes, deadlines and focus time in one calm place.' : 'Sign in to pick up where you left off.'}
        </p>

        <div className="segmented auth-tabs" role="tablist" aria-label="Account">
          <Link to="/login" role="tab" aria-selected={!a.isRegister} className="tab-link">Sign in</Link>
          <Link to="/register" role="tab" aria-selected={a.isRegister} className="tab-link">Sign up</Link>
        </div>

        <form onSubmit={a.submit} noValidate className="auth-form">
          {a.formError && <div className="auth-alert" role="alert">{a.formError}</div>}

          {a.isRegister && (
            <div className="field">
              <label htmlFor="a-name">Full name</label>
              <input id="a-name" className="input" autoComplete="name" value={form.name} aria-invalid={!!errors.name} onChange={(e) => a.changeField('name', e.target.value)} />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>
          )}

          <div className="field">
            <label htmlFor="a-email">Email</label>
            <input id="a-email" className="input" type="email" autoComplete="email" value={form.email} aria-invalid={!!errors.email} onChange={(e) => a.changeField('email', e.target.value)} />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="field">
            <label htmlFor="a-password">Password</label>
            <div className="password-box">
              <input
                id="a-password" className="input" type={a.showPassword ? 'text' : 'password'}
                autoComplete={a.isRegister ? 'new-password' : 'current-password'}
                value={form.password} aria-invalid={!!errors.password} onChange={(e) => a.changeField('password', e.target.value)}
              />
              <button type="button" className="icon-btn" onClick={() => a.setShowPassword((v) => !v)} aria-label={a.showPassword ? 'Hide password' : 'Show password'}>
                {a.showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {errors.password && <span className="field-error">{errors.password}</span>}
            {a.isRegister && form.password && (
              <div className="strength" aria-live="polite">
                <div className="strength-bars">{[1, 2, 3, 4].map((n) => <i key={n} className={a.strength.score >= n ? `on s${a.strength.score}` : ''} />)}</div>
                <span>{a.strength.label}</span>
              </div>
            )}
          </div>

          {a.isRegister && (
            <div className="field">
              <label htmlFor="a-confirm">Confirm password</label>
              <input id="a-confirm" className="input" type={a.showPassword ? 'text' : 'password'} autoComplete="new-password" value={form.confirm} aria-invalid={!!errors.confirm} onChange={(e) => a.changeField('confirm', e.target.value)} />
              {errors.confirm && <span className="field-error">{errors.confirm}</span>}
            </div>
          )}

          {a.isRegister ? (
            <label className="check">
              <input type="checkbox" checked={form.withDemo} onChange={(e) => a.changeField('withDemo', e.target.checked)} />
              <span>Start with sample data <small>You can clear it any time in Settings.</small></span>
            </label>
          ) : (
            <label className="check">
              <input type="checkbox" checked={form.remember} onChange={(e) => a.changeField('remember', e.target.checked)} />
              <span>Keep me signed in on this device</span>
            </label>
          )}

          <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={a.busy}>
            {a.busy && <Loader2 size={18} className="spin" />}
            {a.isRegister ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="auth-note">
          Accounts are stored only in this browser. There is no server, so passwords cannot be recovered or synced between devices.
        </p>
        <p className="auth-switch">
          {a.isRegister ? 'Already have an account? ' : 'New to StudyFlow? '}
          <Link to={a.isRegister ? '/login' : '/register'}>{a.isRegister ? 'Sign in' : 'Create an account'}</Link>
        </p>
      </div>
    </div>
  );
}
