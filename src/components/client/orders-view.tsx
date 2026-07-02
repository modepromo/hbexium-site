"use client";

import { useMemo, useState } from "react";
import { StatusPill, EmptyState } from "@/components/client/portal-ui";
import { formatMoney, formatDate } from "@/lib/format";

export type OrderRow = {
	id: string;
	status: string;
	total: number;
	currency: string;
	createdAt: string;
	items: { name: string; quantity: number }[];
	hasInvoice: boolean;
	paid: boolean;
};

const filters: { key: string; label: string; match: (s: string) => boolean }[] = [
	{ key: "all", label: "Toutes", match: () => true },
	{ key: "progress", label: "En cours", match: (s) => ["PENDING", "PROVISIONING", "DRAFT"].includes(s) },
	{ key: "active", label: "Actives / Payées", match: (s) => ["ACTIVE", "PAID"].includes(s) },
	{ key: "suspended", label: "Suspendues", match: (s) => s === "SUSPENDED" },
	{ key: "cancelled", label: "Annulées", match: (s) => ["CANCELLED", "REFUNDED"].includes(s) },
];

export function OrdersView({ orders }: { orders: OrderRow[] }) {
	const [active, setActive] = useState("all");
	const [query, setQuery] = useState("");

	const counts = useMemo(() => {
		const map: Record<string, number> = {};
		for (const f of filters) map[f.key] = orders.filter((o) => f.match(o.status)).length;
		return map;
	}, [orders]);

	const filtered = useMemo(() => {
		const f = filters.find((x) => x.key === active) ?? filters[0];
		return orders
			.filter((o) => f.match(o.status))
			.filter((o) => {
				if (!query.trim()) return true;
				const q = query.toLowerCase();
				return (
					o.id.toLowerCase().includes(q) ||
					o.items.some((it) => it.name.toLowerCase().includes(q))
				);
			});
	}, [orders, active, query]);

	return (
		<div className="grid gap-4">
			<div className="flex flex-wrap items-center gap-2">
				<div className="flex flex-wrap gap-1.5">
					{filters.map((f) => (
						<button
							key={f.key}
							type="button"
							onClick={() => setActive(f.key)}
							className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
								active === f.key
									? "bg-gradient-to-r from-[#2f8cff] to-[#63d7b5] text-white shadow-[0_8px_20px_rgba(47,140,255,0.28)]"
									: "border border-[#cfe0f3] bg-white/70 text-[#41618a] hover:border-[#5a9be2]"
							}`}
						>
							{f.label}
							<span className={`ml-1.5 text-xs ${active === f.key ? "text-white/80" : "text-[#7191b6]"}`}>
								{counts[f.key] ?? 0}
							</span>
						</button>
					))}
				</div>
				<input
					value={query}
					onChange={(e) => setQuery(e.target.value)}
					placeholder="Rechercher une commande…"
					className="input ml-auto w-full max-w-xs"
					aria-label="Rechercher une commande"
				/>
			</div>

			{filtered.length === 0 ? (
				<EmptyState
					title="Aucune commande"
					description="Aucune commande ne correspond à ce filtre pour le moment."
					actionHref="/pricing"
					actionLabel="Passer une commande"
				/>
			) : (
				<div className="grid gap-2">
					{filtered.map((order) => (
						<div key={order.id} className="glass-soft panel-edge rounded-2xl p-4">
							<div className="flex flex-wrap items-center justify-between gap-3">
								<div className="min-w-0">
									<strong className="block text-sm text-[#132b47]">
										Commande #{order.id.slice(-6).toUpperCase()}
									</strong>
									<span className="text-xs text-[#6f8db1]">{formatDate(order.createdAt)}</span>
								</div>
								<div className="flex items-center gap-3">
									<span className="font-[var(--font-display)] text-lg font-bold text-[#0f2743]">
										{formatMoney(order.total, order.currency)}
									</span>
									<StatusPill status={order.status} />
								</div>
							</div>

							{order.items.length > 0 && (
								<div className="mt-3 flex flex-wrap gap-1.5">
									{order.items.map((it, idx) => (
										<span key={idx} className="rounded-full border border-[#d6e5f5] bg-white/70 px-2.5 py-1 text-xs text-[#3a5f8b]">
											{it.name} × {it.quantity}
										</span>
									))}
								</div>
							)}

							<div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
								{order.paid ? (
									<span className="rounded-full bg-[#e7f8f0] px-2.5 py-1 font-semibold text-[#127a56]">Payée</span>
								) : (
									<span className="rounded-full bg-[#fff5e2] px-2.5 py-1 font-semibold text-[#9a6a10]">Paiement en attente</span>
								)}
								{order.hasInvoice && (
									<span className="rounded-full bg-[#e9f2ff] px-2.5 py-1 font-semibold text-[#1f63b6]">Facture disponible</span>
								)}
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
