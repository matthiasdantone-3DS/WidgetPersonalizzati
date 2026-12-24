const STORAGE = {
  widgets: 'wp_widgets_v1',
  users: 'wp_users_v1',
  session: 'wp_session_v1'
};

function loadWidgets() {
  try { return JSON.parse(localStorage.getItem(STORAGE.widgets) || '[]'); }
  catch (e) { return []; }
}

function saveWidgets(list) {
  localStorage.setItem(STORAGE.widgets, JSON.stringify(list));
}

function loadUsers() {
  try { return JSON.parse(localStorage.getItem(STORAGE.users) || '[]'); }
  catch (e) { return []; }
}

function saveUsers(list) {
  localStorage.setItem(STORAGE.users, JSON.stringify(list));
}

function getSession() {
  return localStorage.getItem(STORAGE.session);
}

function setSession(username) {
  if (username) localStorage.setItem(STORAGE.session, username);
  else localStorage.removeItem(STORAGE.session);
}

function genId() {
  return 'w_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
}