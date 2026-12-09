'use strict';

const base = 'https://www.coprecubrimientos.com/';
const MAX_COMPARE = 3;

// Agrupaciones orientativas para la demo; el orden sigue el catálogo público
// (el id de cada producto coincide con /productos/<id> del sitio original).
const groups = [
  ['Estucos', 'BASE FLOOR|Microtex|TOP FLOOR|Concreto aparente|CHUKUM|PLASTERCOP|Estucop Fino|Estucop Fino Flex|Estucop Fino Acrílico|Alisado|Veneziano'],
  ['Recubrimientos decorativos', 'Albercop|Marmoltex|TEXTUCOP|Hormicop'],
  ['Repellos', 'REPELLO 3 EN 1|MASILLA FIBRADA|BASE COP FX|REPELLO TÉRMICO|REPELLO IMPERMEABLE'],
  ['Impermeabilizantes', 'Impermeable de inmersión|Anti Salitre|COPELASTIC MONOCOMPONENTE|Impercop Acrílico'],
  ['Adhesivos', 'Pega Cerámico|Pega Porcelanato|Piso sobre Piso FLEX|Pega Block|PEGA MARMOL|Junteador impermeable COP'],
  ['Selladores y barnices', 'LACA SOLVENTE|BARNIZCOP POLIURETANICO|Cop Silicón base agua|Cop Silicón base solvente|Plasticop|Plastibond|SELLACOP INMERSION|COP antiderrapante'],
  ['Pinturas y masillas', 'INTERCRIL|Mastercril|ACRILAC 5000H|ACRILPLUS 7000H|COP ESMALTE|TRAFICOP|PINTURA DEPORTIVA|PINTURA ALBERCAS|Redimix Pasta|Redimix en Polvo|COP DURASEAL']
];

// Fotografía de cada producto tal como aparece en el listado oficial
// (coprecubrimientos.com/productos), en el mismo orden que los ids.
const photos = 'base_floor2.png|microtex2.png|top_floor2.png|concreto_aparente.png|chukum.png|plastercop.png|estucop_fino.png|estucop_fino_flex.png|estucop_fino_acrilico2.png|alisado.png|veneziano2.png|albercop_nuevo.png|marmoltex2.png|textucop_nuevo.png|hormicop_nuevo.png|repello_3en1.png|masilla_fiebrada.png|base_cop_flex_nuevo.png|repello_termico.png|repello_impermeable.png|impermeable_de_inmersion_1.png|anti_salitre_1.png|copelastic_monocomponente.png|impercop_acrilico.png|pega_ceramico.png|pega_porcelanato_1.png|piso_sobre_piso_flex.png|pega_block_1.png|pega_marmol_1.png|juntador_impermeable_cop_nuevo.png|LACA SOLVENTE2.png|barnizcop_poliuretanico.png|cop_silicon_base_agua2.png|cop_silicon_base_solvente2.png|plasticop2.png|plastibond2.png|SELLACOP INMERSION2.png|antiderrapante_cop2.png|INTERCRIL2.png|mastercril2.png|ACRILAC 5000H.png|acrilplus_7000.2.png|cop_esmalte2.png|traficop2.png|pintura_deportiva2.png|pintura_albercas2.png|rendimix_pasta.png|Rendimix_seco_nuevo.png|COP-DURASEAL.jpg'.split('|');

// Solo datos comprobados: [imagen (sin uso; ver photos), presentación, rendimiento m²/envase, descripción]
const verified = {
  'Microtex': ['microtex.png', '32 kg según catálogo (envase web muestra 37 kg)', 20, 'Acabado para pisos y muros; rendimiento de catálogo a 3 mm.'],
  'CHUKUM': ['chukum.png', '20 kg', null, 'Acabado de inspiración maya para muros interiores y exteriores.'],
  'REPELLO TÉRMICO': ['repello_termico.png', '20 kg', null, 'Mortero para proyectos con necesidades de aislamiento térmico.'],
  'Impercop Acrílico': ['impercop_acrilico.png', '19 L', null, 'Solución de impermeabilización.'],
  'Pega Cerámico': ['pega_ceramico.png', '20 kg', null, 'Adhesivo para cerámica en pisos y paredes interiores.'],
  'BASE FLOOR': [null, '20 kg', 5, 'Base para nivelar superficies antes del acabado.'],
  'TOP FLOOR': [null, '20 kg', 7, 'Acabado cementicio para pisos y muros.']
};

