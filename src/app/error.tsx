"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="container-premium section-shell">
      <section className="glass panel-edge rounded-[1.7rem] p-8 md:p-10">
        <span className="eyebrow">Incident detecte</span>
        <h1 className="mt-5 font-[var(--font-display)] text-3xl tracking-[-0.03em] md:text-4xl">
          Une erreur est survenue.
        </h1>
        <p className="section-copy mt-4">
          Notre equipe a ete notifiee. Vous pouvez relancer cette page ou revenir a
          l'accueil.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={() => reset()} className="btn-primary">
            Reessayer
          </button>
          <a href="/" className="btn-ghost">
            Retour a l'accueil
          </a>
        </div>
      </section>
    </main>
  );
}
