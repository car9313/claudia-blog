# PWA con lectura offline

## Intención

Convertir el blog en una PWA instalable que permita leer cualquier artículo sin conexión después de una primera visita online. El contenido sigue siendo Markdown y se publica con el flujo actual; no se busca crear una aplicación nativa.

## Alcance

- Manifiesto web e iconos para que los navegadores compatibles puedan instalar el blog.
- Service worker registrado desde el layout, activo en producción y sin interferir con `next dev`.
- Precaché versionada de la home, los artículos estáticos y los recursos esenciales generados por Next.js.
- Navegación offline tanto al abrir una URL de artículo como al seguir enlaces internos.
- Imágenes de artículos almacenadas en caché cuando se muestran, en vez de descargarlas todas durante la instalación.
- Actualización de la caché en cada despliegue, eliminando las versiones antiguas.

## Fuera de alcance

- Botón propio de instalación, notificaciones push, sincronización en segundo plano y publicación offline.
- Cambios visuales, de navegación o en el formato de los artículos.
- Garantizar disponibilidad permanente: el navegador puede expulsar el almacenamiento y la primera carga siempre necesita conexión.

## Enfoques considerados

1. **Cachear solo las páginas visitadas.** Es la opción más pequeña, pero no cumple el objetivo de abrir cualquier artículo offline.
2. **Service worker y manifiesto de precaché escritos a mano.** Evita dependencias, pero exige mantener los hashes y rutas internas generados por Next.js y tratar correctamente sus respuestas de navegación.
3. **Serwist integrado con el build de Next.js.** Genera la precaché versionada a partir del build y aporta estrategias de caché para los recursos y la navegación de Next.js. Es el enfoque elegido; las imágenes usarán caché en tiempo de ejecución.

## Diseño aprobado

- Añadir la integración de Serwist a `next.config.ts` y un service worker en `app/sw.ts`.
- Registrar `/sw.js` desde un componente cliente pequeño incluido en `app/layout.tsx`.
- Declarar el manifiesto con la convención de App Router y reutilizar la identidad visual existente, añadiendo solo los tamaños de icono necesarios para instalación.
- Mantener la generación estática actual de `app/blog/[slug]/page.tsx`; no modificar `lib/posts.server.ts` ni los Markdown.
- Probar la lógica añadida con Vitest cuando sea posible y validar el comportamiento real sobre `next build` + `next start`: instalar el service worker online, desconectar el navegador, recargar la home, abrir artículos no visitados y seguir enlaces entre artículos.

## Criterios de aceptación

- La aplicación es instalable y expone nombre, colores e iconos coherentes con el blog.
- Tras una primera carga online, todos los artículos publicados en ese build se pueden leer sin red.
- Los enlaces internos entre artículos también funcionan offline.
- Una imagen no visitada puede no aparecer offline; una ya mostrada sí debe aparecer.
- Un despliegue nuevo actualiza la caché sin mezclar recursos incompatibles de builds distintos.
- Lint, typecheck, pruebas y build siguen pasando.
