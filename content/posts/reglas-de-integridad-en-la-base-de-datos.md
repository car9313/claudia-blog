---
title: "Las reglas que no se pueden violar viven en la base de datos"
date: "2026-12-14"
excerpt: "UNIQUE, CHECK y FOREIGN KEY: por qué la validación en el código no alcanza y cómo hacer que la base defienda la integridad sola."
category: "TypeScript"
tags: [sqlite, drizzle, integridad, constraints]
author: "Claudia"
---

Hay una frase que cambió cómo diseño tablas: **la validación en el código avisa antes; el constraint de la base dice nunca**.

Suena abstracto. Se entiende con un ejemplo concreto.

## Un email no puede reservar dos veces el mismo evento

La regla del negocio es obvia. La pregunta es **dónde** la escribís.

La forma intuitiva es en el código:

```ts
const existing = await db.query.bookings.findFirst({
  where: and(eq(bookings.eventId, id), eq(bookings.attendeeEmail, email)),
});

if (existing) {
  return { error: 'Ya tenés una reserva para este evento' };
}

await db.insert(bookings).values({ eventId: id, attendeeEmail: email });
```

Funciona… casi siempre. ¿Qué pasa si dos personas reservan al mismo tiempo? Las dos consultas ven "no existe" y las dos insertan: ahora hay dos reservas. ¿Y si alguien llama por otro camino —un script de migración, un panel de administración, un bug en otra parte— y no pasa por ese `if`? Tampoco lo detecta.

## La misma regla, dicha por la base

```ts
export const bookings = sqliteTable(
  'bookings',
  {
    id: text('id').primaryKey(),
    eventId: text('event_id').notNull().references(() => events.id, { onDelete: 'cascade' }),
    attendeeEmail: text('attendee_email').notNull(),
    status: text('status', { enum: BOOKING_STATUSES }).notNull().default('confirmed'),
  },
  (table) => [
    uniqueIndex('bookings_event_email_unique').on(table.eventId, table.attendeeEmail),
  ],
);
```

Ese `uniqueIndex` se convierte en un `UNIQUE` del SQL. Ahora la base **no acepta** dos filas con el mismo evento y el mismo email, no importa quién las escriba ni cuánto se esfuercen dos requests simultáneos: el segundo recibe `UNIQUE constraint failed`. El código puede seguir haciendo la consulta amable para dar un buen mensaje, pero la garantía ya no depende del código.

Pensalo como un mayordomo en la puerta: en vez de confiar en que todos los que entran se lean las reglas, el mayordomo no deja pasar al que no cumple.

## Los tres tipos de regla que vas a usar

**UNIQUE — algo no se repite.**

```ts
uniqueIndex('categories_name_unique').on(table.name)
```

Puede ser una columna o una combinación: `(event_id, attendee_email)` es "el mismo email no dos veces en el mismo evento, pero sí en eventos distintos".

**CHECK — los valores permitidos.**

El estado de una reserva solo puede ser `confirmed` o `cancelled`. En Drizzle se escribe así:

```ts
status: text('status', { enum: ['confirmed', 'cancelled'] }).notNull()
```

**Y acá está la trampa:** el `enum` de Drizzle **es solo de TypeScript**. Un `INSERT` hecho por SQL crudo —o por un cliente que no pasa por los tipos— manda `status = 'bogus'` y entra sin quejarse. Para que la base lo impida hace falta un `CHECK` de verdad en el DDL:

```ts
import { check } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

function enumCheck(name: string, column: SQLiteColumn, values: readonly string[]) {
  // DDL, no query: los valores tienen que ir literales.
  const list = sql.raw(values.map((v) => `'${v}'`).join(', '));
  return check(name, sql`${column} in (${list})`);
}
```

Un detalle que descubrí: si usás `sql` con un string normal, Drizzle interpola un placeholder (`in (?, ?)`) y SQLite lo rechaza dentro de un `CREATE TABLE`. Los valores tienen que ir como texto literal; por eso `sql.raw`.

**FOREIGN KEY — apuntar a algo que existe.**

```ts
categoryId: text('category_id').references(() => categories.id, { onDelete: 'set null' })
```

Una nota no puede apuntar a una categoría que no existe (la base lo rechaza con `FOREIGN KEY constraint failed`). Y `onDelete` decide qué pasa cuando se borra la categoría: `set null` deja la nota sin categoría, `cascade` se lleva las notas. Esa decisión es de diseño, no de sintaxis: ¿querés perder las notas si borrás su categoría? Depende.

## Cómo comprobar que la base se defiende de verdad

Escribí un script chiquito que intente meter datos inválidos **a propósito** y muestre si la base los rechaza:

```ts
try {
  await db.execute({
    sql: 'insert into notes (id, slug, title, body, status) values (?, ?, ?, ?, ?)',
    args: ['x1', 'x1', 'Prueba', 'cuerpo', 'bogus'],
  });
  console.log('FALLA: la escritura entró');
} catch (error) {
  console.log('OK rechazado:', error.message);
}
```

La salida es el error `SQLITE_CONSTRAINT: CHECK constraint failed: notes_status_check`. Fijate el detalle: el mensaje **nombra el constraint**. Eso permite verificar que el rechazo venga de la regla correcta y no de otra casualidad — si fallara por un `NOT NULL`, por ejemplo, el chequeo no valdría.

Hay una trampa más con Drizzle: cuando usás el ORM, el error de la base queda envuelto. El `message` de primer nivel dice `Failed query: …`; el texto real del constraint vive en `error.cause`. Hay que recorrer la cadena de causas para verlo.

## Para llevarte

- La regla que no se puede violar se escribe en la base: `UNIQUE`, `CHECK`, `FOREIGN KEY`.
- El `enum` de Drizzle es solo de TypeScript; para que la base lo impida hace falta un `CHECK` real.
- El error que devuelve la base nombra el constraint: usalo para verificar de verdad.
- Decidir `cascade` o `set null` es una decisión de producto, no un detalle.
