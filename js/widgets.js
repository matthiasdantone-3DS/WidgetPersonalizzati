// ---------- Widget config builders ----------

const WIDGET_TYPES = {
  clock: {
    label: 'Orario',
    defaultConfig: () => ({ format24: true, showSeconds: true, showDate: true }),
    configForm: (cfg) => `
      <label><input type="checkbox" data-cfg="format24" ${cfg.format24 ? 'checked' : ''}/> Formato 24 ore</label>
      <label><input type="checkbox" data-cfg="showSeconds" ${cfg.showSeconds ? 'checked' : ''}/> Mostra secondi</label>
      <label><input type="checkbox" data-cfg="showDate" ${cfg.showDate ? 'checked' : ''}/> Mostra data</label>
    `,
    readConfig: (root) => ({
      format24: !!root.querySelector('[data-cfg="format24"]').checked,
      showSeconds: !!root.querySelector('[data-cfg="showSeconds"]').checked,
      showDate: !!root.querySelector('[data-cfg="showDate"]').checked
    })
  },
  grades: {
    label: 'Voti',
    defaultConfig: () => ({ grades: [{ subject: 'Matematica', grade: 8 }, { subject: 'Italiano', grade: 7 }], showAverage: true }),
    configForm: (cfg) => `
      <p class="muted">Inserisci i voti (materia e voto 1-10). Uno per riga: "Materia, voto"</p>
      <textarea data-cfg="grades" rows="4">${(cfg.grades || []).map(g => g.subject + ', ' + g.grade).join('\n')}</textarea>
      <label><input type="checkbox" data-cfg="showAverage" ${cfg.showAverage ? 'checked' : ''}/> Mostra media</label>
    `,
    readConfig: (root) => {
      const lines = root.querySelector('[data-cfg="grades"]').value.split('\n').map(l => l.trim()).filter(Boolean);
      const grades = lines.map(l => {
        const parts = l.split(',').map(x => x.trim());
        const grade = parseFloat(parts[1]);
        return { subject: parts[0] || 'Materia', grade: isNaN(grade) ? 0 : grade };
      });
      return { grades, showAverage: !!root.querySelector('[data-cfg="showAverage"]').checked };
    }
  },
  prices: {
    label: 'Prezzi',
    defaultConfig: () => ({ items: [{ name: 'Prodotto A', price: 19.99, currency: '€' }] }),
    configForm: (cfg) => `
      <p class="muted">Inserisci i prezzi. Uno per riga: "Nome, prezzo, valuta"</p>
      <textarea data-cfg="items" rows="4">${(cfg.items || []).map(i => i.name + ', ' + i.price + ', ' + (i.currency || '€')).join('\n')}</textarea>
    `,
    readConfig: (root) => {
      const lines = root.querySelector('[data-cfg="items"]').value.split('\n').map(l => l.trim()).filter(Boolean);
      const items = lines.map(l => {
        const parts = l.split(',').map(x => x.trim());
        const price = parseFloat(parts[1]);
        return { name: parts[0] || 'Prodotto', price: isNaN(price) ? 0 : price, currency: parts[2] || '€' };
      });
      return { items };
    }
  },
  weather: {
    label: 'Meteo',
    defaultConfig: () => ({ city: 'Trento', lat: 46.07, lon: 11.13, units: 'c', showForecast: true }),
    configForm: (cfg) => `
      <label for="cfg-city">Città</label>
      <input data-cfg="city" type="text" value="${escapeHtml(cfg.city || 'Trento')}" />
      <label for="cfg-lat">Latitudine</label>
      <input data-cfg="lat" type="number" step="0.01" value="${cfg.lat}" />
      <label for="cfg-lon">Longitudine</label>
      <input data-cfg="lon" type="number" step="0.01" value="${cfg.lon}" />
      <label><input type="checkbox" data-cfg="showForecast" ${cfg.showForecast ? 'checked' : ''}/> Mostra previsione 3 giorni</label>
    `,
    readConfig: (root) => ({
      city: root.querySelector('[data-cfg="city"]').value.trim() || 'Trento',
      lat: parseFloat(root.querySelector('[data-cfg="lat"]').value) || 0,
      lon: parseFloat(root.querySelector('[data-cfg="lon"]').value) || 0,
      showForecast: !!root.querySelector('[data-cfg="showForecast"]').checked
    })
  },
  reminders: {
    label: 'Promemoria',
    defaultConfig: () => ({ items: [{ text: 'Compiti di matematica', due: '' }, { text: 'Allenamento', due: '' }] }),
    configForm: (cfg) => `
      <p class="muted">Inserisci i promemoria. Uno per riga.</p>
      <textarea data-cfg="items" rows="4">${(cfg.items || []).map(i => i.text).join('\n')}</textarea>
    `,
    readConfig: (root) => {
      const lines = root.querySelector('[data-cfg="items"]').value.split('\n').map(l => l.trim()).filter(Boolean);
      return { items: lines.map(t => ({ text: t, due: '' })) };
    }
  }
};

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ---------- Render a widget into a container ----------

