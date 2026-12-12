'use strict';

const base = 'https://www.coprecubrimientos.com/';
const MAX_COMPARE = 3;
const DATA = window.COP_DATA || [];

// Nombres tal como aparecen en el listado público (coprecubrimientos.com/productos),
// en el orden de sus ids (/productos/1 … /productos/49).
const names = 'BASE FLOOR|Microtex|TOP FLOOR|Concreto aparente|CHUKUM|PLASTERCOP|Estucop Fino|Estucop Fino Flex|Estucop Fino Acrílico|Alisado|Veneziano|Albercop|Marmoltex|TEXTUCOP|Hormicop|REPELLO 3 EN 1|MASILLA FIBRADA|BASE COP FX|REPELLO TÉRMICO|REPELLO IMPERMEABLE|Impermeable de inmersión|Anti Salitre|COPELASTIC MONOCOMPONENTE|Impercop Acrílico|Pega Cerámico|Pega Porcelanato|Piso sobre Piso FLEX|Pega Block|PEGA MARMOL|Junteador impermeable COP|LACA SOLVENTE|BARNIZCOP POLIURETANICO|Cop Silicón base agua|Cop Silicón base solvente|Plasticop|Plastibond|SELLACOP INMERSION|COP antiderrapante|INTERCRIL|Mastercril|ACRILAC 5000H|ACRILPLUS 7000H|COP ESMALTE|TRAFICOP|PINTURA DEPORTIVA|PINTURA ALBERCAS|Redimix Pasta|Redimix en Polvo|COP DURASEAL'.split('|');

// Fotografía de cada producto tal como aparece en el listado oficial, en el mismo orden.
const photos = 'base_floor2.png|microtex2.png|top_floor2.png|concreto_aparente.png|chukum.png|plastercop.png|estucop_fino.png|estucop_fino_flex.png|estucop_fino_acrilico2.png|alisado.png|veneziano2.png|albercop_nuevo.png|marmoltex2.png|textucop_nuevo.png|hormicop_nuevo.png|repello_3en1.png|masilla_fiebrada.png|base_cop_flex_nuevo.png|repello_termico.png|repello_impermeable.png|impermeable_de_inmersion_1.png|anti_salitre_1.png|copelastic_monocomponente.png|impercop_acrilico.png|pega_ceramico.png|pega_porcelanato_1.png|piso_sobre_piso_flex.png|pega_block_1.png|pega_marmol_1.png|juntador_impermeable_cop_nuevo.png|LACA SOLVENTE2.png|barnizcop_poliuretanico.png|cop_silicon_base_agua2.png|cop_silicon_base_solvente2.png|plasticop2.png|plastibond2.png|SELLACOP INMERSION2.png|antiderrapante_cop2.png|INTERCRIL2.png|mastercril2.png|ACRILAC 5000H.png|acrilplus_7000.2.png|cop_esmalte2.png|traficop2.png|pintura_deportiva2.png|pintura_albercas2.png|rendimix_pasta.png|Rendimix_seco_nuevo.png|COP-DURASEAL.jpg'.split('|');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

const products = names.map((name, i) => {
  const d = DATA.find(x => x.id === i + 1) || { fields: {} };
  const f = d.fields || {};
  return {
    id: i + 1,
    name,
    img: photos[i],
    category: d.category ? cap(d.category.toLowerCase()) : 'Otros',
    desc: d.desc ? cap(d.desc) : 'Consulta con un especialista para confirmar la aplicación de este producto.',
    pack: f['Presentación'] || 'Consultar con COP',
    yieldText: f['Rendimiento'] || '',
    uses: f['Usos'] || '',
    features: f['Características'] || '',
    notes: f['Observaciones'] || '',
    shelf: f['Conservación'] || '',
    storage: f['Almacenaje'] || '',
    ficha: d.ficha || null,
    calc: d.calc || null
  };
});

const groups = [...new Set(products.map(p => p.category))];

