"use client";

import { useEffect } from "react";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Boundary for errors thrown while rendering a route. It keeps the site chrome
 * (root layout) in place and offers the only thing that can help: a retry.
 */
export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Error al renderizar la página:", error);
  }, [error]);

  return (
    <div className="min-h-[70svh] flex flex-col items-center justify-center gap-6 px-4 text-center">
      <div className="p-4 rounded-full bg-destructive/10">
        <TriangleAlert className="h-8 w-8 text-destructive" aria-hidden="true" />
      </div>

      <div className="space-y-3">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-balance">
          Algo salió mal
        </h1>
        <p className="text-muted-foreground text-pretty max-w-md mx-auto">
          No pudimos mostrar esta página. Probá de nuevo en unos segundos.
        </p>
        {error.digest && (
          <p className="text-sm text-muted-foreground">
            Código del error:{" "}
            <span className="font-mono">{error.digest}</span>
          </p>
        )}
      </div>

      <Button type="button" onClick={() => reset()} className="gap-2">
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        Reintentar
      </Button>
    </div>
  );
}
