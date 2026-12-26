// Centralizes where the auth token/user live, so "Remember Me" actually
// means something: checked -> survives browser restarts (localStorage),
// unchecked -> cleared when the tab/browser closes (sessionStorage).

export function setSession(token, user, remember) {
  const store = remember ? localStorage : sessionStorage;
  const other = remember ? sessionStorage : localStorage;

  store.setItem('token', token);
  store.setItem('user', JSON.stringify(user));
  other.removeItem('token');
  other.removeItem('user');
}

export function getToken() {
  return sessionStorage.getItem('token') || localStorage.getItem('token');
}

export function getUser() {
  const raw = sessionStorage.getItem('user') || localStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
}

export function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('user');
}
