import Link from "next/link";
import { auth } from "@/lib/auth";

const primaryLinks = [
	{ href: "/", label: "Accueil" },
	{ href: "/solutions", label: "Solutions" },
	{ href: "/services", label: "Services" },
];

const secondaryLinks = [
	{ href: "/pricing", label: "Tarifs" },
	{ href: "/blog", label: "Blog" },
	{ href: "/contact", label: "Contact" },
];

const mobileLinks = [
	{ href: "/", label: "Accueil" },
	{ href: "/solutions", label: "Solutions" },
	{ href: "/services", label: "Services" },
	{ href: "/pricing", label: "Tarifs" },
	{ href: "/blog", label: "Blog" },
	{ href: "/contact", label: "Contact" },
];

function getFirstName(name?: string | null, email?: string | null) {
	if (name && name.trim()) return name.trim().split(/\s+/)[0];
	if (email) return email.split("@")[0];
	return "client";
}

function getInitials(name?: string | null, email?: string | null) {
	if (name && name.trim()) {
		const parts = name.trim().split(/\s+/);
		const first = parts[0]?.[0] ?? "";
		const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
		return (first + last).toUpperCase();
	}
	if (email) return email[0]?.toUpperCase() ?? "C";
	return "C";
}

export async function SiteHeader() {
	const session = await auth().catch(() => null);
	const user = session?.user ?? null;
	const isAuthed = Boolean(user);
	const firstName = getFirstName(user?.name, user?.email);
	const initials = getInitials(user?.name, user?.email);
	return (
		<header className="sticky top-0 z-50 border-b border-[#d9e7f7] bg-white/82 backdrop-blur-2xl">
			<div className="container-premium flex h-20 min-w-0 items-center gap-3">
				<Link href="/" className="group inline-flex shrink-0 items-center gap-3" aria-label="Accueil HBexium">
					<span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#2f8cff] via-[#42b7ff] to-[#ff9b6e] font-black text-white shadow-[0_14px_30px_rgba(47,140,255,0.32)] transition group-hover:scale-[1.04]">
						H
					</span>

					<span className="hidden sm:block">
						<strong className="block font-[var(--font-display)] text-lg leading-tight tracking-[-0.02em] text-[#102845]">
							HBexium
						</strong>
						<small className="block text-[10px] uppercase tracking-[0.28em] text-[#2f8cff]">
							Consulting
						</small>
					</span>
				</Link>

				<nav
					className="hidden flex-1 items-center justify-center gap-0.5 lg:flex"
					aria-label="Navigation principale"
				>
					{primaryLinks.map((item) => (
						<Link
							key={item.href}
							href={item.href}
							className="rounded-full px-3.5 py-2 text-sm font-medium text-[#2a4a70] transition hover:bg-[#eaf3ff] hover:text-[#16385f]"
						>
							{item.label}
						</Link>
					))}

					{secondaryLinks.map((item) => (
						<Link
							key={item.href}
							href={item.href}
							className="rounded-full px-3.5 py-2 text-sm font-medium text-[#2a4a70] transition hover:bg-[#eaf3ff] hover:text-[#16385f]"
						>
							{item.label}
						</Link>
					))}
				</nav>

				<div className="ml-auto hidden shrink-0 items-center gap-2 lg:flex">
					{isAuthed ? (
						<>
							<Link
								href="/client/notifications"
								aria-label="Notifications"
								className="relative grid h-10 w-10 place-items-center rounded-full border border-[#c8dcf3] bg-white/85 text-[#2a4a70] transition hover:border-[#5a9be2] hover:text-[#16385f]"
							>
								<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
									<path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
									<path d="M10 19a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
								</svg>
							</Link>
							<Link
								href="/client/dashboard"
								className="inline-flex items-center gap-2.5 rounded-full border border-[#c8dcf3] bg-white/85 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-[#16385f] transition hover:border-[#5a9be2]"
							>
								<span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-[#2f8cff] to-[#63d7b5] text-xs font-bold text-white">
									{initials}
								</span>
								Bonjour {firstName}
							</Link>
						</>
					) : (
						<>
							<Link
								href="/login"
								className="rounded-full px-3.5 py-2 text-sm font-semibold text-[#2a4a70] transition hover:bg-[#eaf3ff] hover:text-[#16385f]"
							>
								Connexion
							</Link>
							<Link className="btn-primary" href="/pricing">
								Commencer maintenant
							</Link>
						</>
					)}
				</div>

				<details className="relative ml-auto lg:hidden">
					<summary className="inline-flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-xl border border-[#c4d9f0] bg-white/85 text-[#21476f] marker:content-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3d90e8]/55">
						<span className="text-lg" aria-hidden="true">≡</span>
						<span className="sr-only">Ouvrir le menu</span>
					</summary>
					<div className="glass-soft panel-edge absolute right-0 top-14 w-72 rounded-2xl p-4 shadow-[0_22px_54px_rgba(24,55,91,0.18)]" role="menu" aria-label="Menu mobile">
						<div className="grid gap-1.5">
							{mobileLinks.map((item) => (
								<Link
									key={item.href}
									href={item.href}
									className="rounded-xl px-3 py-2 text-sm text-[#2a4a70] transition hover:bg-[#eaf3ff] hover:text-[#16385f]"
								>
									{item.label}
								</Link>
							))}
							{!isAuthed && (
								<Link
									href="/login"
									className="rounded-xl px-3 py-2 text-sm text-[#2a4a70] transition hover:bg-[#eaf3ff] hover:text-[#16385f]"
								>
									Connexion
								</Link>
							)}
						</div>
						<div className="mt-4 grid gap-2">
							{isAuthed ? (
								<Link href="/client/dashboard" className="btn-primary">
									Mon espace ({firstName})
								</Link>
							) : (
								<Link href="/pricing" className="btn-primary">
									Commencer maintenant
								</Link>
							)}
						</div>
					</div>
				</details>
			</div>
		</header>
	);
}
