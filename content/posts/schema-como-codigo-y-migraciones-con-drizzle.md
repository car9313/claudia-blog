---
title: "Schema como código y migraciones versionadas con Drizzle"
date: "2026-12-14"
excerpt: "Por qué el modelo de datos se escribe en TypeScript y la base se construye con migraciones versionadas, no a mano."
category: "TypeScript"
tags: [drizzle, sqlite, migraciones, bases-de-datos]
author: "Claudia"
---

Cuando un proyecto crece, la base de datos se vuelve el lugar donde más fácil se rompe todo y donde menos se ve. Nadie recuerda qué columna se agregó en producción, en qué momento, ni por qué. Este artículo cuenta la forma de trabajar que evita eso: **el schema es código y la base se construye con migraciones versionadas**.

## El problema de cambiar la base "a mano"

Imaginá que querés agregar una columna a la tabla de eventos. Abrís el gestor de base de datos, corrés un `ALTER TABLE`, funciona en tu máquina… y listo. Tres semanas después, alguien despliega en otro entorno y la columna no está. O peor: en producción existe con un tipo distinto que en tu máquina.

El problema no es el `ALTER TABLE`. El problema es que **ese cambio no quedó escrito en ningún lado**: no está en git, no se puede revisar, no se puede repetir, y nadie sabe qué se aplicó y qué no.

## La idea: el schema es la fuente de verdad

Con Drizzle, la estructura de la base se describe en un archivo TypeScript:

```ts
// lib/db/schema.ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const notes = sqliteTable('notes', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
});
```

Ese archivo no es un adorno: es **lo que la base tendría que ser**. Vos lo editás cuando querés cambiar el modelo; nunca tocás la base a mano.

> "¿Y cómo aparece la tabla en la base, entonces?" Con un paso que traduce el schema a SQL: la migración.

## Generar la migración

```bash
pnpm db:generate
```

Drizzle compara el schema que escribiste con lo que había antes y genera un archivo `.sql`:

```sql
CREATE TABLE `notes` (
  `id` text PRIMARY KEY NOT NULL,
  `slug` text NOT NULL,
  `title` text NOT NULL,
  `body` text NOT NULL,
  `created_at` integer NOT NULL
);
```

Ese archivo queda en `drizzle/0000_algo.sql` y **se commitea en git**. Ahí está la magia: el cambio en la base es un archivo de texto, revisable en un pull request, con fecha y autor.

## Aplicar la migración

```bash
pnpm db:migrate
```

Drizzle lee los `.sql` de `drizzle/`, mira cuáles ya aplicó —los anota en una tabla interna, `__drizzle_migrations`— y corre los que faltan. Si lo corrés dos veces seguidas, la segunda no hace nada: dice `migrations applied successfully` porque no quedó nada pendiente.

## Las tres reglas que hacen que esto funcione

**1. Una migración ya aplicada no se edita ni se borra.** Si te equivocaste, agregás una migración nueva que corrija. La excepción es un proyecto que todavía no salió a ningún entorno: ahí sí se puede regenerar la inicial.

**2. Leé el SQL generado antes de commitearlo.** Es la trampa más cara. Si renombrás una columna, el generador puede interpretar que la borraste y creaste otra (`DROP` + `ADD`) — y con eso perdés todos los datos de esa columna. El archivo es tu revisión; usala.

**3. El archivo de migración es el mismo en todos los entornos.** No hay "acá corremos esto y allá aquello". En tu máquina, en el CI y en producción se aplican los mismos archivos, en el mismo orden.

## Un detalle de desarrollo: la base no necesita internet

En desarrollo, la base puede ser un simple archivo local:

```ts
// lib/db/client.ts
export const LOCAL_DB_URL = 'file:./.data/dev.db';

export function resolveDatabaseUrl(): string {
  return process.env.TURSO_DATABASE_URL ?? LOCAL_DB_URL;
}
```

Si no hay variable de entorno, usa el archivo. Con eso, cualquiera clona el repo, corre `pnpm db:migrate` y tiene la base armada **sin configurar nada y sin conexión**. El mismo cliente habla con Turso (SQLite en la nube) cuando la URL viene por variable de entorno, así que no cambia una línea de código al desplegar.

Ojo con un detalle que me costó un rato: **libSQL no crea la carpeta** del archivo. Si `.data/` no existe, el error es `Unable to open connection to local database ./.data/dev.db: 14`. La solución es versionar la carpeta vacía con un `.data/.gitkeep`.

## Para llevarte

- El schema es código; la base es una consecuencia de aplicarlo.
- La migración es un archivo SQL versionado, revisable y repetible.
- Nunca se edita una migración ya aplicada.
- Siempre se lee el SQL que genera la herramienta antes de commitearlo.
