# blog-hardening

Hardening of `claudia-blog` (Next.js 16 blog): data layer correctness, markdown robustness,
UI/a11y bugs, SEO surface, content consistency, dependency pruning.
Branch: `chore/blog-hardening` (3 PR slices: correctitud de datos / UX y SEO / contenido y limpieza).

## Specs

S1 — Category taxonomy is closed. The plan's recommendation was applied: zod validates every
post's `category` against `data/categories.ts`, so a post with an unknown category fails the build.
User's exact words selecting this option: "1 aplica tu recomendacion".

S2 — RSS feed and dynamic OG images are inside the scope of this work.
User's exact words: "2 si entran en este alcance".

S3 — Replace the placeholder cover images with real images.
User's exact words: "3 arregla los placeholder por imagen".
Affected today: 11 of 13 posts use `image: "/placeholder.svg?height=400&width=800"`
(`ejemplo-imagen-externa.md` has no `image` key at all).

S4 — The ten units U1..U10 of the plan delivered in this conversation are the approved scope.
Copied verbatim from the approved plan:

| # | Unidad | Riesgo | ~Líneas | Depende de |
|---|---|---|---|---|
| U1 | Cerrar WIP + higiene de repo | none | 150 | — |
| U2 | Infra de tests + `AGENTS.md` real | none | 250 | U1 |
| U3 | Parser y validación del frontmatter (zod) | item 3 | 350 | U2 |
| U4 | Caché con tags + `outputFileTracingIncludes` | item 5 | 120 | U3 |
| U5 | Payload de búsqueda (proyección) | none | 150 | U3 |
| U6 | Robustez del pipeline markdown | item 6 | 300 | U2 |
| U7 | Bugs de UI, a11y y errores | item 6 | 350 | U2 |
| U8 | Superficie SEO (sitemap, robots, RSS, OG, JSON-LD) | none | 400 | U3 |
| U9 | Consistencia de contenido y taxonomía | none | 120 | U3 |
| U10 | Poda de dependencias | item 5 | 50 | U4, U7 |

- U1 · Cerrar WIP + higiene: commitear `app/fonts/*.woff2` + `app/layout.tsx` + `app/globals.css` +
  `pnpm-workspace.yaml` como `feat(fonts): self-host Geist`; verificar carga de fuentes. Iconos 404:
  `app/layout.tsx:31-48` referencia `/icon-light-32x32.png`, `/icon-dark-32x32.png`, `/icon.svg`,
  `/apple-icon.png` y `public/` sólo tiene `favicon.ico` + SVGs del starter. Borrar
  `public/cache/highlighted.json` (sin consumidor), los 6 SVGs del starter, `.atl/` vacío. En
  `components/search-dialog.tsx`: typo `"pots"` → `"posts"`, unificar strings en español, y sacar el
  `console.log` de `hooks/use-debounce.ts:8`. Verificación: build + `curl -I` de los 4 iconos en dev.
- U2 · Infra de tests: `vitest`, `test` y `test:watch` en `package.json`. Primeros tests sobre
  `posts.server.ts` con fixtures en directorio temporal (nunca tocar `content/posts/`): parseo de
  frontmatter, orden por fecha, filtro `published`, `findPostInAll`. Reescribir `AGENTS.md` con los
  scripts reales, cómo correr un test suelto, y borrar toda mención a `scripts/check-frontmatter.js`
  (no existe).
- U3 · Parser y frontmatter con zod, test-first, una regla RED por comportamiento silencioso:
  fecha inválida/ausente cae a "hoy" y rankea arriba (`posts.server.ts:31-34`) → error con nombre de
  archivo y campo; `title`/`excerpt`/`category` faltante usa `"Sin título"` silencioso → error de
  build; `published` ausente → `true` explícito en schema; `author`/`dateRaw` opcionales con casts
  `as string` (`:71-72`) → requeridos sin casts; lectura secuencial `for await` (`:50-58`) →
  `Promise.all`; `fs.mkdir` en el read path (`:47`) → eliminado. Además `lib/hast-types.ts:26`
  (`| Node` anula la unión) y el `Record<string, any>`.
- U4 · Caché que se invalida: `unstable_cache(fn, ["all-posts"], { tags: ["posts"], revalidate: 60 })`;
  `next.config.ts` con `outputFileTracingIncludes: { "/**": ["./content/**/*.md"] }`; helper
  `revalidatePosts()`. Sin watcher ni endpoint nuevo (decisión técnica: `revalidate: 60` alcanza).
- U5 · Payload de búsqueda: `PostSummary = Pick<Post, "slug"|"title"|"excerpt"|"category"|"tags"|"dateRaw">`;
  `searchPosts` y `searchPostsServer` devuelven `PostSummary[]`; test de que el resultado no contiene
  `content`; ajustar `search-dialog.tsx`.
