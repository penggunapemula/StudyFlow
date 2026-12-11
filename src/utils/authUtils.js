import { createUserData, storageKeyFor, uid } from '../data/initialData.js';

/*
 * Client-side accounts. There is no server: accounts and data live in this browser's localStorage.
 * Passwords are never stored in plain text (PBKDF2-SHA256 with a random salt), but this is a
 * convenience feature for a static app, not a replacement for real server-side authentication.
 */
const USERS_KEY = 'studyflow:users';
const SESSION_KEY = 'studyflow:session';
const THEME_KEY = 'studyflow:theme';
const ITERATIONS = 150000;
const enc = new TextEncoder();

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* ---------- theme shared by the login screen and the app ---------- */
export const getGlobalTheme = () => {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch { /* ignore */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};
export const setGlobalTheme = (theme) => {
  try { localStorage.setItem(THEME_KEY, theme); } catch { /* ignore */ }
};

/* ---------- password hashing ---------- */
const toB64 = (buf) => {
  let s = '';
  new Uint8Array(buf).forEach((b) => { s += String.fromCharCode(b); });
  return btoa(s);
};
const fromB64 = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

async function hashPassword(password, salt) {
  if (!window.crypto?.subtle) {
    throw new Error('Secure password hashing needs HTTPS or localhost. Open the app over a secure connection.');
  }
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromB64(salt), iterations: ITERATIONS }, key, 256,
  );
  return toB64(bits);
}

/* ---------- users and session ---------- */
const readUsers = () => {
  try {
    const list = JSON.parse(localStorage.getItem(USERS_KEY));
    return Array.isArray(list) ? list.filter((u) => u && u.id && u.email && u.hash && u.salt) : [];
  } catch {
    return [];
  }
};
const writeUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users));
const normalizeEmail = (email) => email.trim().toLowerCase();
const publicUser = ({ id, name, email }) => ({ id, name, email });

export const getSessionUser = () => {
  try {
    const id = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    const user = readUsers().find((u) => u.id === id);
    return user ? publicUser(user) : null;
  } catch {
    return null;
  }
};
/** remember = true keeps you signed in across browser restarts; false ends the session with the tab. */
export const setSession = (id, remember = true) => {
  clearSession();
  try { (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, id); } catch { /* ignore */ }
};
export const clearSession = () => {
  try { localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
};

export async function registerUser({ name, email, password, withDemo }) {
  const users = readUsers();
  const mail = normalizeEmail(email);
  if (users.some((u) => u.email === mail)) {
    throw new Error('An account with this email already exists. Try logging in instead.');
  }
  const salt = toB64(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await hashPassword(password, salt);
  const user = { id: uid(), name: name.trim(), email: mail, salt, hash, createdAt: new Date().toISOString() };

  let username = mail.split('@')[0].replace(/[^a-zA-Z0-9_.]/g, '').slice(0, 20);
  if (username.length < 3) username = username.padEnd(3, '_');

  try {
    writeUsers([...users, user]);
    localStorage.setItem(storageKeyFor(user.id), JSON.stringify(createUserData({ name: user.name, username, withDemo })));
  } catch {
    throw new Error('Could not save your account. Browser storage may be full or disabled.');
  }
  return publicUser(user);
}

export async function loginUser({ email, password }) {
  const mail = normalizeEmail(email);
  const user = readUsers().find((u) => u.email === mail);
  // Hash even when the account does not exist so both failures take the same time.
  const hash = await hashPassword(password, user ? user.salt : toB64(new Uint8Array(16)));
  if (!user || hash !== user.hash) throw new Error('Incorrect email or password.');
  return publicUser(user);
}
