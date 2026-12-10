"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ImageIcon, RefreshCw } from "lucide-react";

interface BlogImageClientProps {
  retryDelayMs?: number;
}

/**
 * BlogImageClient (mejorado)
 * - Encuentra su <img> desde su propio ref: sube al wrapper `[data-blog-image]` y
 *   consulta el <img> de ese wrapper. Dos imágenes idénticas no comparten estado.
 * - Detecta imagen ya fallida al montar (img.complete && naturalWidth === 0).
 * - Oculta <img> roto y muestra overlay con botón reintentar.
 * - No cambia la jerarquía DOM (no provoca hydration mismatch).
 */
export default function BlogImageClient({
  retryDelayMs = 200,
}: BlogImageClientProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [hasError, setHasError] = useState<boolean>(false);
  const [attempt, setAttempt] = useState<number>(0);

  const findImage = useCallback((): HTMLImageElement | null => {
    const wrapper = rootRef.current?.closest("[data-blog-image]");
    return wrapper?.querySelector("img") ?? null;
  }, []);

  useEffect(() => {
    const img = findImage();
    if (!img) return;

    let mounted = true;

    const onLoad = () => {
      if (!mounted) return;
      // fade in
      img.style.visibility = "visible";
      img.style.opacity = "1";
      img.style.transition = "opacity 300ms ease";
      setIsLoaded(true);
      setHasError(false);
    };

    const onError = () => {
      if (!mounted) return;
      // hide the broken img to avoid browser broken-icon
      img.style.visibility = "hidden";
      img.style.opacity = "0";
      setHasError(true);
      setIsLoaded(false);
    };

    // Attach listeners first (so we don't miss events that occur immediately after)
    img.addEventListener("load", onLoad);
    img.addEventListener("error", onError);

    // Then inspect state synchronously:
    // If already complete:
    if (img.complete) {
      // naturalWidth === 0 => failed to load
      if (img.naturalWidth === 0) {
        // force the error handling path
        onError();
      } else {
        // already loaded (cache)
        onLoad();
      }
    } else {
      img.style.opacity = "0";
      img.style.visibility = "visible";
    }

    return () => {
      mounted = false;
      img.removeEventListener("load", onLoad);
      img.removeEventListener("error", onError);
    };
  }, [attempt, findImage]);

  const handleRetry = () => {
    const img = findImage();
    if (!img) return;

    // show loader / hide previous overlay
    setHasError(false);
    setIsLoaded(false);

    // Cache-bust: append timestamp or counter
    const rawSrc = img.getAttribute("src") ?? "";
    const cleanSrc = rawSrc.replace(/([?&])_r=\d+/g, "").replace(/[?&]$/, "");
    const separator = cleanSrc.includes("?") ? "&" : "?";
    const newSrc = `${cleanSrc}${separator}_r=${Date.now()}`;
    // Assign new src to force reload
    img.src = newSrc;

    // bump attempt so effect re-attaches listeners
    // small delay to allow browser to start loading
    setTimeout(() => setAttempt((s) => s + 1), retryDelayMs);
  };

  return (
    // The overlay is not aria-hidden: the loader is visible content and the error
    // state must reach assistive tech. Each state carries its own semantics below.
    <div
      ref={rootRef}
      className="absolute inset-0 flex items-center justify-center pointer-events-none"
    >
      {/* Error overlay */}
      {hasError && (
        <div
          role="alert"
          className="pointer-events-auto w-full h-full flex items-center justify-center"
        >
          <div className="max-w-2xl w-full text-center bg-white/90 dark:bg-slate-900/70 border border-border rounded-lg p-6 mx-4">
            <div className="flex flex-col items-center gap-3">
              <div className="p-3 rounded-full bg-muted/10">
                <ImageIcon className="w-6 h-6 text-muted-foreground" aria-hidden="true" />
              </div>
              <div className="text-sm text-muted-foreground">
                Imagen no disponible
              </div>

              <button
                onClick={handleRetry}
                className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20"
                type="button"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Reintentar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loader */}
      {!hasError && !isLoaded && (
        <div
          role="status"
          className="pointer-events-none w-full h-full flex items-center justify-center"
        >
          <div className="animate-pulse motion-reduce:animate-none w-3/4 h-48 bg-muted/10 rounded-md" />
          <span className="sr-only">Cargando imagen</span>
        </div>
      )}
    </div>
  );
}