- U6 · Robustez de markdown: `rehypePrettyCode({ defaultLang: "txt", theme: { light, dark } })`;
  degradación por bloque (si el resaltado falla, ese bloque cae a `<pre>` plano en vez de devolver
  `"Error al procesar el contenido."` para todo el artículo); memoizar `processMarkdownToReact` por
  `slug+hash`; revisar y cubrir el texto de copiado de `code-block.tsx:22-30`.
- U7 · Bugs de UI, a11y y errores: ids de imagen con ocurrencia además del hash
  (`blog-image.tsx:48`), con test de dos imágenes iguales → dos ids distintos;
  `posts-grid-animated` con updater puro (sacar `setHasMore` de `setDisplayedPosts`), observer sin
  `hasMore` en deps, `aria-live` + botón "cargar más" real, y render completo en SSR con colapso a 6
  al hidratar; `post-card.tsx:20` con `next/image` y dimensiones; `theme-toggle` con guard de mounted
  y toggle sobre `resolvedTheme`; `label`/`aria-label` en el input de búsqueda y nombre accesible en el
  botón clear; agregar `app/error.tsx` y `app/global-error.tsx`; `hero.tsx:5` `min-h-screen` →
  `min-h-[85svh]`; `prefers-reduced-motion` en los blobs animados.
- U8 · SEO: `app/sitemap.ts`, `app/robots.ts`, RSS; `metadataBase` + `openGraph` + `twitter` +
  `alternates.canonical` en `layout.tsx` y en `blog/[slug]/page.tsx:25-33`; OG image por post;
  JSON-LD `BlogPosting` serializado con `JSON.stringify` escapando `<`. Tests: sitemap contiene los
  14 slugs, feed parsea como XML, JSON-LD matchea frontmatter.
- U9 · Contenido y taxonomía (después de U3 para que el build señale los archivos): `"Tutorial"`
  (`ejemplo-imagen-externa.md:6`) fuera de `data/categories.ts`; `author: "Tu Nombre"` en los 4 seed
  posts; placeholders de imagen (ver S3); `readTime` en 2 posts y nunca renderizado → o se muestra o
  sale del schema.
- U10 · Poda de dependencias: quitar `react-markdown`, `sonner`, `react-hook-form`,
  `tailwindcss-animate`, `@types/react-syntax-highlighter`, `chokidar-cli`, `concurrently` y 9 de los
  11 Radix. `zod` se queda (lo usa U3). Verificar import por import contra `components/ui/*.tsx`.

S5 — No test runner exists today; every unit that changes behavior ships its own RED→GREEN tests,
and `AGENTS.md` is rewritten so the documented scripts match reality (see U2 in S4).

## Tasks

| ID | Task | Specs | Route | Commit |
|---|---|---|---|---|
| T1 | Close the Geist fonts WIP, fix broken icon URLs, delete stale public assets and `.atl/`, fix search-dialog copy | S4-U1 | inline | `chore(repo): close fonts WIP and drop stale assets` |
| T2 | Add vitest infra, first tests for `posts.server.ts`, rewrite `AGENTS.md` | S5, S4-U2 | inline | `test: add vitest and posts data-layer tests` |
| T3 | Validate frontmatter with zod, closed category taxonomy, required `author`/`dateRaw`, parallel reads, drop `fs.mkdir` | S1, S4-U3 | worker | `feat(posts): validate frontmatter with zod` |
| T4 | Cache tags + `revalidate` + `outputFileTracingIncludes` | S4-U4 | inline | `fix(posts): make the post cache invalidate` |
| T5 | Project the search payload to `PostSummary` | S4-U5 | inline | `fix(search): stop shipping post bodies to the client` |
| T6 | Markdown pipeline robustness and dual-theme highlighting | S4-U6 | worker | `fix(markdown): degrade per code block instead of failing the post` |
| T7 | UI bugs, a11y, error boundaries, reduced motion | S4-U7 | worker | `fix(ui): correct image ids, grid paging and theme toggle` |
| T8 | Sitemap, robots, RSS, metadata, dynamic OG, JSON-LD | S2, S4-U8 | worker | `feat(seo): add sitemap, robots, RSS, OG images and JSON-LD` |
| T9 | Content and taxonomy consistency, real cover images | S1, S3, S4-U9 | inline | `chore(content): align taxonomy and replace placeholder covers` |
| T10 | Prune unused dependencies | S4-U10 | inline | `chore(deps): remove unused dependencies` |

## Delivery

10 commits on `chore/blog-hardening`, in three reviewable slices:

