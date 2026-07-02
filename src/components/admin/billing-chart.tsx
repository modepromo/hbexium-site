import type { MonthBucket } from "@/server/services/billing.service";
import { formatMoney } from "@/lib/format";

/**
 * Graphe a barres verticales des 12 derniers mois.
 * Axe X : mois. Axe Y : montant. Segments empiles par statut :
 *   vert  = payee | jaune = ouverte | orange = en correction
 *   rouge = echue | noir  = client blackliste (impayes)
 */

const SEGMENTS: { key: keyof MonthBucket; color: string; label: string }[] = [
	{ key: "paid", color: "#24b783", label: "Payée" },
	{ key: "open", color: "#f5b63c", label: "Ouverte" },
	{ key: "correction", color: "#f08a3c", label: "En correction" },
	{ key: "overdue", color: "#e5533c", label: "Échue" },
	{ key: "blacklisted", color: "#2a2f36", label: "Black-listé" },
];

export function BillingChart({ buckets }: { buckets: MonthBucket[] }) {
	const max = Math.max(1, ...buckets.map((b) => b.total));
	const chartHeight = 220;

	return (
		<div>
			<div className="flex flex-wrap gap-4">
				{SEGMENTS.map((s) => (
					<span key={s.key} className="inline-flex items-center gap-2 text-xs text-[#4f739d]">
						<span className="h-3 w-3 rounded-sm" style={{ background: s.color }} />
						{s.label}
					</span>
				))}
			</div>

			<div className="mt-5 flex items-end gap-2 overflow-x-auto pb-2" style={{ minHeight: chartHeight + 40 }}>
				{buckets.map((b, i) => {
					const barHeight = b.total > 0 ? Math.max(4, (b.total / max) * chartHeight) : 2;
					return (
						<div key={i} className="flex min-w-[46px] flex-1 flex-col items-center gap-2">
							<div
								className="group relative flex w-full max-w-[38px] flex-col-reverse overflow-hidden rounded-md"
								style={{ height: barHeight }}
								title={`${b.label} ${b.year} — ${formatMoney(b.total)}`}
							>
								{b.total === 0 ? (
									<div className="w-full rounded-md bg-[#eef2f8]" style={{ height: 2 }} />
								) : (
									SEGMENTS.map((s) => {
										const value = b[s.key] as number;
										if (!value) return null;
										return (
											<div
												key={s.key}
												style={{ height: `${(value / b.total) * 100}%`, background: s.color }}
												className="w-full"
											/>
										);
									})
								)}
								<div className="pointer-events-none absolute -top-9 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#0f2743] px-2 py-1 text-[11px] font-semibold text-white group-hover:block">
									{formatMoney(b.total)}
								</div>
							</div>
							<span className="text-[10px] font-medium capitalize text-[#7191b6]">{b.label}</span>
						</div>
					);
				})}
			</div>
			<div className="mt-2 flex items-center justify-between text-[10px] text-[#9fb2cc]">
				<span>Il y a 12 mois</span>
				<span>Ce mois-ci · max {formatMoney(max)}</span>
			</div>
		</div>
	);
}
