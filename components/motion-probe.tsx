"use client";

import { useSyncExternalStore } from "react";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/* La preferencia del sistema es una fuente externa: `useSyncExternalStore`
   suscribe en un efecto y se limpia al desmontar. El snapshot del servidor es
   `null`, así que el primer render del cliente coincide con el HTML y después
   llega el valor real, sin desajuste de hidratación ni setState en un efecto. */
function subscribe(onStoreChange: () => void) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", onStoreChange);

  return () => mediaQuery.removeEventListener("change", onStoreChange);
}

const getSnapshot = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;

const getServerSnapshot = () => null;

export function MotionProbe() {
  const reducedMotion = useSyncExternalStore<boolean | null>(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const answer = reducedMotion === null ? "Comprobando…" : reducedMotion ? "sí" : "no";

  return (
    <div
      aria-live="polite"
      className="mt-8 border border-border px-4 py-3 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground"
    >
      <p>
        Movimiento reducido:{" "}
        <span className="normal-case tracking-normal text-foreground">{answer}</span>
      </p>
      <p className="mt-1 normal-case tracking-normal">{REDUCED_MOTION_QUERY}</p>
    </div>
  );
}
