# PWA con lectura offline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hacer que el blog sea instalable y que todos sus artículos publicados puedan leerse offline después de una primera carga online.

**Architecture:** El manifiesto usa las convenciones de App Router y conserva la identidad visual actual. Serwist genera desde el build una precaché versionada de páginas y recursos de Next.js, con `defaultCache` para imágenes y navegación; un componente cliente registra el worker solo en producción.

**Tech Stack:** Next.js 16.1.1, React 19, TypeScript, Serwist 9.6.0, Vitest, Playwright para la validación de navegador.

**Spec:** `docs/superpowers/specs/2026-12-17-pwa-offline-design.md`

## Global Constraints

- Mantener el contenido Markdown, `lib/posts.server.ts` y la generación estática actuales sin cambios.
- Service worker activo en producción y sin interferir con `next dev`.
- Precargar artículos y recursos esenciales; cachear las imágenes cuando se muestran.
- No añadir botón de instalación, notificaciones push, sincronización en segundo plano ni cambios visuales.
- La primera carga necesita conexión y una imagen nunca mostrada puede no estar disponible offline.
- TypeScript estricto, sin `any`, y validación real con `next build` + `next start`.

## Review Focus

- Un artículo nunca visitado debe abrirse offline, no solo los almacenados por navegación previa (Task 3, Step 2).
- Los enlaces internos usan peticiones RSC de Next.js y deben funcionar offline además de las cargas directas de HTML (Task 3, Step 3).
- Una imagen ya mostrada debe sobrevivir a la desconexión; una no vista puede faltar sin romper el artículo (Task 3, Step 4).
- Un build nuevo debe versionar y limpiar la precaché para no combinar recursos incompatibles (Task 2, Step 7 y Task 3, Step 5).
- Un navegador sin service workers debe seguir usando el blog online sin errores (Task 2, Steps 1-4).

---

### Task 1: Manifiesto e iconos de instalación

**Files:**
- Create: `app/manifest.ts`
- Create: `app/manifest.test.ts`
- Create: `public/icons/icon-192.png`
- Create: `public/icons/icon-512.png`

**Interfaces:**
- Consumes: `site` desde `@/lib/site` y la marca `</>` de `app/icon.svg`.
- Produces: `default function manifest(): MetadataRoute.Manifest`, servido por Next.js como manifiesto web.

- [ ] **Step 1: Write the failing manifest test**

Crear `app/manifest.test.ts` con una prueba llamada `declares an installable standalone blog`. Debe importar `manifest` y comprobar `name: site.title`, `short_name: site.name`, `description: site.description`, `start_url: "/"`, `scope: "/"`, `display: "standalone"` y las entradas PNG `192x192` y `512x512` con tipo `image/png`.

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm exec vitest run app/manifest.test.ts`
Expected: FAIL porque `app/manifest.ts` todavía no existe.

- [ ] **Step 3: Implement the manifest and static icons**

Exportar la función con la interfaz indicada. Usar `background_color` y `theme_color` coherentes con la superficie clara actual, e iconos `any` y `maskable` con fondo `#101014`. Derivar los dos PNG del mismo logotipo `</>` existente, sin rediseñarlo ni introducir una dependencia de imágenes en runtime.

- [ ] **Step 4: Run the focused tests**

Run: `pnpm exec vitest run app/manifest.test.ts`
Expected: PASS; ambos archivos de icono existen con las dimensiones declaradas.

- [ ] **Step 5: Commit**

```bash
git add app/manifest.ts app/manifest.test.ts public/icons/icon-192.png public/icons/icon-512.png
git commit -m "feat: add installable web app manifest"
```

### Task 2: Precaché versionada y registro del service worker

**Files:**
- Modify: `package.json`
- Modify: `pnpm-lock.yaml`
- Modify: `next.config.ts`
- Modify: `app/layout.tsx`
- Create: `app/sw.ts`
- Create: `components/service-worker-register.tsx`
- Create: `components/service-worker-register.test.tsx`

**Interfaces:**
- Consumes: el manifiesto de Task 1 y las páginas estáticas ya generadas por `app/blog/[slug]/page.tsx`.
- Produces: `/sw.js`; `ServiceWorkerRegister(): null`, incluido una vez dentro de `ThemeProvider` en el layout.

- [ ] **Step 1: Write the failing registration tests**

