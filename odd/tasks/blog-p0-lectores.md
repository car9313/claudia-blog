# Blog con lectores (P0)

Rama `feat/blog-p0-lectores`, apilada sobre `feat/rediseno-papel-y-tinta` (PR #16) porque el rediseño
todavía no está mergeado y estas superficies usan sus tokens y su navbar.

Objetivo: convertir el blog de "índice cronológico de 14 posts" en un blog con identidad de autora,
agrupación con sentido y una razón para volver. Es la fase P0 del análisis de blogs de referencia
(Comeau, overreacted, Julia Evans, Lee Robinson, Maggie Appleton): chrome mínimo, agrupación, puerta de
regreso, identidad e entrada curada.

## Specs

S1. El footer no puede apuntar a plataformas peladas. Hoy `components/Footer.tsx:11-13` enlaza
`https://github.com`, `https://twitter.com` y `https://linkedin.com` — un lector que hace clic termina
en la home de GitHub. Decisión de la autora: **"GitHub + RSS solamente"**. El único perfil publicado es
`https://github.com/car9313` (confirmado por el remoto `car9313/claudia-blog`) y el feed `/rss.xml`.
No se publica ningún otro perfil y no queda ninguna URL de plataforma sin perfil.

S2. Existe una página `/sobre-mi`, alcanzable desde el navbar y desde el footer, que dice qué sabe
hacer la autora. Decisión de la autora: **"Solo lo profesional, sin nombrar empresa"**. Contenido
permitido: cinco años desarrollando Angular empresarial, landings React en producción y trabajo con IA
aplicada; el español como idioma en que escribe. Contenido prohibido: nombres de empresas (Datys, TAWA,
Axentra), nombres de clientes o productos internos, país o ciudad de residencia, y cualquier dato
personal. La página no es un CV: es la identidad de autora del blog.

S3. Las series que ya existen en el contenido se pueden declarar en el frontmatter y se ven.
Las tres series latentes: `SafeImage` (cuatro posts), `Optimización de rendimiento` (tres, incluido el
de 2024) e `Intersection Observer / Infinite Scroll` (dos). Un post con serie muestra "Parte N de M"
en la cabecera del artículo y navegación anterior/siguiente **dentro de la serie**; el índice muestra
el nombre de la serie en la fila del post. Un post sin serie se comporta exactamente como hoy.

S4. El índice tiene una entrada curada, "Empezá acá", con cinco posts elegidos a mano, para el lector
que llega por primera vez y no puede leer un archivo cronológico de dos volcados de fechas.

S5. El lector que termina un artículo encuentra la puerta de regreso: RSS y GitHub al final del
artículo, y el RSS vuelve al navbar. Sin popups, sin newsletter, sin contador de suscriptores.

S6. Micro-interacciones mínimas y funcionales, exactamente las siete aprobadas: subrayado del enlace
que se dibuja al hover, fila del índice que muestra destino al hover, hairlines de anterior/siguiente
que se estiran hacia el destino, botón de copiar con confirmación en el propio botón, marca del filtro
activo que se desliza, lámina con fade de 200 ms al cargar y toggle de tema. Reglas: CSS puro para las
que no necesitan estado, ≤150 ms (200 ms la lámina), solo `transform` y `opacity`, sin dependencias
nuevas, sin layout shift. `prefers-reduced-motion` se respeta de forma **global**, no por componente.
Enmienda de T9: la amplitud anterior era imperceptible (150 ms sobre un filete de 2 px no se ve), así
que los tiempos y los trazos suben —560 ms la lámina con un asentamiento vertical de 10 px, 220 ms
los filetes de anterior/siguiente a 3 px, 200 ms la marca del filtro a 3 px y 180 ms el subrayado a
2 px— y se admite `color`/`background-color` como propiedad animada (tinte de tinta al 3 % en la
tarjeta y transición de tema de 220 ms); nada de degradados, sombras, escalado de contenido ni
efectos de scroll.

S7. Una pieza con carácter, elegida por la autora: la lámina del artículo se revela como una página
impresa al entrar. Debe respetar `prefers-reduced-motion` (sin movimiento, solo el estado final) y no
puede retrasar la lectura del texto.

S8. Higiene: el `date` sin comillas de `content/posts/safe-image-annotated-code.md` se comilla (es el
caso que `AGENTS.md` documenta como inválido). No se reescribe ningún otro contenido ni ningún slug.
Toda la copia visible del sitio queda en español.

## Tasks

| ID | Specs | Ruta | Commit |
| --- | --- | --- | --- |
| T1 | S1 | inline | `6eb5199` |
| T2 | S2 | inline | `9c0000c` |
| T3 | S3 | inline | `d9e38cb` |
| T4 | S4 | inline | `a7150b3` |
| T5 | S5 S6 S7 | inline | `3280b39` |
| T6 | S8 | no aplica (ver L6) | — |
| T7 | verificación | inline | ver L7 |
| T8 | S6 S7 (diagnóstico) | delegado: `app/animaciones/page.tsx`, `app/animaciones/page.test.tsx`, `components/motion-probe.tsx`, `app/globals.css` | pendiente |
| T9 | S6 S7 (amplitud y repetición) | delegado: `app/globals.css`, `components/post-index.tsx`, `components/post-index.test.tsx`, `app/animaciones/page.tsx`, `app/animaciones/page.test.tsx`, `app/animaciones/animation-demo.tsx`, `app/animaciones/animation-demo.test.tsx` | pendiente |
| T10 | S2 (navegación de secciones en mobile) | delegado: `components/mobile-bottom-nav.tsx`, `components/mobile-bottom-nav.test.tsx`, `components/Navbar.tsx`, `components/Footer.tsx`, `components/hero.tsx`, `components/post-index.tsx` | pendiente |

## Log

L1. Pedido de la autora, verbatim: «por que ocurrio esto el buscador web devolvió 403 , vamos a seguir tu plan para que sepas mas sobre mi 'C:\Users\claudia.alfonso\Downloads\Lo_que_se_de_Claudia.md' que opinas de agregar micro iteracciones con animaciones , o agregar animaciones»

L2. Decisiones de la autora, verbatim: «GitHub + RSS solamente»; «Solo lo profesional, sin nombrar empresa»; «Mínima + una pieza con carácter».

L3. Diagnóstico del 403, con evidencia: `C:\Users\claudia.alfonso\.gentle-shell\agent\web-search.json` no existe y `EXA_API_KEY`, `GEMINI_API_KEY`, `BRAVE_API_KEY`, `PERPLEXITY_API_KEY`, `TINYFISH_API_KEY` están ausentes del entorno. El proveedor `auto` usó Exa sin credencial, que responde con un desafío de Cloudflare (el HTML del error). `fetch_content` funciona sin clave y fue la vía usada. Arreglo ofrecido, pendiente de autorización porque escribe fuera del proyecto: crear el config con el fallback de Jina Reader habilitado.

L4. Base del análisis de blogs de referencia: homepages leídas de joshwcomeau.com, overreacted.io, jvns.ca, leerob.com y maggieappleton.com; simonwillison.net abortó por timeout. Patrón observado: chrome mínimo, agrupación con sentido, puerta de regreso, identidad de autora, entrada curada. Ninguno de los cinco usa tags-como-funcionalidad.

L5. Deuda detectada en el contenido y diferida hasta que la autora decida: 30 tags sin rutas y con idiomas mezclados (`imagenes`/`image`, `guia`/`explanation`); cuatro títulos que son notas privadas; "Búsquedas seguras en Next.js:Control" sin espacio tras los dos puntos; el post meta sobre Markdown del blog ocupa lugar en el índice público.

L6. Corrección de un diagnóstico propio: S8 daba por hecho un `date` sin comillas en `safe-image-annotated-code.md`. No existe. La lista con que armé ese diagnóstico salió de un `paste - -` que desalineó columnas y atribuyó al frontmatter una línea que está dentro de un bloque de código. Verificado con `awk` sobre las 12 primeras líneas de cada post: las 14 fechas están comilladas. La única línea `date: 2026-01-08` sin comillas vive en `content/posts/por-que-las-fechas-rompen-la-hidratacion.md:31`, dentro de un fence ```markdown que ilustra exactamente el bug: no se toca. S8 queda como no aplicable y `content/posts/` no se reescribió.

L7. Verificación de P0: 163 tests en 16 archivos, `tsc --noEmit` y `eslint` limpios, `next build` con los 14 posts prerenderizados. Tests nuevos: `components/footer.test.tsx`, `app/sobre-mi/page.test.tsx`, `lib/series.test.ts`, `lib/start-here.test.ts`, más dos casos de serie en `components/post-index.test.tsx`.

L8. La rama sale de `feat/rediseno-papel-y-tinta`, no de `dev`: el PR #16 todavía no está mergeado y estas superficies usan sus tokens y su navbar. Cuando #16 entre, el PR de esta rama se re-apunta a `dev`.

L9. La autora reporta que no ve las animaciones. Evidencia recogida: las reglas sí viajan al build de producción (`.next/static/chunks/9e084958a0b99007.css` contiene `.plate{animation:.42s cubic-bezier(.22,.61,.36,1) both plate-reveal}`, `.edge-link:after`, `.filter-ink:after` y `.link-ink` correctamente compiladas). Tres causas reales, en orden de probabilidad: (a) de las cuatro interacciones, tres son solo al hover y una ocurre una vez al cargar durante 420 ms; (b) los tres previews de Vercel responden `302` por protección de deployment, así que si abrió la URL sin sesión vio la pantalla de login de Vercel y no el sitio; (c) si Windows tiene desactivados los efectos de animación, el bloque global de `prefers-reduced-motion` apaga todo, que es el comportamiento buscado.

L10. Riesgo encontrado al revisar el CSS compilado: `.plate` usa `animation-fill-mode: both`, así que si la animación no arranca (pestaña en segundo plano, política del navegador) el encabezado del artículo queda con `opacity:0`. T8 lo corrige: el estado base tiene que ser el final visible.

L11. T8 entregó: `.plate` sin fill mode (estado base = final visible, 420 ms y la misma curva, comentario en el CSS que explica por qué no es `both`, override de `prefers-reduced-motion` intacto); `/animaciones` en `app/animaciones/page.tsx` como página de demostración interna con `robots: { index: false, follow: false }` y sin enlaces hacia ella desde el sitio, con las cuatro interacciones reales (`.plate`, `.edge-link--prev`/`--next`, `.filter-ink` con `aria-current="page"`, `.link-ink`); `components/motion-probe.tsx` como sonda `'use client'` SSR-segura que muestra `Comprobando…` hasta el efecto y después `Movimiento reducido: sí|no` más el valor crudo de `(prefers-reduced-motion: reduce)`, con listener y limpieza; y `app/animaciones/page.test.tsx` con `renderToStaticMarkup` en Node (metadata noindex/nofollow, las cinco clases demo, el placeholder del servidor y que la sonda no rompa el render).

L12. La autora reporta que no ve las interacciones; el padre verificó que no es un bug (el HTML prerenderizado trae `class="plate ..."` y las dos `edge-link`, el chunk CSS de esa página contiene las cuatro reglas y su sistema no pide movimiento reducido): el problema es la amplitud. T9 sube el movimiento a 560 ms con asentamiento de 10 px (`.plate`), 220 ms con filete de 3 px, tinte de tinta al 3 % y desplazamiento de 4 px del destino (`.edge-link`), 200 ms con filete de 3 px (`.filter-ink`) y 180 ms con subrayado de 2 px (`.link-ink`), suma una flecha decorativa al hover de la fila del índice y una transición de tema de 220 ms, y `/animaciones` gana «Repetir» (remonta la demo) y «Mostrar estado» (congela el hover) para que pueda verlas sin cazarlas.

L13. El patrón móvil del portafolio de la autora no es una hamburguesa sino una barra inferior fija; T10 se queda con su geometría y la adapta al papel y tinta: barra `fixed bottom-0 z-40 md:hidden` (bajo el masthead `z-50`) con `bg-background` sólido, `border-t border-border` y `pb-[env(safe-area-inset-bottom)]`; un único indicador absoluto de `100/count` % de ancho con `translateX(index*100%)` a 300 ms `cubic-bezier(0.16,1,0.3,1)` y `motion-reduce:transition-none`, dibujado como filete de tinta de 2px (`bg-foreground`) en vez del círculo flotante; tres celdas en `gridTemplateColumns: repeat(count, minmax(0,1fr))` con `<Link>` de `next/link`, icono lucide `size-5` y etiqueta mono de 11px, `aria-current="page"` y tinta plena en la activa, `text-muted-foreground` en las demás. No se trajeron el violeta del portafolio, el `shadow-lg`/`ring-4`, el `backdrop-blur-md` ni la píldora redondeada; tampoco es una de las siete micro-interacciones aprobadas en S6. El header debajo de `md` queda en wordmark + buscador + toggle (los tres enlaces pasan a `hidden md:inline`), el footer reserva `calc(3.5rem+env(safe-area-inset-bottom))`, el h1 del hero baja a `text-4xl` y el índice pasa a `grid-cols-[2.5rem_1fr]` con categoría, fecha y tiempo de lectura en la segunda columna.