function renderWidget(container, widget) {
  const cfg = widget.config || {};
  const color = widget.color || '#ffffff';
  const bg = widget.bg || '#1e3a8a';
  const size = widget.size || 18;
  const radius = widget.radius || 12;

  container.innerHTML = '';
  const el = document.createElement('div');
  el.className = 'widget';
  el.style.color = color;
  el.style.background = bg;
  el.style.fontSize = size + 'px';
  el.style.borderRadius = radius + 'px';
  container.appendChild(el);

  if (widget.type === 'clock') {
    el.innerHTML = `<div class="title">${escapeHtml(widget.name)}</div><div class="big" data-clock></div><div class="small" data-date></div>`;
    const tick = () => {
      const now = new Date();
      const opts = { hour: '2-digit', minute: '2-digit' };
      if (cfg.showSeconds) opts.second = '2-digit';
      if (!cfg.format24) opts.hour12 = true;
      el.querySelector('[data-clock]').textContent = now.toLocaleTimeString('it-IT', opts);
      if (cfg.showDate) el.querySelector('[data-date]').textContent = now.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    };
    tick();
    if (el._timer) clearInterval(el._timer);
    el._timer = setInterval(tick, 1000);
  } else if (widget.type === 'grades') {
    const grades = cfg.grades || [];
    const avg = grades.length ? (grades.reduce((a, g) => a + (g.grade || 0), 0) / grades.length) : 0;
    let html = `<div class="title">${escapeHtml(widget.name)}</div><ul>`;
    grades.forEach(g => { html += `<li><span>${escapeHtml(g.subject)}</span><span>${g.grade}</span></li>`; });
    html += '</ul>';
    if (cfg.showAverage) html += `<div class="small" style="margin-top:6px">Media: ${avg.toFixed(2)}</div>`;
    el.innerHTML = html;
  } else if (widget.type === 'prices') {
    const items = cfg.items || [];
    let html = `<div class="title">${escapeHtml(widget.name)}</div><ul>`;
    items.forEach(i => { html += `<li><span>${escapeHtml(i.name)}</span><span>${i.price} ${escapeHtml(i.currency || '€')}</span></li>`; });
    html += '</ul>';
    el.innerHTML = html;
  } else if (widget.type === 'weather') {
    el.innerHTML = `<div class="title">${escapeHtml(widget.name)}</div><div class="small">Caricamento meteo…</div>`;
    loadWeather(el, cfg);
  } else if (widget.type === 'reminders') {
    const items = cfg.items || [];
    let html = `<div class="title">${escapeHtml(widget.name)}</div><ul>`;
    items.forEach(i => { html += `<li><span>${escapeHtml(i.text)}</span><span>☐</span></li>`; });
    html += '</ul>';
    el.innerHTML = html;
  }
}

async function loadWeather(el, cfg) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${cfg.lat}&longitude=${cfg.lon}&current=temperature_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto${cfg.showForecast ? '&forecast_days=4' : ''}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const cur = data.current;
    const code = cur.weather_code;
    const desc = weatherCodeToText(code);
    let html = `<div class="title">${escapeHtml(cfg.city)}</div>`;
    html += `<div class="big">${cur.temperature_2m}°C</div>`;
    html += `<div class="small">${desc} · vento ${cur.wind_speed_10m} km/h</div>`;
    if (cfg.showForecast && data.daily) {
      html += '<ul style="margin-top:8px">';
      for (let i = 1; i < Math.min(data.daily.time.length, 4); i++) {
        html += `<li><span>${new Date(data.daily.time[i]).toLocaleDateString('it-IT', { weekday: 'short' })}</span><span>${data.daily.temperature_2m_min[i]}° / ${data.daily.temperature_2m_max[i]}°</span></li>`;
      }
      html += '</ul>';
    }
    // replace content keeping title styling
    const titleEl = el.querySelector('.title');
    el.innerHTML = html;
  } catch (e) {
    el.innerHTML = `<div class="title">${escapeHtml(cfg.city)}</div><div class="small">Errore meteo: ${escapeHtml(e.message)}</div>`;
  }
}

function weatherCodeToText(code) {
  const map = {
    0: 'Sereno', 1: 'Quasi sereno', 2: 'Parzialmente nuvoloso', 3: 'Coperto',
    45: 'Nebbia', 48: 'Nebbia con brina',
    51: 'Pioviggine leggera', 53: 'Pioviggine', 55: 'Pioviggine intensa',
    61: 'Pioggia leggera', 63: 'Pioggia', 65: 'Pioggia forte',
    71: 'Neve leggera', 73: 'Neve', 75: 'Neve forte',
    80: 'Rovesci leggeri', 81: 'Rovesci', 82: 'Rovesci forti',
    95: 'Temporale', 96: 'Temporale con grandine', 99: 'Temporale forte'
  };
  return map[code] || 'Meteo';
}

