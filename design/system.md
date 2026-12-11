# Design system — estado actual (capturado)

Captura de solo lectura del sistema visual que el proyecto ya tiene. **Ningún valor de este
documento es una propuesta**: todo sale de las fuentes listadas, y lo que existe como deuda
queda anotado en "Desvíos observados" sin corregirse.

Fuentes leídas: `app/globals.css`, `app/layout.tsx`, `components/ui/*`, `data/categories.ts`,
`lib/covers.ts`.

- Colores declarados: 21 en `:root`, 21 en `.dark`, 14 alias en `@theme inline`.
- Radios: 4 en la escala + 6 valores sueltos fuera de escala.
- Sombras: 3 clases utilitarias + 4 sombras crudas.
- Tipografías: Geist y Geist Mono, locales, servidas desde `app/fonts/`.

## Color — tema claro

| Token | Valor | Fuente |
| --- | --- | --- |
| `--background` | `oklch(0.99 0.008 280)` | `app/globals.css:8` |
| `--foreground` | `oklch(0.25 0.03 280)` | `app/globals.css:9` |
| `--card` | `oklch(0.99 0.005 280)` | `app/globals.css:10` |
| `--card-foreground` | `oklch(0.25 0.03 280)` | `app/globals.css:11` |
| `--popover` | `oklch(1 0 0)` | `app/globals.css:12` |
| `--popover-foreground` | `oklch(0.25 0.03 280)` | `app/globals.css:13` |
| `--primary` | `oklch(0.65 0.14 265)` | `app/globals.css:16` |
| `--primary-foreground` | `oklch(0.99 0 0)` | `app/globals.css:17` |
| `--secondary` | `oklch(0.72 0.15 300)` | `app/globals.css:20` |
| `--secondary-foreground` | `oklch(0.99 0 0)` | `app/globals.css:21` |
| `--accent` | `oklch(0.75 0.12 340)` | `app/globals.css:24` |
| `--accent-foreground` | `oklch(0.2 0.03 280)` | `app/globals.css:25` |
| `--sky` | `oklch(0.78 0.1 220)` | `app/globals.css:28` |
| `--sky-foreground` | `oklch(0.2 0.03 280)` | `app/globals.css:29` |
| `--muted` | `oklch(0.97 0.01 280)` | `app/globals.css:31` |
| `--muted-foreground` | `oklch(0.48 0.03 280)` | `app/globals.css:32` |
| `--destructive` | `oklch(0.577 0.245 27.325)` | `app/globals.css:35` |
| `--destructive-foreground` | `oklch(0.99 0 0)` | `app/globals.css:36` |
| `--border` | `oklch(0.93 0.015 280)` | `app/globals.css:37` |
| `--input` | `oklch(0.93 0.015 280)` | `app/globals.css:38` |
| `--ring` | `oklch(0.65 0.14 265)` | `app/globals.css:39` |

## Color — tema oscuro

| Token | Valor | Fuente |
| --- | --- | --- |
| `--background` | `oklch(0.15 0.02 280)` | `app/globals.css:57` |
| `--foreground` | `oklch(0.95 0.01 280)` | `app/globals.css:58` |
| `--card` | `oklch(0.18 0.02 280)` | `app/globals.css:59` |
| `--card-foreground` | `oklch(0.95 0.01 280)` | `app/globals.css:60` |
| `--popover` | `oklch(0.18 0.02 280)` | `app/globals.css:61` |
| `--popover-foreground` | `oklch(0.95 0.01 280)` | `app/globals.css:62` |
| `--primary` | `oklch(0.7 0.18 265)` | `app/globals.css:63` |
| `--primary-foreground` | `oklch(0.99 0 0)` | `app/globals.css:64` |
| `--secondary` | `oklch(0.75 0.18 300)` | `app/globals.css:65` |
| `--secondary-foreground` | `oklch(0.99 0 0)` | `app/globals.css:66` |
| `--accent` | `oklch(0.78 0.15 340)` | `app/globals.css:67` |
| `--accent-foreground` | `oklch(0.15 0.02 280)` | `app/globals.css:68` |
| `--sky` | `oklch(0.72 0.14 220)` | `app/globals.css:69` |
| `--sky-foreground` | `oklch(0.15 0.02 280)` | `app/globals.css:70` |
| `--muted` | `oklch(0.22 0.02 280)` | `app/globals.css:71` |
| `--muted-foreground` | `oklch(0.65 0.02 280)` | `app/globals.css:72` |
| `--destructive` | `oklch(0.5 0.2 27)` | `app/globals.css:73` |
| `--destructive-foreground` | `oklch(0.99 0 0)` | `app/globals.css:74` |
| `--border` | `oklch(0.25 0.02 280)` | `app/globals.css:75` |
| `--input` | `oklch(0.25 0.02 280)` | `app/globals.css:76` |
| `--ring` | `oklch(0.7 0.18 265)` | `app/globals.css:77` |

