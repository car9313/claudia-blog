"use client";

import { useState } from "react";
import type { ReactNode } from "react";

type AnimationDemoProps = {
  /** Marcado real de la demo, con su clase real. */
  children: ReactNode;
  /**
   * Botón «Repetir»: cambia la `key` del contenedor, así que React lo desmonta
   * y la animación de entrada vuelve a correr. Solo para demos que animan al
   * montar; en un hover no repetiría nada.
   */
  replay?: boolean;
  /** Texto del botón que deja a la vista el estado final del hover. */
  endStateLabel?: string;
};

/* /animaciones es una herramienta de revisión, no una pieza del sitio: la
   autora necesita volver a ver una animación sin recargar la página y ver el
   resultado de un hover sin perseguir el ratón. Ambas cosas son estado de
   cliente y su valor inicial es declarativo, así que el HTML del servidor y el
   primer render del cliente coinciden: no hay desajuste de hidratación. */
export function AnimationDemo({ children, replay, endStateLabel }: AnimationDemoProps) {
  const [replayKey, setReplayKey] = useState(0);
  const [showEndState, setShowEndState] = useState(false);

  const buttonClassName =
    "border border-border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary aria-pressed:border-primary/60 aria-pressed:text-primary";

  return (
    <div>
      {(replay || endStateLabel) && (
        <div className="mb-3 flex flex-wrap items-center gap-3">
          {replay && (
            <button
              type="button"
              onClick={() => setReplayKey((count) => count + 1)}
              className={buttonClassName}
            >
              Repetir
            </button>
          )}

          {endStateLabel && (
            <button
              type="button"
              aria-pressed={showEndState}
              onClick={() => setShowEndState((shown) => !shown)}
              className={buttonClassName}
            >
              {endStateLabel}
            </button>
          )}
        </div>
      )}

      <div key={replayKey} data-demo-state={showEndState ? "shown" : "idle"}>
        {children}
      </div>
    </div>
  );
}
