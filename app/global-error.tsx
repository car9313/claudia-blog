"use client";

import { useEffect } from "react";

/**
 * Last-resort boundary: it replaces the root layout, so it must render its own
 * `<html>`/`<body>` and cannot rely on providers. Styles come from
 * `app/globals.css`, which Next still loads with this document.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Error fatal al renderizar el sitio:", error);
  }, [error]);

  return (
    <html lang="es">
      <body className="min-h-screen bg-background text-foreground font-sans antialiased">
        <main className="min-h-screen flex flex-col items-center justify-center gap-6 px-4 text-center">
          <div className="space-y-3">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-balance">
              Algo salió mal
            </h1>
            <p className="text-muted-foreground text-pretty max-w-md mx-auto">
              El sitio no pudo cargarse. Probá de nuevo en unos segundos.
            </p>
            {error.digest && (
              <p className="text-sm text-muted-foreground">
                Código del error:{" "}
                <span className="font-mono">{error.digest}</span>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium transition-all hover:bg-primary/90"
          >
            Reintentar
          </button>
        </main>
      </body>
    </html>
  );
}