Tema por clase en `.dark`, con `defaultTheme="dark"` y `enableSystem` (`app/layout.tsx:55-61`).

## Tipografía

| Token | Valor | Fuente |
| --- | --- | --- |
| `--font-sans` | `var(--font-geist)` | `app/globals.css:94` |
| `--font-mono` | `var(--font-geist-mono)` | `app/globals.css:95` |
| `--font-geist` | `geist-latin.woff2`, peso `100 900`, fallback `system-ui, arial` | `app/layout.tsx:13-21` |
| `--font-geist-mono` | `geist-mono-latin.woff2`, peso `100 900`, fallback `ui-monospace, monospace` | `app/layout.tsx:22-29` |

Escala en uso (clases reales, no tokens):

| Nivel | Valor | Fuente |
| --- | --- | --- |
| `hero h1` | `text-5xl md:text-7xl font-bold tracking-tight leading-tight` | `components/hero.tsx:17` |
| `title-header h2` | `text-4xl md:text-5xl font-bold tracking-tight` | `components/title-header.tsx:10` |
| `article h1` | `text-4xl md:text-6xl font-bold tracking-tight` | `app/blog/[slug]/page.tsx:113` |
| `card title` | `text-2xl font-semibold leading-none tracking-tight` | `components/ui/card.tsx:39` |
| `excerpt` | `text-xl md:text-2xl text-muted-foreground` | `app/blog/[slug]/page.tsx:118` |
| `body copy` | `text-lg`, prose `1.125rem` con `line-height 1.75` | `components/title-header.tsx:11`, `app/globals.css:192-197` |
| `prose h1` | `2.25rem / 700`, texto con degradado | `app/globals.css:154-164` |
| `prose h2` | `1.875rem / 700` + borde inferior 2px | `app/globals.css:166-174` |
| `prose h3` | `1.5rem / 600` en `--primary` | `app/globals.css:176-182` |
| `meta` | `text-sm text-muted-foreground` | `components/post-card.tsx:38` |
| `code` | `--font-geist-mono`, `0.875rem` | `app/globals.css:266-280` |

## Espaciado y contenedores

No hay escala de espaciado propia: se usan las utilidades de Tailwind. Los anchos de
contenedor son el patrón que más se repite y el que menos se respeta:

| Contenedor | Valor | Fuente |
| --- | --- | --- |
| `pages` | `container mx-auto` | `app/page.tsx:9` |
| `article` | `container py-12 mx-auto max-w-4xl px-6` | `app/blog/[slug]/page.tsx:88` |
| `posts grid` | `w-full max-w-6xl mx-auto px-4` | `components/posts-grid.tsx:45` |
| `posts grid (animated)` | `max-w-5xl mx-auto px-4` | `components/posts-grid-animated.tsx:54` |
| `category tabs` | `max-w-4xl mx-auto mb-12 px-4` | `components/category-tabs.tsx:31` |
| `navbar` | `px-4 mx-auto h-15`, sin ancho máximo | `components/Navbar.tsx:26` |
| `footer` | `container py-12` | `components/Footer.tsx:6` |
| `hero copy` | `max-w-3xl` | `components/hero.tsx:25` |
| `grid` | `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 auto-rows-fr` | `components/posts-grid.tsx:46` |
| `cover` | `h-52` | `components/category-cover.tsx:19`, `components/post-card.tsx:31` |

## Radios

| Token | Valor | Fuente |
| --- | --- | --- |
| `--radius` | `0.75rem` | `app/globals.css:40` |
| `--radius-sm` | `calc(var(--radius) - 4px)` | `app/globals.css:115` |
| `--radius-md` | `calc(var(--radius) - 2px)` | `app/globals.css:116` |
| `--radius-lg` | `var(--radius)` | `app/globals.css:117` |
| `--radius-xl` | `calc(var(--radius) + 4px)` | `app/globals.css:118` |

Fuera de la escala: `0.375rem` (código inline y copy button, `app/globals.css:269,440`),
`0.5rem` (blockquote, `app/globals.css:263`), `1rem` (`rounded-2xl` en la portada del post,
`app/blog/[slug]/page.tsx:156`), `0.75rem` repetido en `pre`, imágenes y code blocks.

## Sombras

| Uso | Valor | Fuente |
| --- | --- | --- |
| `navbar` | `shadow-sm` | `components/Navbar.tsx:25` |
| `card` | `shadow-sm` | `components/ui/card.tsx:12` |
| `hover card` | `hover:shadow-2xl hover:shadow-primary/10` | `components/post-card.tsx:21` |
| `portada artículo` | `shadow-2xl` | `app/blog/[slug]/page.tsx:156` |
| `prose pre` | `0 10px 15px -3px rgb(0 0 0 / 0.1)` | `app/globals.css:289` |
| `prose img` | `0 4px 6px -1px rgb(0 0 0 / 0.1)` | `app/globals.css:326` |
| `prose table` | `0 1px 3px` | `app/globals.css:338` |
| `code block` | dos capas sobre `rgb(0 0 0 / ...)` | `app/globals.css:403` |

