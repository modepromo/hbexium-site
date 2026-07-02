import Link from "next/link";
import { redirect } from "next/navigation";
import { ClientNav } from "@/components/client/client-nav";
import { NotificationBell } from "@/components/client/notification-bell";
import { UserMenu } from "@/components/client/user-menu";
import { getClientIdentity } from "@/server/services/client-portal.service";

export default async function ClientLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const identity = await getClientIdentity();

	if (!identity) {
		redirect("/login?callbackUrl=/client/dashboard");
	}

	const navItems = [
		{ href: "/client/dashboard", label: "Tableau de bord", icon: "dashboard" as const },
		{ href: "/client/services", label: "Services & abonnements", icon: "services" as const },
		{ href: "/client/orders", label: "Commandes", icon: "orders" as const },
		{ href: "/client/invoices", label: "Facturation", icon: "billing" as const },
		{ href: "/client/support", label: "Support", icon: "support" as const },
		{
			href: "/client/notifications",
			label: "Notifications",
			icon: "notifications" as const,
			badge: identity.unreadNotifications,
		},
		{ href: "/client/profile", label: "Profil", icon: "profile" as const },
		{ href: "/client/settings", label: "Paramètres", icon: "settings" as const },
	];

	return (
		<div className="min-h-screen">
			<div className="container-premium grid gap-6 py-6 lg:grid-cols-[276px_1fr] lg:py-8">
				{/* Sidebar */}
				<aside className="hidden lg:block">
					<div className="sticky top-6 flex max-h-[calc(100vh-3rem)] flex-col gap-4">
						<div className="glass panel-edge rounded-[1.5rem] p-4">
							<Link href="/" className="group flex items-center gap-3" aria-label="Retour au site HBexium">
								<span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-[#2f8cff] via-[#42b7ff] to-[#ff9b6e] font-black text-white shadow-[0_10px_24px_rgba(47,140,255,0.3)]">
									H
								</span>
								<span>
									<strong className="block font-[var(--font-display)] text-base leading-tight tracking-[-0.02em] text-[#102845]">
										HBexium
									</strong>
									<small className="block text-[10px] uppercase tracking-[0.24em] text-[#2f8cff]">
										Espace client
									</small>
								</span>
							</Link>
						</div>

						<div className="glass panel-edge flex-1 overflow-auto rounded-[1.5rem] p-3">
							<ClientNav items={navItems} />
						</div>

						<Link
							href="/"
							className="glass-soft panel-edge flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-[#2a4a70] transition hover:border-[#5a9be2]"
						>
							<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
								<path d="m3 11 9-7 9 7" />
								<path d="M5 10v10h14V10" />
							</svg>
							Retour au site
						</Link>
					</div>
				</aside>

				{/* Main column */}
				<div className="min-w-0">
					{/* Topbar */}
					<div className="glass panel-edge sticky top-6 z-40 mb-6 flex items-center gap-3 rounded-[1.4rem] px-4 py-3">
						<Link
							href="/"
							aria-label="Retour au site"
							className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#c8dcf3] bg-white/85 text-[#2a4a70] transition hover:border-[#5a9be2] hover:text-[#16385f] lg:hidden"
						>
							<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
								<path d="m3 11 9-7 9 7" />
								<path d="M5 10v10h14V10" />
							</svg>
						</Link>

						<div className="hidden min-w-0 flex-1 items-center gap-2 lg:flex">
							<span className="inline-flex items-center gap-2 rounded-full border border-[#cfe2f6] bg-[#f3f9ff] px-3 py-1.5 text-xs font-semibold text-[#2f79ca]">
								<span className="h-1.5 w-1.5 rounded-full bg-[#24b783]" aria-hidden="true" />
								Session sécurisée
							</span>
							<span className="truncate text-sm text-[#4f739d]">
								Bonjour {identity.firstName}, bienvenue dans votre cockpit HBexium.
							</span>
						</div>

						<div className="ml-auto flex items-center gap-2">
							<NotificationBell count={identity.unreadNotifications} />
							<UserMenu
								name={identity.name}
								email={identity.email}
								initials={identity.initials}
								role={identity.role}
							/>
						</div>
					</div>

					{/* Mobile nav */}
					<details className="glass panel-edge mb-6 rounded-[1.4rem] p-3 lg:hidden">
						<summary className="flex cursor-pointer list-none items-center justify-between px-2 py-1 text-sm font-semibold text-[#16385f] marker:content-none">
							Menu de l&apos;espace client
							<svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true">
								<path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
							</svg>
						</summary>
						<div className="mt-3">
							<ClientNav items={navItems} />
						</div>
					</details>

					<main>{children}</main>

					{/* Simple footer */}
					<footer className="mt-10 border-t border-[#dce8f5] pt-6">
						<div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[#4b6e98]">
							<span>© 2026 HBexium Consulting</span>
							<div className="flex flex-wrap gap-4">
								<Link href="/client/support" className="transition hover:text-[#266bb4]">Support</Link>
								<Link href="/docs" className="transition hover:text-[#266bb4]">Documentation</Link>
								<Link href="/service-status" className="transition hover:text-[#266bb4]">Statut</Link>
								<Link href="/terms" className="transition hover:text-[#266bb4]">Conditions</Link>
							</div>
						</div>
					</footer>
				</div>
			</div>
		</div>
	);
}
