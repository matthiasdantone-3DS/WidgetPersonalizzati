let currentConfig = {};

function switchTab(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
  document.querySelector('.nav-btn[data-tab="' + name + '"]').classList.add('active');
}

function renderConfigForm() {
  const type = document.getElementById('w-type').value;
  const def = WIDGET_TYPES[type].defaultConfig();
  // preserve if same type? reset
  currentConfig = def;
  const area = document.getElementById('config-area');
  area.innerHTML = WIDGET_TYPES[type].configForm(def);
  // wire inputs to update currentConfig on change? We read on preview.
}

function readConfigFromForm() {
  const type = document.getElementById('w-type').value;
  const area = document.getElementById('config-area');
  return WIDGET_TYPES[type].readConfig(area);
}

function buildWidgetFromForm() {
  const type = document.getElementById('w-type').value;
  const cfg = readConfigFromForm();
  return {
    id: genId(),
    name: document.getElementById('w-name').value.trim() || WIDGET_TYPES[type].label,
    type,
    config: cfg,
    color: document.getElementById('w-color').value,
    bg: document.getElementById('w-bg').value,
    size: parseInt(document.getElementById('w-size').value, 10),
    radius: parseInt(document.getElementById('w-radius').value, 10),
    createdAt: Date.now()
  };
}

function updatePreview() {
  const w = buildWidgetFromForm();
  // use a temp id-safe render
  const box = document.getElementById('preview-box');
  // clear timers by re-rendering fresh
  renderWidget(box, w);
  const code = generateCode(w);
  document.getElementById('code-output').value = code;
}

function saveWidget() {
  const w = buildWidgetFromForm();
  // assign stable id already
  const list = loadWidgets();
  list.unshift(w);
  saveWidgets(list);
  renderMine();
  switchTab('mine');
  setCopyMsg('Widget salvato.', true);
}

function renderMine() {
  const list = loadWidgets();
  const container = document.getElementById('mine-list');
  const empty = document.getElementById('mine-empty');
  container.innerHTML = '';
  if (!list.length) { empty.style.display = 'block'; return; }
  empty.style.display = 'none';
  list.forEach(w => {
    const item = document.createElement('div');
    item.className = 'mine-item';
    const preview = document.createElement('div');
    preview.className = 'preview-box';
    preview.style.marginTop = '8px';
    renderWidget(preview, w);
    item.innerHTML = `<div class="head"><strong>${escapeHtml(w.name)}</strong><span class="muted">${WIDGET_TYPES[w.type].label}</span></div>`;
    const actions = document.createElement('div');
    actions.className = 'actions';
    const btnCode = document.createElement('button');
    btnCode.className = 'btn';
    btnCode.textContent = 'Mostra codice';
    btnCode.addEventListener('click', () => {
      document.getElementById('code-output').value = generateCode(w);
      switchTab('builder');
      document.getElementById('preview-box').innerHTML = '';
      renderWidget(document.getElementById('preview-box'), w);
    });
    const btnDel = document.createElement('button');
    btnDel.className = 'btn';
    btnDel.textContent = 'Elimina';
    btnDel.addEventListener('click', () => {
      const l = loadWidgets().filter(x => x.id !== w.id);
      saveWidgets(l);
      renderMine();
    });
    actions.appendChild(btnCode);
    actions.appendChild(btnDel);
    item.appendChild(preview);
    item.appendChild(actions);
    container.appendChild(item);
  });
}

function setCopyMsg(msg, ok) {
  const el = document.getElementById('copy-msg');
  if (!el) return;
  el.textContent = msg;
  el.style.color = ok ? '#22c55e' : '#ef4444';
}

async function copyCode() {
  const ta = document.getElementById('code-output');
  try {
    await navigator.clipboard.writeText(ta.value);
    setCopyMsg('Codice copiato negli appunti.', true);
  } catch (e) {
    ta.select();
    document.execCommand('copy');
    setCopyMsg('Codice copiato.', true);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // tabs
  document.querySelectorAll('.nav-btn').forEach(b => {
    b.addEventListener('click', () => switchTab(b.dataset.tab));
  });

  // builder
  const typeSel = document.getElementById('w-type');
  typeSel.addEventListener('change', renderConfigForm);
  renderConfigForm();

  const sizeRange = document.getElementById('w-size');
  const radiusRange = document.getElementById('w-radius');
  sizeRange.addEventListener('input', () => document.getElementById('w-size-val').textContent = sizeRange.value);
  radiusRange.addEventListener('input', () => document.getElementById('w-radius-val').textContent = radiusRange.value);

  document.getElementById('btn-preview').addEventListener('click', updatePreview);
  document.getElementById('btn-save').addEventListener('click', saveWidget);
  document.getElementById('btn-copy').addEventListener('click', copyCode);

  // update preview on type change
  typeSel.addEventListener('change', () => { updatePreview(); });

  renderMine();
  updatePreview();
});