## Movimiento

| Dónde | Especificación | Fuente |
| --- | --- | --- |
| Grilla animada | `opacity 0→1, y 20→0, scale .9→1`, `0.4s`, `delay index*0.1`, `easeOut` | `components/posts-grid-animated.tsx:62-70` |
| Tabs de categoría | `opacity 0→1, y 20→0`, `0.6s`, `delay 0.3` | `components/category-tabs.tsx:27-30` |
| Card hover | `duration-300`, imagen `duration-500 scale-110` | `components/post-card.tsx:21,31` |
| Botón link | `hover:scale-125 duration-300` | `components/ui/button.tsx:22` |
| Orbes del hero | `animate-pulse`, `blur-3xl`, `motion-reduce:animate-none` | `components/hero.tsx:8-10` |

## Reglas de componentes

| Componente | Regla | Fuente |
| --- | --- | --- |
| `Card` | `rounded-lg border bg-card text-card-foreground shadow-sm`; header `space-y-1.5 p-6` | `components/ui/card.tsx:12,26` |
| `Button` | base `rounded-md text-sm font-medium transition-all`; `default bg-primary`, `outline border bg-background`, `link` con `hover:scale-125`; alturas `h-9/h-8/h-10/size-9` | `components/ui/button.tsx:8-30` |
| `Badge` | `rounded-full border px-2.5 py-0.5 text-xs font-semibold`; variantes default/secondary/destructive/outline | `components/ui/badge.tsx:7-18` |
| `Input` | `h-9 rounded-md border bg-transparent px-3 shadow-xs` | `components/ui/input.tsx` |
| `Dialog` | overlay `bg-black/50`; contenido `rounded-lg border p-6 shadow-lg` | `components/ui/dialog.tsx:41,63` |
| `Navbar` | `sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-md` | `components/Navbar.tsx:25` |
| `Footer` | `border-t border-border mt-20 px-4` + `container py-12` | `components/Footer.tsx:5-6` |
| Badge de categoría | `bg-primary/10 text-primary border-primary/20` | `components/post-card.tsx:51` |
| Badge de tag | `border-accent/30 text-accent`, alternando `border-secondary/30 text-secondary` | `components/post-card.tsx:53-56`, `app/blog/[slug]/page.tsx:102-104` |

## Taxonomía y portadas

| Elemento | Valor | Fuente |
| --- | --- | --- |
| Categorías | `Performance`, `React`, `JavaScript`, `TypeScript`, `"Next.js"`, `Tutorial` | `data/categories.ts:9-16` |
| Matiz por categoría | `Performance 25`, `React 220`, `JavaScript 95`, `TypeScript 265`, `Next.js 300`, `Tutorial 155` | `lib/covers.ts:18-25` |
| Patrón por categoría | hachura 45°, círculos, trama de puntos, hachura 135°, barras verticales, anillos | `lib/covers.ts:27-39` |
| Degradado de portada | `linear-gradient(135deg, oklch(0.68 0.15 <hue>), oklch(0.48 0.16 <hue+45>))` | `lib/covers.ts:54` |

## Desvíos observados (deuda, no propuestas)

1. Colores fuera de token: `slate-*` en estados vacíos y navegación prev/next
   (`components/posts-grid.tsx:38-39`, `components/posts-grid-animated.tsx:106-108`,
   `app/blog/[slug]/page.tsx:177,190`); `purple/blue/pink-*` en los chips de categoría
   (`components/category-tabs.tsx:44-45`) y en el fondo animado (`components/animated-background.tsx:4-5`);
   `bg-black/50` en el overlay del diálogo (`components/ui/dialog.tsx:41`).
2. `animate-blob` y `animation-delay-2000` se usan pero no están definidos en ninguna parte del
   repo: los orbes del fondo no se mueven.
3. `--sky` y `--sky-foreground` existen pero no están mapeados en `@theme inline`: no hay
   utilidad `bg-sky`/`text-sky` disponible.
4. Superficies con degradado repetido `bg-linear-to-br from-card via-card to-muted/20`
   (`components/post-card.tsx:22`, `components/category-tabs.tsx:32`) y texto con degradado
   `from-primary via-secondary to-accent` en cuatro lugares (navbar, hero, h1 del artículo,
   `prose h1`).
5. Anchos de contenedor contradictorios entre grillas hermanas (`max-w-6xl` vs `max-w-5xl`,
   `max-w-4xl` vs `container`) y navbar sin ancho máximo.
