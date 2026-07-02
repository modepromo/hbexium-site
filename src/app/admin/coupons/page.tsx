import { getAdminCoupons, getProductOptions } from "@/server/services/admin.service";
import { PageHeader } from "@/components/admin/admin-ui";
import { ResourceManager, type Field, type ManagedRow } from "@/components/admin/resource-manager";
import { saveCouponAction, deleteCouponAction } from "@/app/admin/actions";
import { formatMoney, formatDate } from "@/lib/format";

export default async function Page() {
	const [items, products] = await Promise.all([
		getAdminCoupons(),
		getProductOptions(),
	]);

	const fields: Field[] = [
		{ name: "code", label: "Code", type: "text", required: true, placeholder: "BIENVENUE10" },
		{
			name: "productId",
			label: "Produit cible",
			type: "select",
			hint: "Laisser sur « Tous les produits » pour une remise globale.",
			options: [
				{ value: "", label: "Tous les produits" },
				...products.map((p) => ({ value: p.id, label: p.name })),
			],
		},
		{
			name: "serviceType",
			label: "Type de service cible",
			type: "select",
			hint: "Applique la remise a tous les articles de ce type (ex : tous les hebergements).",
			options: [
				{ value: "", label: "Tous les types" },
				{ value: "HOSTING", label: "Hébergement" },
				{ value: "VPS", label: "VPS" },
				{ value: "DEDICATED", label: "Serveur dédié" },
				{ value: "DOMAIN", label: "Domaine" },
				{ value: "BACKUP", label: "Sauvegarde" },
				{ value: "CYBERSECURITY", label: "Cybersécurité" },
				{ value: "MIGRATION", label: "Migration" },
				{ value: "MICROSOFT365", label: "Microsoft 365" },
				{ value: "ODOO", label: "Odoo" },
				{ value: "WEBSITE", label: "Site web" },
				{ value: "SUPPORT", label: "Support" },
			],
		},
		{ name: "percentOff", label: "Réduction (%)", type: "number", hint: "Laisser vide si montant fixe." },
		{ name: "amountOff", label: "Réduction (€)", type: "money", hint: "Laisser vide si pourcentage." },
		{ name: "startsAt", label: "Début", type: "date" },
		{ name: "expiresAt", label: "Expire le", type: "date" },
		{ name: "active", label: "Actif", type: "checkbox" },
	];

	const rows: ManagedRow[] = items.map((c) => ({
		id: c.id,
		cells: [
			c.code,
			c.percentOff ? `${c.percentOff}%` : c.amountOff ? formatMoney(c.amountOff, "EUR") : "—",
			{ muted: c.product?.name ?? (c.serviceType ? `Type : ${c.serviceType}` : "Tous les produits") },
			{ muted: `${c.startsAt ? formatDate(c.startsAt) : "—"} → ${c.expiresAt ? formatDate(c.expiresAt) : "∞"}` },
			{ badge: c.active ? "Actif" : "Inactif" },
		],
		form: {
			id: c.id,
			code: c.code,
			productId: c.productId ?? "",
			serviceType: c.serviceType ?? "",
			percentOff: c.percentOff ? String(c.percentOff) : "",
			amountOff: c.amountOff ? String(c.amountOff / 100) : "",
			startsAt: c.startsAt ? new Date(c.startsAt).toISOString().slice(0, 10) : "",
			expiresAt: c.expiresAt ? new Date(c.expiresAt).toISOString().slice(0, 10) : "",
			active: c.active,
		},
	}));

	return (
		<div className="grid gap-6">
			<PageHeader eyebrow="Commerce" title="Coupons & promotions" description="Créez des codes de réduction, globaux ou cibles sur un produit précis." />
			<ResourceManager
				title="Coupons"
				columns={["Code", "Réduction", "Cible", "Période", "Statut"]}
				rows={rows}
				fields={fields}
				saveAction={saveCouponAction}
				deleteAction={deleteCouponAction}
				createLabel="Nouveau coupon"
				emptyLabel="Aucun coupon."
			/>
		</div>
	);
}