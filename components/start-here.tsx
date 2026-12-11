import type { PostSummary } from "@/lib/posts.types";

import { PostIndex } from "./post-index";

interface StartHereProps {
    /** Los posts curados, ya resueltos contra el contenido real. */
    posts: PostSummary[]
}

/**
 * Entrada curada del índice.
 *
 * El archivo cronológico sirve para quien ya conoce el blog; quien llega por
 * primera vez necesita cinco puertas elegidas a mano. Si algún slug curado deja
 * de existir, el bloque simplemente no lo muestra y el test de datos avisa.
 */
export const StartHere = ({ posts }: StartHereProps) => {
    if (posts.length === 0) return null

    return (
        <section
            aria-labelledby="empeza-aca"
            className="mx-auto w-full max-w-5xl px-6 pt-14 pb-2"
        >
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                Empezá acá
            </p>
            <h2
                id="empeza-aca"
                className="mt-3 font-serif text-2xl font-normal tracking-[-0.01em] text-foreground md:text-3xl"
            >
                Cinco posts para entender de qué se trata esto
            </h2>
            <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-muted-foreground">
                Si es tu primera vez, no empieces por lo más reciente: estos son los que mejor
                muestran cómo trabajo.
            </p>
            <div className="mt-6">
                <PostIndex posts={posts} />
            </div>
        </section>
    )
}