const $ = s => document.querySelector(s);
const normalize = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const byId = id => products.find(p => p.id === Number(id));
const countIn = c => (c === 'Todos' ? products.length : products.filter(p => p.category === c).length);

let cat = 'Todos';
const selected = new Set();
const dialog = $('#dialog');
const detail = $('#detail');

/* ---------- Aviso no bloqueante ---------- */
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 3000);
}

/* ---------- Catálogo ---------- */
function image(p, lazy) {
  const img = p.img
    ? `<img src="${base}images/${encodeURI(p.img)}" alt="${esc(p.name)}"${lazy ? ' loading="lazy"' : ''} onerror="this.hidden=true">`
    : '';
  return `<div class="product-img"${lazy ? ` data-product="${p.id}"` : ''}>${img}<span class="fallback">COP.<br>${esc(p.name)}</span></div>`;
}

const fichaUrl = p => p.ficha ? base + p.ficha.replace(/^\//, '').split('/').map(encodeURIComponent).join('/') : null;

function renderChips() {
  $('#chips').innerHTML = ['Todos', ...groups]
    .map(c => `<button data-cat="${esc(c)}" class="${cat === c ? 'active' : ''}" aria-pressed="${cat === c}">${esc(c)}<span>${countIn(c)}</span></button>`)
    .join('');
}

const searchText = p => normalize([p.name, p.category, p.desc, p.uses, p.features].join(' '));

function render() {
  renderChips();
  const raw = $('#search').value.trim();
  const q = normalize(raw);
  const list = products.filter(p => (cat === 'Todos' || p.category === cat) && searchText(p).includes(q));

  $('#count').textContent = `${list.length} de ${products.length} productos`;
  $('#products').innerHTML = list.length
    ? list.map(p => `
      <article class="product">
        ${image(p, true)}
        <div class="product-body">
          <small>${esc(p.category)}</small>
          <h3>${esc(p.name)}</h3>
          <p class="product-desc">${esc(p.desc)}</p>
          <p class="product-pack">${esc(p.pack)}</p>
          <button data-product="${p.id}" aria-label="Ver producto ${esc(p.name)}">Ver producto →</button>
          <label><input type="checkbox" data-check="${p.id}" ${selected.has(p.id) ? 'checked' : ''}><span>Comparar</span></label>
        </div>
      </article>`).join('')
    : `<div class="empty"><p>No encontramos coincidencias${q ? ` para «${esc(raw)}»` : ''}.</p><button data-reset>Ver todos los productos</button></div>`;
  updateCompare();
}

function resetFilters() {
  cat = 'Todos';
  $('#search').value = '';
  render();
}

/* ---------- Comparación ---------- */
function updateCompare() {
  const full = selected.size >= MAX_COMPARE;
  document.querySelectorAll('[data-check]').forEach(c => {
    const id = Number(c.dataset.check);
    c.checked = selected.has(id);
    c.disabled = full && !selected.has(id);
  });
  $('#comparebar').hidden = !selected.size;
  $('#selected').textContent = selected.size === 1
    ? `1 de ${MAX_COMPARE} seleccionado · elige al menos uno más`
    : `${selected.size} de ${MAX_COMPARE} productos seleccionados`;
  $('#compare').disabled = selected.size < 2;
}

function compare() {
  const list = products.filter(p => selected.has(p.id));
  const row = (label, fn) => `<tr><th scope="row">${label}</th>${list.map(p => `<td>${fn(p)}</td>`).join('')}</tr>`;
  open(`
    <h2>Compara tus opciones</h2>
    <div class="tablewrap"><table>
      <thead><tr><th scope="col">Característica</th>${list.map(p => `<th scope="col">${esc(p.name)}</th>`).join('')}</tr></thead>
      <tbody>
        ${row('Categoría', p => esc(p.category))}
        ${row('Para qué sirve', p => esc(p.desc))}
        ${row('Presentación', p => esc(p.pack))}
        ${row('Rendimiento', p => esc(p.yieldText || 'Por confirmar'))}
        ${row('Características', p => esc(p.features || '—'))}
        ${row('Ficha técnica', p => fichaUrl(p) ? `<a href="${esc(fichaUrl(p))}" target="_blank" rel="noopener">PDF ↗</a>` : 'Próximamente')}
        ${row('Detalle', p => `<button data-product="${p.id}" aria-label="Ver ${esc(p.name)}">Ver →</button>`)}
      </tbody>
    </table></div>
    <p class="note">Datos tomados del sitio público de COP. Comparación informativa; no implica equivalencia técnica.</p>`, 'Comparación de productos');
}

/* ---------- Diálogo ---------- */
function open(html, label) {
  detail.innerHTML = html;
  dialog.setAttribute('aria-label', label || 'Detalle');
  if (!dialog.open) dialog.showModal();
  document.body.classList.add('locked');
  dialog.scrollTop = 0;
}

/* ---------- Detalle de producto y calculadora ---------- */
const bullets = text => {
  const items = text.split(/\s*[•*]\s*/).map(t => t.trim()).filter(Boolean);
  return items.length > 1 ? `<ul>${items.map(t => `<li>${esc(cap(t))}</li>`).join('')}</ul>` : `<p>${esc(text)}</p>`;
};

function pdp(p) {
  const specs = [['Presentación', p.pack], ['Rendimiento', p.yieldText], ['Conservación', p.shelf], ['Almacenaje', p.storage]]
    .filter(([, v]) => v);
  const tabs = [
    ['Usos', p.uses ? `<p>${esc(p.uses)}</p>` : `<p>${esc(p.desc)}</p>`],
    ['Datos técnicos', `<dl class="specs">${specs.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`],
    ['Características', p.features ? bullets(p.features.replace(/\.\s+/g, '. • ')) : ''],
    ['Recomendaciones', p.notes ? bullets(p.notes) : '']
  ].filter(([, html]) => html);
  const ficha = fichaUrl(p);
  const [rate, unit, units] = p.calc || [null, 'envase', 'envases'];

  open(`
    <div class="pdp">
      ${image(p)}
      <div>
        <span class="eyebrow">${esc(p.category.toUpperCase())}</span>
        <h2>${esc(p.name)}</h2>
        <p class="lead">${esc(p.desc)}</p>
        <div class="facts">
          <div><small>Presentación</small><strong>${esc(p.pack)}</strong></div>
          ${p.yieldText ? `<div><small>Rendimiento</small><strong>${esc(p.yieldText)}</strong></div>` : ''}
        </div>
        <div class="actions">
          <button class="accent" data-quote="${p.id}">Solicitar cotización</button>
          ${ficha ? `<a class="button" href="${esc(ficha)}" target="_blank" rel="noopener">Ficha técnica PDF ↗</a>` : '<button disabled>Ficha técnica próximamente</button>'}
          <button data-share="${p.id}">Compartir</button>
        </div>
      </div>
    </div>
    <div class="tabs" role="tablist" aria-label="Información del producto">
      ${tabs.map(([t], i) => `<button role="tab" id="tab${i}" aria-controls="tabcontent" aria-selected="${i === 0}" data-tab="${i}">${t}</button>`).join('')}
    </div>
    <div id="tabcontent" class="tabcontent" role="tabpanel" aria-labelledby="tab0">${tabs[0][1]}</div>
    <div class="calculator">
      <h3>Calculadora de materiales</h3>
      <div class="fields">
        <label>Superficie (m²)<input id="area" type="number" inputmode="decimal" min="0.01" step="any" value="100"></label>
        <label>Rendimiento (m² por ${esc(unit)})<input id="rate" type="number" inputmode="decimal" min="0.01" step="any" value="${rate || ''}" placeholder="Ver ficha técnica"></label>
        <label>Merma (%)<input id="waste" type="number" inputmode="decimal" min="0" max="100" value="10"></label>
      </div>
      <div class="result" id="result" aria-live="polite"></div>
      <p class="formula" id="formula"></p>
      <p class="note">${p.yieldText ? `Rendimiento publicado por COP: «${esc(p.yieldText)}». ` : ''}${rate ? 'Si hay rango, usamos el valor bajo para no quedarte corto. ' : 'Este producto depende del espesor o la herramienta: escribe el rendimiento que aplique. '}Estimación orientativa; confirma con un asesor de COP antes de comprar.</p>
      <button class="accent" id="calcquote">Cotizar esta cantidad</button>
    </div>`, p.name);

  const inputs = [$('#area'), $('#rate'), $('#waste')];
  const fmt = x => x.toLocaleString('es-MX', { maximumFractionDigits: 2 });
  const label = n => `${n.toLocaleString('es-MX')} ${n === 1 ? unit : units}`;
  const update = () => {
    const [a, r, w] = inputs.map(el => Number(el.value));
    const valid = a > 0 && r > 0 && w >= 0 && w <= 100 && inputs.every(el => el.value !== '' && el.checkValidity());
    const n = valid ? Math.ceil(a * (1 + w / 100) / r) : null;
    $('#result').textContent = n === null
      ? ($('#rate').value === '' ? 'Escribe el rendimiento de la ficha' : 'Revisa los valores')
      : label(n);
    $('#formula').textContent = n === null ? '' : `${fmt(a)} m² + ${fmt(w)}% de merma = ${fmt(a * (1 + w / 100))} m² ÷ ${fmt(r)} m² por ${unit}, redondeado hacia arriba.`;
    $('#calcquote').disabled = n === null;
    return n === null ? null : label(n);
  };
  inputs.forEach(el => el.addEventListener('input', update));
  $('#calcquote').onclick = () => quote(p, update(), Number($('#area').value));

  detail.querySelectorAll('[data-tab]').forEach(b => {
    b.onclick = () => {
      detail.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-selected', x === b));
      const panel = $('#tabcontent');
      panel.innerHTML = tabs[Number(b.dataset.tab)][1];
      panel.setAttribute('aria-labelledby', b.id);
    };
  });
  update();
}

/* ---------- Solicitud de cotización (demo, sin envío) ---------- */
function quote(p, qty, area) {
  const prefill = p ? `${p.name}${qty ? ` — ${qty} (aprox. para ${area.toLocaleString('es-MX')} m²)` : ''}` : '';
  open(`
    <span class="eyebrow">SOLICITUD COMERCIAL</span>
    <h2>Cuéntanos sobre tu proyecto.</h2>
    <p>Un asesor te responde con precio y disponibilidad. <em>Modo demo: no se envían datos.</em></p>
    <form class="quoteform" id="quoteform">
      <label>Nombre<input name="nombre" autocomplete="name" required></label>
      <label>Correo<input name="correo" type="email" autocomplete="email" required></label>
      <label>Ciudad<input name="ciudad" autocomplete="address-level2" placeholder="Ej. Cancún, Mérida"></label>
      <label>Tipo de cliente
        <select name="perfil">
          <option>Constructora / contratista</option>
          <option>Arquitecto / diseñador</option>
          <option>Distribuidor</option>
          <option>Particular</option>
        </select>
      </label>
      <label>Proyecto y productos<textarea name="proyecto" required>${esc(prefill)}</textarea></label>
      <div class="actions">
        <button class="accent">Preparar solicitud</button>
        <button type="button" id="wademo" class="wa">Enviar por WhatsApp</button>
      </div>
    </form>
    <pre id="preview" class="preview" aria-live="polite"></pre>
    <button id="copyquote" hidden>Copiar solicitud</button>`, 'Solicitud de cotización');

  $('#wademo').onclick = () => toast('En la versión final, este botón abre el WhatsApp de ventas con la solicitud ya escrita.');
  $('#quoteform').onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target);
    $('#preview').textContent = `Solicitud preparada (demo, no enviada)\nNombre: ${f.get('nombre')}\nCorreo: ${f.get('correo')}\nCiudad: ${f.get('ciudad') || '—'}\nPerfil: ${f.get('perfil')}\nProyecto: ${f.get('proyecto')}`;
    $('#copyquote').hidden = false;
    $('#copyquote').onclick = e2 => copyText($('#preview').textContent, e2.target, 'Solicitud copiada ✓');
    $('#copyquote').scrollIntoView({ block: 'nearest' });
  };
}