Añadir el docblock `// @vitest-environment jsdom`. Probar que, en producción y con `navigator.serviceWorker` disponible, el componente registra exactamente `/sw.js`; probar también que no falla ni registra nada cuando la API no existe. Simular la API con `Object.defineProperty`, restaurar mocks y entorno después de cada prueba.

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm exec vitest run components/service-worker-register.test.tsx`
Expected: FAIL porque el componente todavía no existe.

- [ ] **Step 3: Add Serwist and implement the worker**

Instalar `@serwist/next` y `serwist` en la misma versión `9.6.0`, más los tipos de service worker requeridos por TypeScript. En `app/sw.ts`, crear una instancia de `Serwist` con `self.__SW_MANIFEST`, `skipWaiting: true`, `clientsClaim: true`, `navigationPreload: true` y `runtimeCaching: defaultCache`, y registrar sus listeners. Declarar `__SW_MANIFEST` con los tipos `PrecacheEntry` y `SerwistGlobalConfig`, sin `any`.

- [ ] **Step 4: Wire the production build and registration**

Envolver `nextConfig` con `withSerwistInit({ swSrc: "app/sw.ts", swDest: "public/sw.js", disable: process.env.NODE_ENV === "development", register: false })`, conservando `images` y `outputFileTracingIncludes`. Implementar `ServiceWorkerRegister` con un único `useEffect`: retorna `null`, sale sin registrar en desarrollo o si falta la API, y registra `/sw.js` en producción. Montarlo desde `app/layout.tsx`.

- [ ] **Step 5: Run focused tests and static checks**

Run: `pnpm exec vitest run components/service-worker-register.test.tsx && pnpm typecheck && pnpm lint`
Expected: PASS sin errores; en particular, no debe requerirse un cast `any` para el scope del worker.

- [ ] **Step 6: Build and verify generated artifacts**

Run: `pnpm build`
Expected: build correcto y `public/sw.js` generado. Comprobar también que el número de `.next/server/app/blog/*.html` coincide con los publicados en `content/posts/*.md`; si difiere, seguir la instrucción del repositorio: `rm -rf .next/cache && pnpm build`.

- [ ] **Step 7: Inspect cache versioning**

Comprobar que el worker generado contiene entradas de precaché con revisión para los recursos del build y limpieza de precachés antiguas. No fijar hashes en el código fuente: deben proceder del build.

- [ ] **Step 8: Commit**

```bash
git add package.json pnpm-lock.yaml next.config.ts app/layout.tsx app/sw.ts components/service-worker-register.tsx components/service-worker-register.test.tsx
git commit -m "feat: precache blog for offline reading"
```

### Task 3: Verificación offline de extremo a extremo

**Files:**
- Verify only: `public/sw.js`, páginas generadas y cachés del navegador.
- No se modificarán artículos ni se añadirá un framework E2E al proyecto.

**Interfaces:**
- Consumes: el build de producción y `/sw.js` de Task 2.
- Produces: evidencia de lectura offline y una regresión detectable antes de dar la funcionalidad por terminada.

- [ ] **Step 1: Start production and install the worker**

Ejecutar `pnpm start` tras el build. En un contexto limpio de Chromium, abrir la home online y esperar a `navigator.serviceWorker.ready`; verificar que `/manifest.webmanifest` y `/sw.js` responden correctamente y que el manifiesto ofrece los iconos de instalación.

- [ ] **Step 2: Open an unvisited article offline**

Seleccionar un artículo generado que no se haya navegado durante el paso anterior, activar `context.setOffline(true)` y abrir directamente su URL en una página nueva.
Expected: se muestran su título y contenido completo sin peticiones de red satisfactorias.

- [ ] **Step 3: Follow internal article navigation offline**

Desde ese artículo, seguir el enlace «Anterior» o «Siguiente» y volver a la home mediante la navegación interna.
Expected: las navegaciones RSC muestran los artículos y la home almacenados; no aparece la página de error offline del navegador.

- [ ] **Step 4: Verify image caching behavior**

Volver online, mostrar una portada local y desconectar antes de recargar ese artículo.
Expected: la portada ya mostrada aparece desde caché. Comprobar además que una imagen nunca solicitada no impide leer el texto offline; no se exige que esa imagen aparezca.

- [ ] **Step 5: Verify update hygiene and complete checks**

Confirmar en Application/Cache Storage que los nombres de precaché están versionados y que no quedan precachés obsoletas tras activar un worker nuevo. Después ejecutar `pnpm test`, `pnpm typecheck`, `pnpm lint` y `pnpm build`.
Expected: todos los comandos terminan correctamente y la validación offline anterior sigue pasando sobre el build final.

- [ ] **Step 6: Review the final diff**

Run: `git status --short && git diff --stat HEAD~2..HEAD`
Expected: solo aparecen los archivos PWA previstos y sus pruebas; no hay cambios en `content/posts/`, `lib/posts.server.ts`, artefactos `.next` ni `public/sw.js` generado.
