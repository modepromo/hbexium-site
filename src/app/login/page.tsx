"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import type { Route } from "next";
import { useRouter, useSearchParams } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const callbackUrl =
    searchParams.get("callbackUrl") || "/client/dashboard";
  const nextPath: Route = callbackUrl.startsWith("/")
    ? (callbackUrl as Route)
    : "/client/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl,
    });

    setLoading(false);

    if (result?.error) {
      setError("Email ou mot de passe incorrect.");
      return;
    }

    router.push(nextPath);
    router.refresh();
  }

  return (
    <main className="container-premium flex min-h-[calc(100vh-96px)] items-center justify-center py-20">
      <section className="glass panel-edge grid w-full max-w-5xl overflow-hidden rounded-[1.8rem] lg:grid-cols-2">
        <div className="hidden bg-[linear-gradient(145deg,rgba(74,169,255,0.22),rgba(255,159,114,0.2))] p-10 lg:block">
          <div className="flex h-full flex-col justify-between">
            <div>
              <div className="inline-flex rounded-full border border-[#bed9f3] bg-white/74 px-4 py-2 text-sm text-[#315f90]">
                Portail client HBexium
              </div>

              <h1 className="mt-8 text-5xl font-black leading-tight tracking-[-0.05em] text-[#102845]">
                Gérez vos services numériques en toute simplicité.
              </h1>

              <p className="mt-6 text-lg leading-8 text-[#355a86]">
                Accédez à vos commandes, factures, abonnements, tickets support,
                services actifs et renouvellements depuis un espace sécurisé.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[#cde0f4] bg-white/82 p-4">
                <strong className="block text-2xl text-[#2d7cd1]">24/7</strong>
                <span className="text-sm text-[#567ba5]">Support</span>
              </div>

              <div className="rounded-2xl border border-[#cde0f4] bg-white/82 p-4">
                <strong className="block text-2xl text-[#2d7cd1]">SSL</strong>
                <span className="text-sm text-[#567ba5]">Sécurité</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 md:p-12">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#2f8cff] via-[#42b7ff] to-[#ff9b6e] font-black text-white">
              H
            </span>
            <span>
              <strong className="block text-lg text-[#102845]">HBexium</strong>
              <small className="tracking-[0.25em] text-[#2f8cff]">
                Consulting
              </small>
            </span>
          </Link>

          <h2 className="mt-10 text-4xl font-black tracking-[-0.04em] text-[#112a47]">
            Connexion
          </h2>

          <p className="mt-3 text-[#50739b]">
            Connectez-vous à votre espace client HBexium.
          </p>

          {error && (
            <div
              className="mt-6 rounded-2xl border border-[#f0b8b9] bg-[#fff1f1] p-4 text-sm text-[#a82e2e]"
              role="alert"
              aria-live="assertive"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 grid gap-4">
            <div>
              <label htmlFor="login-email" className="form-label">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="exemple@hbexium.com"
                className="input w-full"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="form-label">
                Mot de passe
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Votre mot de passe"
                className="input w-full"
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-[#557aa4]">
                <input id="remember-me" type="checkbox" className="accent-[#2f8cff]" />
                Se souvenir de moi
              </label>

              <Link href="/forgot-password" className="text-[#2f79ca] hover:text-[#1e5eab]">
                Mot de passe oublié ?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary mt-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Connexion en cours..." : "Se connecter"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-[#557aa4]">
            Nouveau chez HBexium ?{" "}
            <Link href="/pricing" className="font-bold text-[#2f79ca] hover:text-[#1e5eab]">
              Commencer maintenant
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}