| Slice | Tasks | Commits |
|---|---|---|
| PR 1 — data-layer correctness | T1–T5 | `5083f64`, `1244400`, `f5bc25e`, `49f61af` |
| PR 2 — UX and SEO | T6–T8 | `86a7483`, `0f242b1`, `3aebbf5`, `9e1c7ce` |
| PR 3 — content and cleanup | T9–T10 | `14b79db`, `a5b46e4` |

Push, PR creation and merge are the user's decisions and were not performed.

## Log

L1 (user, verbatim): "hola quiero que analices el proyecto"

L2 (user, verbatim): "crea un plan para afrontar todos estos problemas"

L3 (user, verbatim): "1 aplica tu recomendacion  2 si entran en este alcance  3 arregla los placeholder por imagen"
→ Decision: closed category taxonomy (S1). RSS + dynamic OG in scope (S2). Replace placeholder covers with
real images (S3). Plan U1..U10 approved as the working scope (S4).

L4 (evidence, analysis turn): confirmed `lib/posts.server.ts:66` calls `unstable_cache(fn, ["all-posts"])`
with no options object (no `revalidate`, no `tags`), and `lib/actions/searchPosts.ts:10` returns
`Promise<Post[]>`, so `content` reaches the client. Working tree at start: `M app/globals.css`,
`M app/layout.tsx`, `M pnpm-workspace.yaml`, `?? app/fonts/`, branch `dev`, no local commits.

L5 (evidence, T1): `.atl/` is a tool-managed directory with its own `.gitignore`; it is not empty and
it is not ours to delete, so T1 leaves it alone. `OPTIMIZACIONES.md` claims "Lint: 0 errores", which
is false: baseline `pnpm lint` fails with 9 `no-explicit-any` errors (8 in `lib/hast-types.ts`, 1 in
`components/code-block.tsx`). Both files are in T3/T6 scope, so lint only goes green at T6.

L6 (decision, T3): two posts used categories outside the taxonomy, not one as the analysis said —
`"Tutorial"` (`ejemplo-imagen-externa.md`) and `"Tutoriales"` (`guia-markdown.md`). Resolved by adding
one canonical `Tutorial` category to `data/categories.ts` and normalising `"Tutoriales"` to it, rather
than rewriting the author's intent into an unrelated technology category. Reversible: drop the entry
and re-categorise the two posts.

L7 (evidence, T3): an unquoted `date: 2026-02-31` is converted to a Date by the YAML layer before zod
sees it, and JS rolls it to 2026-03-03. Impossible-date validation is therefore only observable for
quoted dates; the test quotes it and `AGENTS.md` documents the rule.

L8 (decision, T4/T5): T4 and T5 ship in one commit because both changes live in
`lib/posts.server.ts` (cache options and the search projection); separating them would require
staging partial hunks of the same file. `PostSummary` was declared in the T3 commit.
`revalidateTag` in Next 16 requires a second `profile` argument, so `revalidatePosts` passes `"max"`.

L9 (evidence, T6, corrects the analysis): the claim that one bad fenced block destroys the whole post
is NOT reproducible for an unknown language — the test `still renders the rest of the post when a code
block cannot be highlighted` passes against the pre-fix pipeline, so `rehype-pretty-code` tolerates an
unknown language and the whole-post error fallback is never reached that way. The fallback still exists
for any other throw and no trigger was found for it. What T6 actually changed: unknown languages are
normalised to `txt` before highlighting (defensive, pinned by a test), a throw now retries the pipeline
without highlighting instead of returning the error string, dual light/dark shiki themes, a bounded
memo cache for `processMarkdownToReact`, and the copy-text extraction. The old extraction read
`children[0].props.children` and `String()`-ed it; for a highlighted block that child is itself a React
element and the per-line `data-line` spans were never joined with newlines, so the copy source was
inferred to be `[object Object]` or a run-together blob. That inference is not observed at runtime; the
new behaviour is pinned by tests instead.

L10 (decision, T7): the U7 wording "ids con ocurrencia además del hash, dos imágenes iguales → dos ids
distintos" was implemented at the root instead: there are no ids at all. `BlogImage` marks its wrapper
with `data-blog-image` and `BlogImageClient` locates its own `<img>` from its React ref, which removes
the collision and also fixes a defect the analysis missed — in the `inline` branch the old anchor was
itself a `<span>`, so `anchor.closest("span")` returned the anchor and inline overlays never bound at
all. Also in T7: `AnimatePresence`/`exit` was removed from the grid so the post-hydration collapse
does not exit-animate away seven server-rendered cards; `post-card` passes `unoptimized` only for
`.svg` sources, which T9 makes moot once the placeholder covers are gone.

