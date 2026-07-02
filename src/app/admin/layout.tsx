import Link from "next/link";
import { requireAdmin } from "@/lib/admin-guard";
import { signOutAction } from "@/app/client/actions";
import { AdminNav } from "@/components/admin/admin-nav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
	const admin = await requireAdmin();
	const initials = admin.name
		.split(/\s+/)
		.map((p) => p[0])
		.slice(0, 2)
		.join("")
		.toUpperCase();

	return (
		<div className="min-h-screen">
			<div className="container-premium grid gap-6 py-8 lg:grid-cols-[264px_1fr]">
				<aside className="hidden lg:block">
					<div className="sticky top-8 grid gap-5">
						<Link href="/admin/dashboard" className="glass panel-edge flex items-center gap-3 rounded-2xl px-4 py-3">
							<span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#2f8cff] to-[#63d7b5] text-sm font-bold text-white">
								H
							</span>
							<span>
								<span className="block font-[var(--font-display)] text-sm font-bold text-[#0f2743]">HBexium</span>
								<span className="block text-[11px] text-[#7191b6]">Console d'administration</span>
							</span>
						</Link>

						<div className="glass panel-edge rounded-2xl p-4">
							<AdminNav />
						</div>

						<Link
							href="/"
							className="glass-soft flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium text-[#4f739d] transition hover:text-[#1f63b6]"
						>
							<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
								<path d="M3 11l9-8 9 8" /><path d="M9 22V12h6v10" />
							</svg>
							Retour au site
						</Link>
					</div>
				</aside>

				<div className="min-w-0">
					<header className="glass panel-edge mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-3">
						<div className="flex items-center gap-3">
							<Link href="/" className="grid h-9 w-9 place-items-center rounded-xl border border-[#dbe8fa] text-[#1f63b6] lg:hidden" aria-label="Retour au site">
								<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
									<path d="M3 11l9-8 9 8" /><path d="M9 22V12h6v10" />
								</svg>
							</Link>
							<span className="inline-flex items-center gap-2 rounded-full border border-[#cfe0f3] bg-white/70 px-3 py-1.5 text-xs font-semibold text-[#1f63b6]">
								<span className="h-1.5 w-1.5 rounded-full bg-[#2f8cff]" /> Espace administrateur
							</span>
						</div>
						<div className="flex items-center gap-3">
							<div className="hidden text-right sm:block">
								<span className="block text-sm font-semibold text-[#132b47]">{admin.name}</span>
								<span className="block text-[11px] text-[#7191b6]">{admin.role}</span>
							</div>
							<span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-[#2f8cff] to-[#63d7b5] text-xs font-bold text-white">
								{initials || "A"}
							</span>
							<form action={signOutAction}>
								<button type="submit" className="rounded-full bg-[#fff1ef] px-4 py-2 text-xs font-semibold text-[#c0432c] transition hover:bg-[#ffe4df]">
									Déconnexion
								</button>
							</form>
						</div>
					</header>

					{/* Nav mobile */}
					<details className="glass panel-edge mb-6 rounded-2xl p-4 lg:hidden">
						<summary className="cursor-pointer text-sm font-semibold text-[#1f63b6]">Menu d'administration</summary>
						<div className="mt-4">
							<AdminNav />
						</div>
					</details>

					<main>{children}</main>
				</div>
			</div>
		</div>
	);
}
