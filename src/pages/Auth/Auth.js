import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { EMAIL_RE, getGlobalTheme, setGlobalTheme } from '../../utils/authUtils.js';

export const MIN_PASSWORD = 8;

export const passwordStrength = (pw) => {
  let score = 0;
  if (pw.length >= MIN_PASSWORD) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score += 1;
  return { score, label: ['Too short', 'Weak', 'Okay', 'Good', 'Strong'][pw ? score : 0] };
};

export function useAuthPage(mode) {
  const { login, register } = useAuth();
  const isRegister = mode === 'register';
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirm: '', remember: true, withDemo: true,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [theme, setTheme] = useState(getGlobalTheme);
  const alive = useRef(true);

  useEffect(() => () => { alive.current = false; }, []);
  useEffect(() => { setErrors({}); setFormError(''); }, [mode]);

  const changeField = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
    setFormError('');
  };

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    setGlobalTheme(next);
    document.documentElement.dataset.theme = next;
  };

  const validate = () => {
    const e = {};
    if (isRegister && !form.name.trim()) e.name = 'Enter your name.';
    if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address.';
    if (!form.password) e.password = 'Enter your password.';
    else if (isRegister && form.password.length < MIN_PASSWORD) e.password = `Use at least ${MIN_PASSWORD} characters.`;
    if (isRegister && form.confirm !== form.password) e.confirm = 'Passwords do not match.';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setFormError('');
    try {
      if (isRegister) await register(form);
      else await login(form);
    } catch (err) {
      if (alive.current) { setFormError(err.message || 'Something went wrong. Please try again.'); setBusy(false); }
    }
  };

  return {
    isRegister, form, errors, formError, busy, showPassword, setShowPassword, theme, toggleTheme,
    changeField, submit, strength: passwordStrength(form.password),
  };
}