L11 (evidence, T8): verified against a real production build on port 3211, not just unit tests:
sitemap.xml serves 16 `<url>` entries, robots.txt serves sitemap + host, rss.xml returns
`application/rss+xml` with 14 `<item>`s and absolute links, `/blog/ejemplo-post/opengraph-image`
returns 200 `image/png` (118 KB, valid PNG magic), `/apple-icon` returns 200 `image/png`, and the post
HTML carries the canonical link, the BlogPosting JSON-LD and shiki's `--shiki`/`--shiki-dark` token
variables. Port 3000 was occupied by a process outside this session (PID 11820), so verification used
a separate port instead of killing it. `NEXT_PUBLIC_SITE_URL` is unset here, so every absolute URL
resolves to `http://localhost:3000`; the deploy must set it or canonicals/OG/RSS will be wrong.
Messy evidence along the way: `pnpm start -- -p 3210` makes `next start` treat `-p` as the project
directory (use `pnpm exec next start -p <port>`), and curl needs `--max-time` or a dead server hangs
the job.

L12 (decision, T9): the placeholder covers are replaced with each post's own generated Open Graph
image rather than with invented stock photos, since S2 already required that route. 12 files lost their
`image: "/placeholder.svg?..."` line; `ejemplo-post.md` keeps its real Unsplash cover. `postCoverImage`
returns a same-origin path (the OG route) so `next/image` serves it without a remotePatterns entry, and
the card now always renders a cover. Two in-article demo images inside `ejemplo-imagen-externa.md` and
`guia-markdown.md` still point at `/placeholder.svg`; they are the subject matter of those posts and no
real asset exists for them, so they are left and reported. Author normalised from "Tu Nombre" to
"Claudia" in 10 posts. `readTime` now comes from the body (200 wpm) instead of a hardcoded "5 min" and
is rendered on the card.

L13 (final verification): `pnpm test` 97 passed across 9 files, `pnpm typecheck` exit 0, `pnpm lint` 0
problems (baseline was 9 errors), `pnpm build` exit 0 after removing 17 dependencies. Route smoke against
a production server: `/`, `/categorias`, `/blog/ejemplo-post`, `/blog/guia-markdown`, `/sitemap.xml`,
`/robots.txt`, `/rss.xml`, `/icon.svg`, `/apple-icon`, `/blog/ejemplo-post/opengraph-image` all serve,
and an unknown slug returns 404.

Known gaps left by design, not oversights: (a) `NEXT_PUBLIC_SITE_URL` must be set in the deploy or every
canonical, OG and RSS URL points at localhost; (b) two in-article demo images still reference
`/placeholder.svg`; (c) `public/favicon.ico` is still the Next.js starter icon, now shadowed by
`app/icon.svg` — deleting it is a branding decision, not a bug fix; (d) `rss.xml` is served dynamic
(route handlers are dynamic by default) with `Cache-Control: s-maxage=3600` rather than prerendered;
(e) the markdown image extraction still sniffs raw HTML with regexes — T6 hardened the pipeline but did
not rewrite that heuristic.

L14 (user feedback, verbatim): "pero esta aplicacion ya esta desplegada en vercel , ademas quwe hiciste
con las imagenes ?"
→ The site is live on Vercel, so the `NEXT_PUBLIC_SITE_URL` note in L13 was not a deploy "must configure"
task but a live regression: T8's `site.url` fell back to `http://localhost:3000` when the variable was
unset, which would have published localhost canonicals, OG URLs, RSS links and sitemap entries.
Fixed by `siteUrlFromEnvironment`: explicit `NEXT_PUBLIC_SITE_URL` wins, then
`VERCEL_PROJECT_PRODUCTION_URL` (stable production domain), then `VERCEL_URL` (changes per deployment),
then localhost only for local builds. `resolveSiteUrl` stays strict, so a malformed explicit value still
fails loudly. 6 new tests (103 total).
→ Images, factual answer: no user image was ever deleted. `public/` held only `favicon.ico`,
`placeholder.svg`, five Next.js starter SVGs and `public/cache/highlighted.json`; only the starter SVGs
and the stale JSON were removed, and `placeholder.svg` is still there. `/images/hero.jpg`,
`/images/logo-small.png` and `/hero.jpg` are referenced by posts but never existed in any commit, so they
404'd before this branch too.

L15 (user decision, verbatim): "si no existe fotos puedes crear abstractas por categoría o dejarlas sin
fotos hasta que exista la foto"
→ Implemented abstract per-category covers, which satisfies both halves: no invented photo and no empty
slot. `lib/covers.ts` holds a deterministic recipe per category (oklch hue + a distinct geometric pattern,
from the project color system, so dark mode follows automatically); `components/category-cover.tsx` renders
it as a decorative `aria-hidden` band, since the card already shows the title and the category badge.
`hasRealCover(post)` (a type guard in `lib/site.ts`) decides between `next/image` and the abstract band,
and `postCoverImage` keeps serving the generated OG route for social metadata only. When the user uploads
a real cover the `image:` field wins with no further change. 8 new tests (112 total).
