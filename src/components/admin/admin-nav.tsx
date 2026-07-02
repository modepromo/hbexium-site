"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { href: string; label: string };
type Group = { title: string; items: Item[] };

const groups: Group[] = [
	{
		title: "Pilotage",
		items: [
			{ href: "/admin/dashboard", label: "Tableau de bord" },
			{ href: "/admin/stats", label: "Statistiques" },
		],
	},
	{
		title: "Facturation (par client)",
		items: [
			{ href: "/admin/billing", label: "Comptes de facturation" },
			{ href: "/admin/subscriptions", label: "Abonnements" },
			{ href: "/admin/payments", label: "Paiements" },
			{ href: "/admin/invoices", label: "Toutes les factures" },
		],
	},
	{
		title: "Commerce",
		items: [
			{ href: "/admin/orders", label: "Commandes" },
			{ href: "/admin/coupons", label: "Coupons & promotions" },
			{ href: "/admin/benefits", label: "Benefits" },
		],
	},
	{
		title: "Catalogue",
		items: [
			{ href: "/admin/products", label: "Produits, services & tarifs" },
			{ href: "/admin/services", label: "Pages services (site)" },
			{ href: "/admin/hosting", label: "Hébergements" },
		],
	},
	{
		title: "Support",
		items: [
			{ href: "/admin/tickets", label: "Tickets" },
		],
	},
	{
		title: "Clients",
		items: [
			{ href: "/admin/clients", label: "Clients" },
			{ href: "/admin/users", label: "Utilisateurs" },
		],
	},
	{
		title: "Contenu",
		items: [
			{ href: "/admin/blog", label: "Blog" },
			{ href: "/admin/faq", label: "FAQ" },
			{ href: "/admin/testimonials", label: "Témoignages" },
			{ href: "/admin/partners", label: "Partenaires" },
			{ href: "/admin/content", label: "Contenu & réglages" },
		],
	},
];

export function AdminNav() {
	const pathname = usePathname();
	return (
		<nav className="grid gap-5">
			{groups.map((group) => (
				<div key={group.title}>
					<p className="px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8aa4c6]">
						{group.title}
					</p>
					<div className="mt-2 grid gap-1">
						{group.items.map((item) => {
							const active = pathname === item.href || pathname.startsWith(item.href + "/");
							return (
								<Link
									key={item.href}
									href={item.href}
									className={`rounded-xl px-3 py-2 text-sm font-medium transition ${
										active
											? "bg-gradient-to-r from-[#2f8cff]/16 to-[#63d7b5]/12 text-[#1f63b6]"
											: "text-[#4f739d] hover:bg-[#eef4fc] hover:text-[#1f63b6]"
									}`}
								>
									{item.label}
								</Link>
							);
						})}
					</div>
				</div>
			))}
		</nav>
	);
}