const products = groups
  .flatMap(([category, names]) => names.split('|').map(name => ({ name, category })))
  .map((p, i) => {
    const v = verified[p.name] || [];
    return {
      ...p,
      id: i + 1,
      img: photos[i],
      pack: v[1] || 'Consultar fabricante',
      rate: v[2] || null,
      desc: v[3] || 'Consulta con un especialista para confirmar la aplicación y especificaciones de este producto.'
    };
  });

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
    ? `<img src="${base}images/${encodeURI(p.img)}" alt="${p.name}"${lazy ? ' loading="lazy"' : ''} onerror="this.hidden=true">`
    : '';
  return `<div class="product-img"${lazy ? ` data-product="${p.id}"` : ''}>${img}<span class="fallback">COP.<br>${p.name}</span></div>`;
}

function renderChips() {
  $('#chips').innerHTML = ['Todos', ...groups.map(g => g[0])]
    .map(c => `<button data-cat="${c}" class="${cat === c ? 'active' : ''}" aria-pressed="${cat === c}">${c}<span>${countIn(c)}</span></button>`)
    .join('');
}

function render() {
  renderChips();
  const q = normalize($('#search').value.trim());
  const list = products.filter(p => (cat === 'Todos' || p.category === cat) && normalize(p.name + ' ' + p.category + ' ' + (verified[p.name] ? p.desc : '')).includes(q));

  $('#count').textContent = `${list.length} de ${products.length} productos`;
  $('#products').innerHTML = list.length
    ? list.map(p => `
      <article class="product">
        ${image(p, true)}
        <div class="product-body">
          <small>${p.category}</small>
          <h3>${p.name}</h3>
          <button data-product="${p.id}" aria-label="Ver producto ${p.name}">Ver producto →</button>
          <label><input type="checkbox" data-check="${p.id}" ${selected.has(p.id) ? 'checked' : ''}><span>Comparar</span></label>
        </div>
      </article>`).join('')
    : `<div class="empty"><p>No encontramos coincidencias${q ? ` para «${$('#search').value.trim().replace(/[<>&]/g, '')}»` : ''}.</p><button data-reset>Ver todos los productos</button></div>`;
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
  const row = (label, key) => `<tr><th scope="row">${label}</th>${list.map(p => `<td>${p[key]}</td>`).join('')}</tr>`;
  open(`
    <h2>Compara tus opciones</h2>
    <div class="tablewrap"><table>
      <thead><tr><th scope="col">Característica</th>${list.map(p => `<th scope="col">${p.name}</th>`).join('')}</tr></thead>
      <tbody>
        ${row('Categoría', 'category')}
        ${row('Presentación', 'pack')}
        ${row('Uso orientativo', 'desc')}
        <tr><th scope="row">Rendimiento (m²/envase)</th>${list.map(p => `<td>${p.rate || 'Por confirmar'}</td>`).join('')}</tr>
        <tr><th scope="row">Detalle</th>${list.map(p => `<td><button data-product="${p.id}" aria-label="Ver ${p.name}">Ver →</button></td>`).join('')}</tr>
      </tbody>
    </table></div>
    <p class="note">Comparación informativa; no implica equivalencia técnica.</p>`, 'Comparación de productos');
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
function pdp(p) {
  const tabs = [
    ['Aplicaciones', p.desc],
    ['Datos técnicos', `Presentación: ${p.pack}. Rendimiento: ${p.rate ? p.rate + ' m²/envase (referencia de catálogo)' : 'por confirmar en ficha oficial'}.`],
    ['Instalación', 'Consultar la guía oficial y las indicaciones de preparación, aplicación y curado antes de instalar.']
  ];
  const microtexNote = p.name === 'Microtex'
    ? ' El catálogo indica 32 kg, pero la imagen del sitio muestra 37 kg; confirmar presentación vigente.'
    : '';

  open(`
    <div class="pdp">
      ${image(p)}
      <div>
        <span class="eyebrow">${p.category.toUpperCase()}</span>
        <h2>${p.name}</h2>
        <p><strong>Presentación:</strong> ${p.pack}</p>
        <div class="actions">
          <button class="accent" data-quote="${p.id}">Solicitar cotización</button>
          <a class="button" href="${base}productos/${p.id}" target="_blank" rel="noopener">Ficha oficial ↗</a>
          <button data-share="${p.id}">Compartir</button>
        </div>
      </div>
    </div>
    <div class="tabs" role="tablist" aria-label="Información del producto">
      ${tabs.map(([t], i) => `<button role="tab" id="tab${i}" aria-controls="tabcontent" aria-selected="${i === 0}" data-tab="${i}">${t}</button>`).join('')}
    </div>
    <div id="tabcontent" role="tabpanel" aria-labelledby="tab0">${tabs[0][1]}</div>
    <div class="calculator">
      <h3>Calculadora de materiales</h3>
      <div class="fields">
        <label>Superficie (m²)<input id="area" type="number" inputmode="decimal" min="0.01" step="any" value="100"></label>
        <label>Rendimiento (m²/envase)<input id="rate" type="number" inputmode="decimal" min="0.01" step="any" value="${p.rate || ''}" placeholder="Consultar ficha"></label>
        <label>Merma (%)<input id="waste" type="number" inputmode="decimal" min="0" max="100" value="10"></label>
      </div>
      <div class="result" id="result" aria-live="polite"></div>
      <p class="formula" id="formula"></p>
      <p class="note">Estimación orientativa. Valida espesor, presentación y rendimiento con COP antes de comprar.${microtexNote}</p>
      <button class="accent" id="calcquote">Cotizar esta cantidad</button>
    </div>`, p.name);

  const inputs = [$('#area'), $('#rate'), $('#waste')];
  const update = () => {
    const [a, r, w] = inputs.map(el => Number(el.value));
    const valid = a > 0 && r > 0 && w >= 0 && w <= 100 && inputs.every(el => el.value !== '' && el.checkValidity());
    const n = valid ? Math.ceil(a * (1 + w / 100) / r) : null;
    const fmt = x => x.toLocaleString('es-MX', { maximumFractionDigits: 2 });
    $('#result').textContent = n === null
      ? ($('#rate').value === '' ? 'Introduce el rendimiento de la ficha' : 'Revisa los valores')
      : `${n.toLocaleString('es-MX')} ${n === 1 ? 'unidad estimada' : 'unidades estimadas'}`;
    $('#formula').textContent = n === null ? '' : `${fmt(a)} m² + ${fmt(w)}% de merma = ${fmt(a * (1 + w / 100))} m² ÷ ${fmt(r)} m²/envase, redondeado hacia arriba.`;
    $('#calcquote').disabled = n === null;
    return n;
  };
  inputs.forEach(el => el.addEventListener('input', update));
  $('#calcquote').onclick = () => quote(p, update());

  detail.querySelectorAll('[data-tab]').forEach(b => {
    b.onclick = () => {
      detail.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-selected', x === b));
      const panel = $('#tabcontent');
      panel.textContent = tabs[Number(b.dataset.tab)][1];
      panel.setAttribute('aria-labelledby', b.id);
    };
  });
  update();
}

/* ---------- Solicitud de cotización (demo, sin envío) ---------- */
function quote(p, n) {
  const prefill = p ? `${p.name}${n ? ' — ' + n + (n === 1 ? ' unidad estimada' : ' unidades estimadas') : ''}` : '';
  open(`
    <span class="eyebrow">SOLICITUD COMERCIAL</span>
    <h2>Cuéntanos sobre tu proyecto.</h2>
    <p>Modo demo: prepara una solicitud local; no envía datos automáticamente.</p>
    <form class="quoteform" id="quoteform">
      <label>Nombre<input name="nombre" autocomplete="name" required></label>
      <label>Correo<input name="correo" type="email" autocomplete="email" required></label>
      <label>Proyecto<textarea name="proyecto" required>${prefill}</textarea></label>
      <button class="accent">Preparar solicitud de demostración</button>
    </form>
    <pre id="preview" class="preview" aria-live="polite"></pre>
    <button id="copyquote" hidden>Copiar solicitud</button>`, 'Solicitud de cotización');

  $('#quoteform').onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target);
    $('#preview').textContent = `Solicitud preparada (no enviada)\nNombre: ${f.get('nombre')}\nCorreo: ${f.get('correo')}\nProyecto: ${f.get('proyecto')}`;
    $('#copyquote').hidden = false;
    $('#copyquote').onclick = e2 => copyText($('#preview').textContent, e2.target, 'Solicitud copiada ✓');
    $('#copyquote').scrollIntoView({ block: 'nearest' });
  };
}

/* ---------- Inicio y eventos ---------- */
$('#solutions').innerHTML = groups
  .map(([c], i) => `<button class="solution" data-cat="${c}" data-jump><small>0${i + 1} · ${countIn(c)} PRODUCTOS</small><strong>${c} →</strong></button>`)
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