// ---------- Embed code generation ----------

function generateCode(widget) {
  const cfg = widget.config || {};
  const color = widget.color || '#ffffff';
  const bg = widget.bg || '#1e3a8a';
  const size = widget.size || 18;
  const radius = widget.radius || 12;
  const id = 'wp_' + Math.random().toString(36).slice(2, 9);

  const baseStyle = `color:${color};background:${bg};font-size:${size}px;border-radius:${radius}px;padding:14px;box-shadow:0 4px 12px #0003;width:100%;font-family:sans-serif;`;

  if (widget.type === 'clock') {
    const opts = JSON.stringify({ format24: cfg.format24, showSeconds: cfg.showSeconds, showDate: cfg.showDate });
    return `<div id="${id}" style="${baseStyle}"><div style="font-weight:700;opacity:.9;margin-bottom:6px">${escapeHtml(widget.name)}</div><div class="big" style="font-size:2em;font-weight:700"></div><div class="small" style="font-size:.85em;opacity:.85"></div></div>
<script>
(function(){
  const el=document.getElementById('${id}');
  const cfg=${opts};
  const tick=()=>{
    const n=new Date();
    const o={hour:'2-digit',minute:'2-digit'};
    if(cfg.showSeconds) o.second='2-digit';
    if(!cfg.format24) o.hour12=true;
    el.querySelector('.big').textContent=n.toLocaleTimeString('it-IT',o);
    if(cfg.showDate) el.querySelector('.small').textContent=n.toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  };
  tick(); setInterval(tick,1000);
})();
</script>`;
  }

  if (widget.type === 'grades') {
    const grades = cfg.grades || [];
    const avg = grades.length ? (grades.reduce((a, g) => a + (g.grade || 0), 0) / grades.length) : 0;
    let rows = grades.map(g => `<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid #ffffff22"><span>${escapeHtml(g.subject)}</span><span>${g.grade}</span></div>`).join('');
    let extra = cfg.showAverage ? `<div style="font-size:.85em;opacity:.85;margin-top:6px">Media: ${avg.toFixed(2)}</div>` : '';
    return `<div style="${baseStyle}"><div style="font-weight:700;opacity:.9;margin-bottom:6px">${escapeHtml(widget.name)}</div>${rows}${extra}</div>`;
  }

  if (widget.type === 'prices') {
    const items = cfg.items || [];
    const rows = items.map(i => `<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid #ffffff22"><span>${escapeHtml(i.name)}</span><span>${i.price} ${escapeHtml(i.currency || '€')}</span></div>`).join('');
    return `<div style="${baseStyle}"><div style="font-weight:700;opacity:.9;margin-bottom:6px">${escapeHtml(widget.name)}</div>${rows}</div>`;
  }

  if (widget.type === 'weather') {
    const cfgStr = JSON.stringify({ city: cfg.city, lat: cfg.lat, lon: cfg.lon, showForecast: cfg.showForecast });
    return `<div id="${id}" style="${baseStyle}"><div style="font-weight:700;opacity:.9;margin-bottom:6px">${escapeHtml(cfg.city)}</div><div class="big" style="font-size:2em;font-weight:700">…</div><div class="small" style="font-size:.85em;opacity:.85"></div></div>
<script>
(function(){
  const el=document.getElementById('${id}');
  const cfg=${cfgStr};
  fetch('https://api.open-meteo.com/v1/forecast?latitude='+cfg.lat+'&longitude='+cfg.lon+'&current=temperature_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto'+(cfg.showForecast?'&forecast_days=4':''))
    .then(r=>r.json()).then(d=>{
      const m={0:'Sereno',1:'Quasi sereno',2:'Parzialmente nuvoloso',3:'Coperto',45:'Nebbia',51:'Pioviggine',61:'Pioggia leggera',63:'Pioggia',65:'Pioggia forte',71:'Neve leggera',73:'Neve',80:'Rovesci',95:'Temporale'};
      el.querySelector('.big').textContent=d.current.temperature_2m+'°C';
      el.querySelector('.small').textContent=(m[d.current.weather_code]||'Meteo')+' · vento '+d.current.wind_speed_10m+' km/h';
    }).catch(()=>{ el.querySelector('.small').textContent='Errore meteo'; });
})();
</script>`;
  }

  if (widget.type === 'reminders') {
    const items = cfg.items || [];
    const rows = items.map(i => `<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid #ffffff22"><span>${escapeHtml(i.text)}</span><span>☐</span></div>`).join('');
    return `<div style="${baseStyle}"><div style="font-weight:700;opacity:.9;margin-bottom:6px">${escapeHtml(widget.name)}</div>${rows}</div>`;
  }

  return `<div style="${baseStyle}">Widget</div>`;
}