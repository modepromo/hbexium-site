import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-premium section-shell">
      <section className="glass-soft panel-edge rounded-[1.7rem] p-8 md:p-10">
        <span className="eyebrow">404</span>
        <h1 className="mt-5 font-[var(--font-display)] text-3xl tracking-[-0.03em] md:text-4xl">
          Page introuvable
        </h1>
        <p className="section-copy mt-4">
          Cette page a peut-etre ete deplacee ou n'existe plus. Continuez votre
          navigation avec les sections principales.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn-primary">
            Aller a l'accueil
          </Link>
          <Link href="/services" className="btn-ghost">
            Explorer les services
          </Link>
        </div>
      </section>
    </main>
  );
}
