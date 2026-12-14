# COP Recubrimientos — Demo UX/UI
Prototipo no oficial, estático, sin backend ni instalación. Tipografías Montserrat, Inter y Bricolage Grotesque cargadas desde Google Fonts (si no hay conexión usa la fuente del sistema). Marcado como noindex para que no aparezca en buscadores. Abrir index.html en un navegador. Para GitHub Pages, subir los archivos de esta carpeta a la raíz de un repositorio nuevo, ir a Settings > Pages > Deploy from a branch > main / (root) > Save.

## Dos marcas
El producto (encabezado, catálogo, fichas, calculadora, cotización) conserva la identidad de COP. La capa de presentación es de Cataliza Lab: barra superior, pantalla de bienvenida y crédito final, con el logo Tubo, la mascota Kata y la paleta crema #FBF6EC, carbón #1D2130, chispa #FF5A2C, menta #1FB58F y arena #EFE3CC. Archivos en `cataliza/` (copiados del repositorio de Cataliza Lab). La bienvenida sale una vez por sesión; para mostrarla siempre, abrir con `?presentacion`. Folio de la propuesta: CL-COP-2026-001.

## Recorrido de presentación
0. Bienvenida de Cataliza Lab con los cuatro puntos a probar; «Entrar a la demo».
1. Inicio: propuesta de valor y muestrario de acabados (Microtex, CHUKUM, Veneziano, Albercop, Concreto aparente, TEXTUCOP); cada muestra abre su producto. Las texturas son ilustraciones propias, no fotos del producto real.
2. Elegir Estucos, buscar Microtex y abrir su detalle (descripción, datos técnicos, características, recomendaciones y ficha PDF).
3. Calculadora: 100 m², rendimiento 25 m² por balde de 32 kg, merma 10% = 5 baldes (estimación).
4. Buscar «alberca» o «impermeable»: la búsqueda también lee descripciones, usos y características.
5. Comparar dos o tres productos del catálogo.
6. Preparar solicitud de cotización (demo, sin envío real).

## Alcance y datos
49 productos del catálogo público: https://www.coprecubrimientos.com/productos. Descripción, presentación, rendimiento, usos, características, observaciones, conservación, almacenaje y enlace a ficha técnica copiados de cada página pública /productos/<id> el 12 dic 2026 (archivo `data.js`). Categorías tal como las publica COP. Correcciones mínimas de captura: comillas sueltas, puntos dobles y «Ressitencia» → «Resistencia». Fotos, logo y portada enlazados al sitio oficial; necesitan conexión y permiso para uso público. Si alguna falla, la tarjeta muestra el nombre del producto.

Calculadora: usa el rendimiento publicado por COP; cuando hay rango toma el valor bajo (estimación conservadora). En productos donde el rendimiento depende de espesor o llana (adhesivos, Marmoltex, Junteador, BASE FLOOR, TEXTUCOP, Redimix Pasta) el usuario escribe el valor. INTERCRIL no tiene ficha técnica publicada.

No hay compras, almacenamiento ni envío de formularios; el botón de WhatsApp es simulado. Todos los datos deben validarse con COP antes de producción. No publicar como sitio oficial sin autorización.
