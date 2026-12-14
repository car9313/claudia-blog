---
title: "Tests contra una base real en memoria (y por qué un mock no sirve)"
date: "2026-12-14"
excerpt: "Cómo probar los constraints de tu base con Vitest y SQLite en memoria, usando el mismo DDL versionado que producción."
category: "Tutorial"
tags: [testing, vitest, sqlite, drizzle]
author: "Claudia"
---

Si escribís un test con un mock de la base, el test te va a decir lo que vos quisiste. Por eso los momentos más valiosos de un proyecto son cuando el test **toca una base de verdad** — y hoy se puede hacer sin instalar un servidor y en menos de un segundo.

## El problema del mock

Supongamos que querés probar que un email no puede reservar dos veces el mismo evento. Con un mock:

```ts
const fakeDb = { insert: vi.fn().mockResolvedValue(undefined) };
```

¿Qué estás probando ahí? Que tu función llama a `insert`. Nada más. Si mañana alguien borra el `UNIQUE` de la tabla, el test sigue verde. El mock **no sabe** que existe una regla: te devuelve el mundo que vos le pediste.

Un constraint, en cambio, solo se puede probar de una forma: intentando violarlo de verdad.

## SQLite en memoria + el DDL versionado

La receta es corta:

```ts
import { createClient, type Client } from '@libsql/client';
import { drizzle, type LibSQLDatabase } from 'drizzle-orm/libsql';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import * as schema from './schema';

let client: Client;
let db: LibSQLDatabase<typeof schema>;

beforeAll(async () => {
  client = createClient({ url: 'file::memory:' });        // 1. base efímera
  db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: './drizzle' });    // 2. mismo DDL que prod
  await client.execute('PRAGMA foreign_keys = ON');        // 3. activar FK
});

afterAll(() => {
  client.close();
});
```

Tres decisiones que importan:

1. **`file::memory:`** es una base SQLite que vive en la memoria del proceso. No toca tu base de desarrollo, no deja archivos, se descarta al terminar.
2. **`migrate()` con la carpeta `drizzle/`** aplica exactamente las mismas migraciones que van a producción. Si alguien cambia el schema y no genera la migración, el test va a probar el DDL viejo y los tests nuevos fallan: la red funciona en los dos sentidos.
3. **`PRAGMA foreign_keys = ON`** porque las foreign keys de SQLite hay que activarlas por conexión (libSQL ya las trae activas, pero si cambiás de driver conviene no depender de eso).

## Probar que la base rechaza

Drizzle envuelve el error del driver. Cuando intentás un insert duplicado, el `message` de primer nivel dice `Failed query: …`; el texto real del constraint está en la cadena de `cause`. Por eso hace falta un helper:

```ts
function constraintMessages(error: unknown): string {
  const messages: string[] = [];
  let current: unknown = error;
  while (current instanceof Error) {
    messages.push(current.message);
    current = current.cause;
  }
  return messages.join('\n');
}

async function expectConstraintViolation(promise: Promise<unknown>, pattern: RegExp) {
  const error = await promise.then(
    () => {
      throw new Error('Se esperaba una violación de constraint y la query pasó');
    },
    (caught: unknown) => caught,
  );
  expect(constraintMessages(error)).toMatch(pattern);
  return error;
}
```

Fijate que la lógica está **dada vuelta**: el éxito no es que la operación funcione, es que **falle por la razón correcta**. Y el `pattern` exige que el mensaje nombre el constraint esperado.

Así queda el test:

```ts
it('rechaza un slug repetido', async () => {
  await insertNote({ slug: 'slug-unico' });
  await expectConstraintViolation(insertNote({ slug: 'slug-unico' }), /UNIQUE constraint failed/);
});
```

## El control negativo: ¿el test puede fallar?

Un test que siempre pasa no prueba nada. La forma de estar seguro es romper la regla a propósito y ver si el test se pone rojo.

Una vez lo hice así: apagué las foreign keys con `PRAGMA foreign_keys = OFF` y volví a correr la suite. Los dos tests que dependían de las FK fallaron — los demás siguieron verdes. Eso demuestra dos cosas a la vez: que los tests verifican el enforcement real, y que cada test cubre lo que dice cubrir.

## Dos detalles que me costaron tiempo

**`$defaultFn(now)` no es un default de la base.** En Drizzle, esto:

```ts
createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date())
```

es un valor por defecto que se aplica **en el cliente de Drizzle**, en TypeScript. Si hacés un `INSERT` por SQL crudo y no pasás `created_at`, la base lo rechaza por `NOT NULL`. En un test con inserts crudos hay que pasar la fecha a mano.

**No uses el singleton.** `lib/db/client.ts` apunta al archivo de desarrollo (`.data/dev.db`). En los tests creá tu propio `createClient` en memoria: si compartís el singleton, un test puede ensuciar tu base real y, peor, los tests dejan de ser independientes.

## Para llevarte

- Un mock no puede probar un constraint; la base en memoria, sí.
- `file::memory:` + `migrate()` + `PRAGMA foreign_keys = ON` es todo el setup.
- El éxito de un test de constraint es que **falle nombrando la regla**.
- Desenvolvé `error.cause` para ver el mensaje real de la base.
- Hacé el control negativo: si nunca viste el test en rojo, no sabés si sirve.
