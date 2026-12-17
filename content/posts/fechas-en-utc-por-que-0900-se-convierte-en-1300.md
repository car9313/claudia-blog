---
title: "Por qué tu 09:00 se guardaba como 13:00: fechas, husos y UTC"
date: "2026-12-14"
excerpt: "Un bug real: el horario de un evento se corría según el huso del servidor. Cómo encontrarlo y cómo evitarlo para siempre."
category: "Next.js"
tags: [fechas, utc, zonas-horarias, nextjs]
author: "Claudia"
---

El bug se veía así: alguien creaba un evento de 09:00 a 18:00 y la página mostraba "13:00 – 00:00". Los datos estaban bien guardados. El problema era **quién interpretaba la hora y con qué huso**.

## Qué pasa cuando escribís una fecha sin zona

En JavaScript, `new Date('2026-03-15T09:00')` — sin `Z` ni offset — se interpreta como **hora local del entorno donde corre el código**. Ese entorno puede ser tu máquina, un servidor en otra región o un contenedor con `TZ` distinto.

Mi máquina estaba en UTC−5. Entonces:

```
'2026-03-15T09:00'  →  2026-03-15T14:00:00.000Z   (09:00 local = 14:00 UTC)
```

Se guardó 14:00 UTC. Y la pantalla formateaba el valor **en UTC**, a propósito, así que mostraba "14:00". El mismo dato, leído con dos reglas distintas: escrita como local, mostrada como UTC.

## La regla que evita todo esto

Hay dos decisiones que conviene tomar una vez y no volver a discutirlas:

1. **Guardar siempre en UTC.** Guardar el instante como epoch en milisegundos (un entero) y convertirlo a `Date` al leerlo. En el schema se ve como:

   ```ts
   createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull()
   ```

2. **Formatear siempre en UTC**, en un solo lugar:

   ```ts
   export function formatEventDate(value: Date): string {
     return new Intl.DateTimeFormat('es-AR', { dateStyle: 'long', timeZone: 'UTC' }).format(value);
   }

   export function formatEventTime(value: Date): string {
     return new Intl.DateTimeFormat('es-AR', {
       hour: '2-digit',
       minute: '2-digit',
       hour12: false,
       timeZone: 'UTC',
     }).format(value);
   }
   ```

Con esas dos cosas, **el huso del servidor deja de importar**. Si el dato se escribió como UTC y se muestra como UTC, un servidor en Tokio y tu notebook muestran lo mismo.

## El arreglo: interpretar también como UTC

El problema no era solo el formateo: el valor se guardaba mal. La entrada del formulario venía como dos campos separados —fecha `2026-03-15` y hora `09:00`— y al juntarlos se perdía la zona. La solución fue forzarla cuando no viene:

```ts
function withUtcZone(value: string): string {
  const trimmed = value.trim();
  const hasTime = trimmed.includes('T');
  const hasZone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(trimmed);
  return hasTime && !hasZone ? `${trimmed}Z` : trimmed;
}

function parseDateTime(date: string, time: string): Date | null {
  const value = time ? `${date}T${time}` : date;
  const parsed = new Date(withUtcZone(value));
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}
```

Tres cosas que hace bien ese helper y vale la pena copiar:

- Si el usuario ya mandó una zona (`...Z` o `+02:00`), **no la pisa**: la respeta.
- Si solo vino la fecha (`2026-03-15`), la deja como está: una fecha sin hora ya es UTC por especificación.
- Si vino hora sin zona, le agrega `Z`.

Y hay una cuarta que apareció en la revisión: un cliente podía mandar `2026-03-15 09:00` con un **espacio** en vez de `T`. Ese formato no tenía `T`, así que `hasTime` daba `false` y volvía el mismo corrimiento. Se arregla normalizando el espacio a `T` antes de mirar:

```ts
const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(trimmed)
  ? trimmed.replace(' ', 'T')
  : trimmed;
```

## Cómo probarlo de forma que no te mienta

Un test de fechas en tu máquina pasa o falla según tu huso, y eso es justo lo que no querés. Dos ideas:

- **Correlo con distintos `TZ`.** En Unix, `TZ=Pacific/Kiritimati pnpm test` (UTC+14) y `TZ=America/Argentina/Buenos_Aires pnpm test`. Si el código está bien, los dos dan verde.
- **Afirmá el ISO exacto**, no un formato "parecido":

  ```ts
  expect(result.event.startsAt.toISOString()).toBe('2026-03-15T09:00:00.000Z');
  expect(formatEventTime(result.event.startsAt)).toBe('09:00');
  ```

  El primer assert dice "se guardó bien". El segundo dice "se muestra igual a lo que la persona escribió". Sin el segundo, el bug podría esconderse en el formateo.

## Para llevarte

- Una fecha sin zona se interpreta como **local**; el resultado depende de dónde corre el código.
- Guardá en UTC (epoch en milisegundos) y formateá en UTC en un solo lugar.
- Si el input no trae zona, **agregá `Z`**; si la trae, respetala.
- Probá con dos husos distintos y afirmá el ISO exacto.