/* ---------- Inicio y eventos ---------- */
$('#solutions').innerHTML = groups
  .map((c, i) => `<button class="solution" data-cat="${c}" data-jump><small>0${i + 1} · ${countIn(c)} PRODUCTOS</small><strong>${c} →</strong></button>`)
  .join('') + `<button class="solution all" data-cat="Todos" data-jump><small>CATÁLOGO COMPLETO</small><strong>Ver los ${products.length} productos →</strong></button>`;

$('#search').addEventListener('input', render);
$('#search').addEventListener('keydown', e => {
  if (e.key === 'Escape' && e.target.value) { e.target.value = ''; render(); }
});
$('#clear').onclick = () => { selected.clear(); updateCompare(); };
$('#compare').onclick = compare;
const productHash = /^#producto-(\d+)$/;
let routed = false;

// Cada producto tiene su propio enlace (#producto-N) para poder compartirlo
function openProduct(id) {
  if (location.hash === '#producto-' + id) pdp(byId(id));
  else location.hash = 'producto-' + id;
}
function route() {
  const m = location.hash.match(productHash);
  const p = m && byId(m[1]);
  if (p) { routed = true; pdp(p); }
  else if (routed && dialog.open) dialog.close(); // botón atrás del navegador
}
function afterClose() {
  document.body.classList.remove('locked');
  routed = false;
  if (productHash.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
}
const closeDialog = () => { dialog.close(); afterClose(); };
$('#close').onclick = closeDialog;
// Cubre también el cierre con la tecla Escape
dialog.addEventListener('close', afterClose);
window.addEventListener('hashchange', route);

async function copyText(text, btn, done) {
  const label = btn.textContent;
  try { await navigator.clipboard.writeText(text); btn.textContent = done; }
  catch { btn.textContent = 'No se pudo copiar'; }
  setTimeout(() => { btn.textContent = label; }, 2000);
}
async function share(p, btn) {
  const url = location.origin + location.pathname + '#producto-' + p.id;
  if (navigator.share) {
    try { await navigator.share({ title: `${p.name} | COP — Demo`, url }); } catch { /* cancelado */ }
  } else copyText(url, btn, 'Enlace copiado ✓');
}
// Clic fuera del contenido (sobre el fondo) cierra el diálogo
dialog.addEventListener('click', e => { if (e.target === dialog) closeDialog(); });

document.addEventListener('click', e => {
  const el = e.target.closest('[data-cat],[data-product],[data-quote],[data-reset],[data-share]');
  if (!el) return;
  if (el.hasAttribute('data-reset')) return resetFilters();
  if (el.hasAttribute('data-cat')) {
    cat = el.dataset.cat;
    if (el.hasAttribute('data-jump')) $('#search').value = '';
    render();
    if (el.hasAttribute('data-jump')) $('#catalogo').scrollIntoView();
    return;
  }
  if (el.dataset.share) return share(byId(el.dataset.share), el);
  if (el.dataset.product) return openProduct(el.dataset.product);
  if (el.hasAttribute('data-quote')) quote(el.dataset.quote ? byId(el.dataset.quote) : null);
});

document.addEventListener('change', e => {
  if (!e.target.matches('[data-check]')) return;
  const id = Number(e.target.dataset.check);
  if (e.target.checked) {
    if (selected.size >= MAX_COMPARE) {
      e.target.checked = false;
      toast(`Puedes comparar hasta ${MAX_COMPARE} productos.`);
      return;
    }
    selected.add(id);
    if (selected.size === MAX_COMPARE) toast('Selección completa: ya puedes comparar.');
  } else {
    selected.delete(id);
  }
  updateCompare();
});

render();
route();
