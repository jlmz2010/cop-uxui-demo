// Capa de presentación de Cataliza Lab: pantalla de bienvenida de la propuesta.
// Se muestra una vez por sesión (no al abrir el enlace directo de un producto).
(() => {
  const intro = document.getElementById('cl-intro');
  if (!intro || !intro.showModal) return;
  const KEY = 'cl-intro-vista';
  const open = () => {
    if (intro.open) return;
    intro.showModal();
    document.body.classList.add('locked');
    intro.querySelector('[data-intro-close]').focus();
  };
  const close = () => { if (intro.open) intro.close(); };
  intro.addEventListener('close', () => {
    document.body.classList.remove('locked');
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
  });
  intro.addEventListener('click', e => {
    if (e.target === intro || e.target.closest('[data-intro-close]')) close();
  });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-intro]')) { e.preventDefault(); open(); }
  });
  let vista = false;
  try { vista = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  const params = new URLSearchParams(location.search);
  if (params.has('presentacion') || (!vista && !/^#producto-/.test(location.hash))) open();
})();
