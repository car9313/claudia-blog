"use client"

import { useSyncExternalStore } from "react"
import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTheme } from "next-themes"

const emptySubscribe = () => () => {}

/** True only after hydration: the server and the first client render get `false`. */
function useIsMounted(): boolean {
    return useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false,
    )
}

export function ThemeToggle() {
    // `theme` can be "system": toggling against it would jump to the opposite of
    // what the user is actually looking at. `resolvedTheme` is the rendered one.
    const { resolvedTheme, setTheme } = useTheme()
    // Nothing theme-dependent can render on the server: wait for the mount.
    // `useSyncExternalStore` gives `false` on the server and the first client
    // render, and `true` right after hydration, without setState-in-effect.
    const mounted = useIsMounted()

    if (!mounted) {
        return (
            <Button
                variant="link"
                size="icon"
                aria-hidden="true"
                tabIndex={-1}
                className="relative overflow-hidden group hover:text-primary"
            >
                <span className="h-5 w-5" />
                <span className="sr-only">Cambiar tema</span>
            </Button>
        )
    }

    const isDark = resolvedTheme === "dark"

    return (
        <Button
            variant="link"
            size="icon"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="relative overflow-hidden group hover:text-primary"
        >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Cambiar tema</span>
        </Button>
    )
}
