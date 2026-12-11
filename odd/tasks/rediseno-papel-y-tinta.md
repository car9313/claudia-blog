# Rediseño "Papel y tinta"

Rediseño integral del sitio (Next.js 16 / React 19 / Tailwind 4) hacia la dirección 01 del canvas —identidad editorial en papel cálido, tinta y un acento bermellón— y corrección de los defectos P0 que tocan los mismos archivos.
Referencia visual: `design/rediseno-sitio/01-papel-y-tinta.html`. Sistema actual capturado en `design/system.md`.

## Specs

S1. Dirección visual elegida: la opción `01 · Papel y tinta` ("01 · Papel y tinta"), con el tradeoff declarado: "Serif editorial, papel y tinta, índice numerado. La más sobria y la que más se aleja del pastel actual."

S2. Alcance del rediseño: "Todo el sitio" — home, listado, filtro de categorías, página de artículo, navbar y footer como un sistema.

S3. Diagnóstico del autor del sitio, verbatim: "Muy colorido / pastel", "Se ve genérico de template", "No sé, quiero ver opciones". Las tres describen el estado que la implementación debe dejar atrás.

S4. Alcance de implementación aprobado, verbatim: "Implementar 01 + arreglos P0" — "Tokens, navbar, hero, índice, artículo y footer de 01, corrigiendo los P0 que tocan los mismos archivos (prose, h1 duplicado, contenedores, tema, prev/next)."

S5. Fuera de alcance, por decisión posterior: imágenes nuevas (lámina destacada, figuras con epígrafe, sello de categoría), TOC con scroll-spy, progreso de lectura, filtro en URL, rutas de tags y búsqueda con atajos. Pertenecen a P1/P2 y no entran en esta feature.

S6. Un solo `h1` por artículo. Hoy los 14 posts arrancan el cuerpo con `# Título` y la página ya renderiza su propio `h1`: título duplicado y dos `h1`. Se resuelve en el pipeline de Markdown, sin reescribir `content/posts/*.md`.

S7. Medida de lectura: el cuerpo del artículo queda entre 62 y 70 caracteres por línea (`ch`), no `max-width: none`.

S8. Jerarquía por tamaño y peso, no por color: se elimina el degradado de tres colores del `h1` del prose y el color de `h3`/`h4`; el acento bermellón se reserva para enlaces, marcas activas y énfasis puntual.

S9. Un solo sistema de anchos: página de artículo medida y listado comparten el mismo tope de contenedor, y el navbar deja de ser full-bleed sin límite.

S10. Cero colores fuera de token: `slate-*`, `purple-*`, `blue-*`, `pink-*` y las sombras crudas salen de los componentes que los usan; el fondo animado con orbes (`animate-blob`, keyframes inexistentes) se elimina, porque la identidad es papel plano.

S11. Tema: claro por defecto, y el oscuro es "papel nocturno" (tinta cálida sobre gris cálido), no el slate violeta actual. Se conserva `enableSystem` como elección del visitante.

S12. Skip link real: "Saltar al contenido" visible al foco, apuntando al `main`.

S13. `--sky` se elimina si no se usa en ningún componente (hoy no está mapeado y no hay `bg-sky`).

S14. Restricciones del repo que aplican: `pnpm` como gestor, tests en Vitest junto al código, los tests nunca escriben en `content/posts/`, rama desde `dev`, Conventional Commits, y `content/posts/*.md` no se reescribe (salvo frontmatter inválido).

## Tasks

| ID | Specs | Ruta | Commit |
| --- | --- | --- | --- |
| T1 | S7 S8 S10 S11 S12 S13 | inline | `feat(theme): adopt paper-and-ink tokens and readable prose measure` |
| T2 | S6 | inline | `fix(markdown): render one h1 per article by demoting the body title` |
| T3 | S1 S9 | inline | `feat(layout): replace navbar and footer with masthead and colophon` |
| T4 | S1 | inline | `feat(home): rebuild hero and section headings for the editorial direction` |
| T5 | S1 S9 S10 | inline | `feat(posts): turn the post grid into a numbered editorial index` |
| T6 | S1 S9 S10 | inline | `feat(article): restyle the reading page and its adjacent navigation` |
| T7 | S2 S4 | inline | verificación completa: `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm build` |

## Log

L1. «tienes alguna herramienta para analizar el diseno frontend ?»

L2. «me gustaria redisenar el sitio»

L3. Respuestas al cuestionario de brief: alcance = "Todo el sitio"; diagnóstico = "Muy colorido / pastel", "Se ve genérico de template", "No sé, quiero ver opciones".

L4. «tienes acceso a todo» — no hay restricción de acceso; el bloqueo era un aborto de herramienta, no permisos.

L5. «crees que a esa idea se debe agregar imagenes ? como se puede mejorar la experiencia del blog ?» — respondido con análisis. Evidencia medida en esa respuesta: 14 de 14 posts tienen `h1` duplicado en el cuerpo; `public/images/posts/` está vacío; `.prose { max-width: none }`.

L6. Dirección elegida: `01 · Papel y tinta`.

L7. Alcance aprobado: `Implementar 01 + arreglos P0`. Imágenes y P1/P2 quedan fuera (S5).

L8. Artefactos de diseño creados antes de esta feature: `design/system.md`, `design/system.html`, `design/rediseno-sitio/{01-papel-y-tinta,02-consola,03-bloque-de-color}.html`, `design/rediseno-sitio/design.json`. Los artboards son alternativas; el elegido es el 01. Sin `feature` en el manifiesto porque la feature se abrió después.

L9. Riesgo declarado al abrir la feature: tocar `app/globals.css` y el pipeline de Markdown altera comportamiento compartido que el pedido no nombra (categorías, búsqueda, relacionados). Requiere verificación diferencial y un verificador independiente antes de cerrar.
