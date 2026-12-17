# AGENTS.md

Guidance for agents working in this repository. Everything below is verified against the code:
if a command is documented here, it exists and runs.

## Project

A personal programming blog: Next.js 16 (App Router) + React 19 + TypeScript + Tailwind 4.
Posts are plain Markdown files with YAML frontmatter under `content/posts/`.

- `app/` — App Router routes (`/`, `/blog/[slug]`, `/categorias`) and global CSS.
- `components/` — feature components; `components/ui/` — shadcn-style primitives.
- `lib/posts.server.ts` — the only data layer: reads `content/posts`, parses frontmatter, exposes
  cached and pure helpers. `lib/markdown.tsx` — the unified/remark/rehype pipeline.
- `data/categories.ts` — the category taxonomy. It is authoritative: a post whose `category` is not
  listed there is invalid.

## Commands

Package manager: **pnpm** (the repo has `pnpm-lock.yaml`).

```bash
pnpm dev          # next dev
pnpm build        # next build
pnpm start        # next start (after a build)
pnpm lint         # eslint .
pnpm typecheck    # tsc --noEmit
pnpm test         # vitest run (all tests)
pnpm test:watch   # vitest in watch mode
```

### Running a single test

```bash
pnpm exec vitest run lib/posts.server.test.ts      # one file
pnpm exec vitest run -t "derives the slug"         # one test by name
```

Tests live next to the code they cover (`*.test.ts` / `*.test.tsx`) and run in a Node environment
by default. A component test that needs a DOM must opt in with a docblock at the top of the file:

```ts
// @vitest-environment jsdom
```

`next/cache` is not available outside the Next.js runtime; a test that imports the data layer must
mock it:

```ts
vi.mock("next/cache", () => ({ unstable_cache: <T>(fn: T): T => fn }));
```

Tests must never write to `content/posts/`. Use in-memory strings or a temporary directory.

## Post frontmatter

Required: `title`, `excerpt`, `date` (`YYYY-MM-DD`), `category` (one of `data/categories.ts`),
`author`, `tags`.
Optional: `image`, `readTime`, `published` (defaults to `true`).

Covers live in `public/images/posts/` and are referenced as
`image: "/images/posts/<slug>.jpg"`. A local `image` whose file is missing fails the build — a typo must
not ship a broken card. A post without a photo of its own gets a deterministic abstract cover derived
from its category (`lib/covers.ts`, rendered by `components/category-cover.tsx`): never a shared
placeholder, never a stock photo. The generated Open Graph image is used for social metadata only.

Frontmatter is validated at build time with zod (`lib/frontmatter.ts`). An invalid post fails the
build with the file name and the offending field rather than silently using a placeholder value.

Quote the date (`date: "2026-01-08"`). An unquoted date is parsed by the YAML layer before
validation runs, so an impossible value like `2026-02-31` is silently rolled over to `2026-03-03`
instead of being rejected.

The body must not add an `h1`. The page already renders `title` as the article's only `h1`, so the
Markdown pipeline (`lib/markdown.tsx`) drops a leading `# Título` block and demotes every other body
`h1` to `h2`. Subheadings start at `##`; the post files are not rewritten.

### Adding a post: the build cache

`lib/posts.server.ts` reads `content/posts` behind `unstable_cache` (tag `posts`, revalidate 60 s).
A build that runs right after adding a `.md` file can reuse the previous data cache in `.next/cache`
and generate pages only for the old posts: the new file is valid but absent from
`.next/server/app/blog/`.

Verify the count after `pnpm build`:

```bash
ls .next/server/app/blog/*.html | wc -l   # must match content/posts/*.md
```

If the numbers differ, drop the cache and rebuild:

```bash
rm -rf .next/cache && pnpm build
```

## Site URL

Absolute links (canonical, Open Graph, RSS, sitemap) come from `site.url` in `lib/site.ts`, resolved by
`siteUrlFromEnvironment`: `NEXT_PUBLIC_SITE_URL` wins when set; otherwise the Vercel production domain
(`VERCEL_PROJECT_PRODUCTION_URL`, then `VERCEL_URL`) is used, so a deploy never publishes localhost
canonicals. Locally it falls back to `http://localhost:3000`. Set `NEXT_PUBLIC_SITE_URL` in Vercel only
if you use a custom domain.

## Code style

- `tsconfig.json` has `strict: true`. Keep it strict; prefer explicit types on public APIs and
  component props, and inference for small locals.
- No `any` in new code. Use `unknown` plus narrowing, or a discriminated union.
- Validate untrusted input (files, user input) with `zod`, which is already a dependency.
- Imports: external packages first, blank line, then `@/` absolute imports, then relative imports.
  Prefer `@/` over deep relative paths.
- Server components by default; add `'use client'` only where interactivity is required.
- Keep IO and data fetching in server components. Never import `lib/posts.server.ts` (it uses `fs`)
  from a client component.
- Accessibility is not optional: every image needs `alt`, every form control a label, headings in
  order.
- Formatting: match the surrounding file. Wrap JSX attributes at roughly 100 characters.

## Conventions

- File names: kebab-case for components and modules, as already present in `components/`.
- Types/interfaces: PascalCase. Variables and functions: camelCase.
- Errors: throw or return typed errors with context. Server-side messages must not leak secrets.
- Logging: no `console.log` in shipped code; `console.error` only when the failure is actionable.

## Git

- Branch off `dev`. Feature branches are fine for anything non-trivial.
- Conventional Commits: `feat:`, `fix:`, `refactor:`, `chore:`, `test:`, `perf:`, `docs:`.
- Keep commits to one reviewable concern, with tests and docs alongside the behavior.
- Do not amend or rewrite other authors' commits, and never run destructive Git commands unless the
  user asks.

## Out of scope without an explicit request

- Changing the deployment story, CI, or adding a CMS.
- Rewriting `content/posts/*.md` for reasons other than fixing invalid frontmatter.
