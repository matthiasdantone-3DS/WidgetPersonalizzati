function getBcrypt() {
  if (typeof bcrypt !== 'undefined') return bcrypt;
  if (typeof dcodeIO !== 'undefined' && dcodeIO.bcrypt) return dcodeIO.bcrypt;
  return null;
}

function setAuthMsg(msg, ok) {
  const el = document.getElementById('auth-msg');
  if (!el) return;
  el.textContent = msg;
  el.style.color = ok ? '#22c55e' : '#ef4444';
}

function refreshAuthUI() {
  const session = getSession();
  const out = document.getElementById('auth-logged-out');
  const inn = document.getElementById('auth-logged-in');
  if (session) {
    out.hidden = true;
    inn.hidden = false;
    document.getElementById('auth-name').textContent = session;
  } else {
    out.hidden = false;
    inn.hidden = true;
  }
}

function registerUser(username, password) {
  username = (username || '').trim();
  if (!username || !password) { setAuthMsg('Inserisci nome utente e password.', false); return; }
  if (password.length < 4) { setAuthMsg('La password deve avere almeno 4 caratteri.', false); return; }
  const users = loadUsers();
  if (users.some(u => u.username === username)) { setAuthMsg('Nome utente già esistente.', false); return; }
  const bc = getBcrypt();
  if (!bc) { setAuthMsg('Libreria di sicurezza non caricata.', false); return; }
  // bcrypt genera il salt automaticamente e lo include nell'hash
  const hash = bc.hashSync(password, 10);
  users.push({ username, hash });
  saveUsers(users);
  setSession(username);
  refreshAuthUI();
  setAuthMsg('Registrazione completata. Accesso effettuato.', true);
}

function loginUser(username, password) {
  username = (username || '').trim();
  const users = loadUsers();
  const u = users.find(x => x.username === username);
  if (!u) { setAuthMsg('Utente non trovato.', false); return; }
  const bc = getBcrypt();
  if (!bc) { setAuthMsg('Libreria di sicurezza non caricata.', false); return; }
  const ok = bc.compareSync(password, u.hash);
  if (!ok) { setAuthMsg('Password errata.', false); return; }
  setSession(username);
  refreshAuthUI();
  setAuthMsg('Accesso effettuato.', true);
}

function logoutUser() {
  setSession(null);
  refreshAuthUI();
  setAuthMsg('Sessione chiusa.', true);
}

document.addEventListener('DOMContentLoaded', () => {
  const regBtn = document.getElementById('btn-register');
  const loginBtn = document.getElementById('btn-login');
  const logoutBtn = document.getElementById('btn-logout');
  if (regBtn) regBtn.addEventListener('click', () => {
    registerUser(document.getElementById('reg-user').value, document.getElementById('reg-pass').value);
  });
  if (loginBtn) loginBtn.addEventListener('click', () => {
    loginUser(document.getElementById('login-user').value, document.getElementById('login-pass').value);
  });
  if (logoutBtn) logoutBtn.addEventListener('click', logoutUser);
  refreshAuthUI();
});