import { getAdminBenefits, getClientOptions } from "@/server/services/admin.service";
import { PageHeader, StatTile } from "@/components/admin/admin-ui";
import { BenefitsManager, type BenefitRow, type BenefitClientOption } from "@/components/admin/benefits-manager";
import { formatMoney, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

const typeLabels: Record<string, string> = {
	LOYALTY: "Fidélité",
	DISCOUNT: "Remise",
	CREDIT: "Crédit",
	UPGRADE: "Montée en gamme",
	GIFT: "Cadeau",
};

export default async function Page() {
	const [benefits, clients] = await Promise.all([getAdminBenefits(), getClientOptions()]);

	const clientOptions: BenefitClientOption[] = clients.map((c) => ({
		id: c.id,
		label: c.user?.name ?? c.user?.email ?? "Client",
	}));

	const rows: BenefitRow[] = benefits.map((b) => ({
		id: b.id,
		name: b.name,
		clientLabel: b.client?.user?.name ?? b.client?.user?.email ?? "Tous les clients",
		typeLabel: typeLabels[b.type] ?? b.type,
		valueLabel:
			b.value == null
				? "—"
				: b.isPercent
					? `${b.value}%`
					: formatMoney(b.value),
		period: `${formatDate(b.startAt)} → ${b.endAt ? formatDate(b.endAt) : "∞"}`,
		active: b.active,
		form: {
			id: b.id,
			name: b.name,
			clientId: b.clientId ?? "",
			type: b.type,
			value: b.value == null ? "" : b.isPercent ? String(b.value) : String(b.value / 100),
			isPercent: b.isPercent,
			code: b.code ?? "",
			active: b.active,
			description: b.description ?? "",
			startAt: b.startAt ? new Date(b.startAt).toISOString().slice(0, 10) : "",
			endAt: b.endAt ? new Date(b.endAt).toISOString().slice(0, 10) : "",
		},
	}));

	const activeCount = benefits.filter((b) => b.active).length;

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Fidélisation"
				title="Benefits — avantages clients"
				description="Créez et suivez les avantages accordés à vos clients existants, avec historique et dates."
			/>
			<div className="grid gap-4 sm:grid-cols-3">
				<StatTile label="Avantages actifs" value={activeCount} tone="green" />
				<StatTile label="Total" value={benefits.length} tone="blue" />
				<StatTile label="Clients ciblés" value={new Set(benefits.map((b) => b.clientId).filter(Boolean)).size} tone="amber" />
			</div>
			<BenefitsManager rows={rows} clients={clientOptions} />
		</div>
	);
}
