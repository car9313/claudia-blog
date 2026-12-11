export default function Hero() {
  return (
    <section className="mx-auto w-full max-w-5xl border-t border-border px-6 py-16 md:py-24">
      <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.1em] text-primary">
        Bienvenido al blog
      </p>

      <h1 className="font-serif text-4xl font-normal leading-[1.05] tracking-[-0.015em] text-foreground text-balance sm:text-5xl md:text-7xl">
        Aprende Desarrollo
        <br />
        Web Moderno
      </h1>

      <p className="mt-6 max-w-2xl text-lg text-muted-foreground text-pretty md:text-xl">
        Tutoriales, guías y artículos sobre React, TypeScript, Next.js y las
        últimas tecnologías web
      </p>
    </section>
  );
}
