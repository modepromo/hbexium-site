export default function Loading() {
  return (
    <main className="container-premium section-shell">
      <div className="glass-soft rounded-[1.6rem] p-8 md:p-10">
        <p className="eyebrow">Chargement</p>
        <h1 className="mt-5 font-[var(--font-display)] text-3xl tracking-[-0.03em] md:text-4xl">
          Preparation de votre experience premium...
        </h1>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="surface-muted h-28 animate-pulse rounded-2xl border border-white/10"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
