import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { PremiumCard } from "@/components/ui/card";
import { pricingPlans } from "@/content/defaults";

export default function SignupPage() {
  const starterPlans = pricingPlans.slice(0, 3);

  return (
    <main className="container-premium section-shell pb-28">
      <span className="eyebrow">Commencer avec HBexium</span>
      <h1 className="section-heading mt-6 font-[var(--font-display)]">
        Votre compte s&apos;active apres le choix d&apos;un plan.
      </h1>
      <p className="section-copy">
        Chez HBexium, l&apos;inscription se fait dans un parcours simple: vous
        choisissez un plan, vous activez la commande, puis votre espace client
        est provisionne automatiquement.
      </p>

      <div className="mt-10 flex flex-wrap gap-3">
        <ButtonLink href="/pricing">Commencer maintenant</ButtonLink>
        <ButtonLink href="/contact" variant="ghost">Parler a un expert</ButtonLink>
        <Link href="/login" className="btn-ghost">
          J&apos;ai deja un compte
        </Link>
      </div>

      <section className="mt-12 grid gap-6 md:grid-cols-3">
        {starterPlans.map((plan) => (
          <PremiumCard key={plan.slug} className={plan.popular ? "border border-[#5f9fe5]" : ""}>
            <h2 className="font-[var(--font-display)] text-2xl font-semibold tracking-[-0.02em] text-[#132b47]">
              {plan.name}
            </h2>
            <p className="mt-3 text-[#355a86]">{plan.description}</p>

            <div className="my-6 flex items-end gap-2">
              <strong className="font-[var(--font-display)] text-5xl text-[#0f2743]">${plan.price}</strong>
              <small className="pb-2 text-sm text-[#5b7ea7]">/{plan.cycle}</small>
            </div>

            <ul className="mb-7 grid gap-2 text-sm text-[#486d97]">
              {plan.features.slice(0, 5).map((feature) => (
                <li key={feature}>✓ {feature}</li>
              ))}
            </ul>

            <ButtonLink href={`/order/product?plan=${plan.slug}`} variant={plan.popular ? "primary" : "ghost"}>
              Commencer maintenant
            </ButtonLink>
          </PremiumCard>
        ))}
      </section>
    </main>
  );
}