---
title: "El gate verde que mentía: cuando los tests pasan y los bugs están"
date: "2026-12-14"
excerpt: "Tenía 20 tests en verde y un gate que no dejaba pasar nada roto. Igual había dos bugs bloqueantes. La historia de cómo aparecieron y qué aprendí."
category: "Tutorial"
tags: [testing, calidad, verificación, code-review]
author: "Claudia"
---

Este es el artículo que más me costó aprender, y por eso el que más vale la pena contar.

Tenía el gate completo en verde: typecheck sin errores, lint limpio, **20 tests pasando**, build de producción exitoso. Todo indicaba que la base estaba lista. Pedí una verificación independiente —una persona o un agente que no vio cómo escribí el código— y encontró **siete defectos**. Dos eran bloqueantes.

## Los dos bugs que el gate no vio

**Bug 1: el campo que se descartaba en silencio.**

La API de crear un evento había cambiado: antes guardaba un campo `organizer` como texto libre; ahora usa un `organizerId` que apunta a una tabla de usuarios. El código nuevo lee `organizerId` y **simplemente no lee `organizer`**.

¿Qué pasa si un cliente viejo manda `organizer`? El servidor responde **201 Created** y el dato desaparece. El cliente cree que guardó algo que no está. Un `201` con datos perdidos es peor que un error: nadie se entera.

**Bug 2: la hora de fin caía en medianoche.**

El formulario tiene fecha, hora de inicio y hora de fin (opcional). Cuando no se manda hora de fin, el código calculaba el fin igual, con la hora vacía. La fecha `2026-03-15` con hora vacía se convierte en "medianoche del 15 de marzo". Resultado: un evento de 09:00 a 18:00 se veía en pantalla como **"13:00 – 00:00"** —terminaba antes de empezar—. Y sin hora de inicio, "00:00 – 00:00".

## Por qué los tests no lo encontraron

Mirá lo que probaban los tests:

- que la base rechaza un rol inválido (`CHECK`),
- que rechaza una reserva duplicada (`UNIQUE`),
- que rechaza una reserva de un evento inexistente (`FOREIGN KEY`),
- que formatea bien una fecha,
- que arma bien un slug.

Todo eso es **lo que yo había construido**. Los tests miraban las reglas del modelo y los formateadores. Nadie miraba **lo que entra**: el formulario que llega a la función, campo por campo.

Esa es la lección: el camino feliz es el más fácil de probar y el que menos bugs esconde. Los bugs viven en los bordes —el campo que ya no manda nadie, el campo que se manda vacío, el que llega con otro formato—.

## La prueba de que la verificación sirvió

No me alcanzaba con "lo arreglé". ¿Cómo saber que el arreglo era real y no una casualidad?

El verificador escribió sus propias pruebas (probes), las corrió contra el código corregido —pasaron 23— y después las corrió contra el commit anterior a las correcciones: **fallaron 14**. Esa es la diferencia entre "mis tests pasan" y "mis tests pueden fallar". Un test que nunca falla no informa nada.

En el camino también aparecieron invariantes que yo no había verificado tan fino:

- el archivo de la base **no cambia** (mismo hash) después de cada rechazo: un `400` no escribe nada ni a medias;
- la función de subida de imagen **no se llama** en ninguna entrada rechazada: no se gasta una subida por cada formulario inválido;
- la migración regenerada es **byte a byte idéntica** a la commiteada.

## Qué cambié en mi forma de trabajar

1. **Un test por regla de entrada, no solo por camino feliz.** Si una función recibe un formulario, probá: el campo bien, el campo faltante, el campo con un valor viejo, el campo con un tipo raro.
2. **Lo que se rechaza tiene que decir por qué.** El campo heredado ahora responde `400` explicando qué mandar en su lugar. Nunca un `201` silencioso.
3. **Los errores de la base no son 500.** Un `organizerId` que no existe, una capacidad que no es número: se validan antes y responden `400`, no revientan con el SQL en el cuerpo de la respuesta.
4. **Verificación independiente.** Alguien que no escribió el código mira distinto. No es desconfianza: es que el autor tiene el contexto en la cabeza y completa los huecos sin darse cuenta.
5. **Cada test nuevo, una prueba de que puede fallar.** Si escribís un test y no lo viste rojo nunca, todavía no sabés si sirve.

## Para llevarte

- Gate verde no significa "está bien": significa "lo que probé está bien".
- Probá las entradas, no solo el camino feliz. El bug está en el borde.
- Un rechazo tiene que explicar qué mandar en su lugar. Un `201` que pierde datos es peor que un error.
- Antes de creer en un test, vilo fallar.
