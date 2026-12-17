---
title: "Seed idempotente y desarrollo sin red: la base que se arma sola"
date: "2026-12-14"
excerpt: "Cómo tener una base lista para usar con un comando, que no duplique datos al repetirlo y que no necesite internet para levantar."
category: "Tutorial"
tags: [sqlite, seed, entorno, desarrollo]
author: "Claudia"
---

Hay dos cosas que hacen la diferencia entre "cloné el repo y en dos minutos tengo la app andando" y "cloné el repo y estoy una tarde peleando con el entorno": un **seed idempotente** y una **base que no depende de la red**.

## Qué es un seed

Un *seed* (semilla) es un conjunto de datos de ejemplo que cargás en la base para que la app no esté vacía cuando la abrís por primera vez: algunos eventos, un usuario de prueba, un par de categorías.

```ts
const SEED_CATEGORIES: NewCategory[] = [
  { id: 'cat_general', name: 'General' },
  { id: 'cat_guides', name: 'Guías' },
];

async function main() {
  await db.insert(schema.categories).values(SEED_CATEGORIES).onConflictDoNothing();
  await db.insert(schema.notes).values(SEED_NOTES).onConflictDoNothing();
  console.log('Seed listo');
}
```

## Idempotente: correrlo dos veces no duplica

La palabra difícil para una idea simple: **idempotente** significa que hacer lo mismo dos veces da el mismo resultado que hacerlo una vez. Si corrés `pnpm db:seed` diez veces, seguís teniendo los mismos 6 eventos, no 60.

La forma más simple es `onConflictDoNothing()`: si la fila ya existe por su clave primaria (o por un unique), no hace nada. Los datos del seed tienen **ids fijos** (`cat_general`, `note_welcome`) justamente para que el conflicto exista y la operación sea repetible.

¿Por qué importa? Porque los scripts de desarrollo se corren muchas veces, a veces sin querer, y un seed que duplica te llena la base de basura de la que después no sabés cómo salir. Y porque el comando se puede correr en el CI sin miedo.

## La base que no necesita internet

En desarrollo, la base es un archivo dentro del proyecto:

```ts
export const LOCAL_DB_URL = 'file:./.data/dev.db';

export function resolveDatabaseUrl(): string {
  return process.env.TURSO_DATABASE_URL ?? LOCAL_DB_URL;
}
```

Si no hay ninguna variable de entorno definida, se usa el archivo local. Consecuencias prácticas:

- No hay que crear un `.env` para arrancar. `dir .env*` no muestra nada y la app funciona igual.
- No hay que registrarse en ningún servicio ni esperar una conexión.
- El proyecto levanta aunque la VPN o el proxy corporativo te corten la salida a internet.
- En producción, exportás `TURSO_DATABASE_URL` y el **mismo cliente** habla con Turso: no hay una rama "modo dev" en el código.

Eso sí: la carpeta del archivo tiene que existir. libSQL **no crea el directorio**; si `.data/` no está, el error es `Unable to open connection to local database ./.data/dev.db: 14` (`SQLITE_CANTOPEN`). La solución es versionar la carpeta vacía con un `.data/.gitkeep` y que el `.gitignore` ignore el archivo pero no la carpeta:

```gitignore
/.data/*
!/.data/.gitkeep
```

## El comando que mira la base

Además de `db:migrate` y `db:seed` hay un tercero, `pnpm db:check`, que sirve para dos cosas: ver qué hay cargado y probar que los constraints de verdad rechazan lo inválido. Es una herramienta manual: no reemplaza a los tests del gate, es la lupa para cuando querés mirar con tus ojos.

## Para llevarte

- Seed = datos de ejemplo para que la app no arranque vacía.
- Idempotente = correrlo dos veces da lo mismo. Se logra con `onConflictDoNothing()` y ids fijos.
- La base local en un archivo saca la red del medio en desarrollo; en producción se cambia solo la URL.
- libSQL no crea la carpeta del archivo: versioná `.data/.gitkeep`.
