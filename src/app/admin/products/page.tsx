import { getAdminProducts } from "@/server/services/admin.service";
import { PageHeader, AdminCard } from "@/components/admin/admin-ui";
import { ResourceManager, type Field, type ManagedRow } from "@/components/admin/resource-manager";
import {
	saveProductAction,
	deleteProductAction,
	addPriceAction,
	deletePriceAction,
} from "@/app/admin/actions";
import { formatMoney } from "@/lib/format";

const serviceTypes = [
	"HOSTING", "VPS", "DEDICATED", "DOMAIN", "BACKUP", "CYBERSECURITY",
	"MIGRATION", "MICROSOFT365", "ODOO", "WEBSITE", "SUPPORT",
];
const cycleLabels: Record<string, string> = { MONTHLY: "Mensuel", YEARLY: "Annuel", ONE_TIME: "Unique" };

const fields: Field[] = [
	{ name: "name", label: "Nom", type: "text", required: true },
	{ name: "slug", label: "Slug", type: "text", hint: "Généré automatiquement si vide." },
	{ name: "type", label: "Type de service", type: "select", options: serviceTypes.map((t) => ({ value: t, label: t })), hint: "L'hébergement est un type de service parmi d'autres." },
	{ name: "description", label: "Description", type: "textarea", required: true },
	{ name: "priceAmount", label: "Tarif", type: "money", hint: "Tarif principal du produit (dans la devise choisie)." },
	{ name: "promoAmount", label: "Tarif promotionnel", type: "money", hint: "Optionnel : prix barré / offre en cours." },
	{ name: "priceCurrency", label: "Devise", type: "text", placeholder: "USD" },
	{ name: "priceCycle", label: "Cycle de facturation", type: "select", options: [
		{ value: "MONTHLY", label: "Mensuel" },
		{ value: "YEARLY", label: "Annuel" },
		{ value: "ONE_TIME", label: "Unique" },
	] },
	{ name: "active", label: "Actif", type: "checkbox" },
	{ name: "featured", label: "Mis en avant", type: "checkbox" },
];

export default async function Page() {
	const products = await getAdminProducts();
	const rows: ManagedRow[] = products.map((p) => {
		const primary = [...p.prices].sort((a, b) => a.amount - b.amount)[0];
		return {
			id: p.id,
			cells: [
				p.name,
				{ muted: p.slug },
				p.type,
				primary
					? primary.promoAmount != null
						? `${formatMoney(primary.promoAmount, primary.currency)} (au lieu de ${formatMoney(primary.amount, primary.currency)})`
						: `${formatMoney(primary.amount, primary.currency)}`
					: "—",
				{ badge: p.active ? "Actif" : "Inactif" },
			],
			form: {
				id: p.id,
				name: p.name,
				slug: p.slug,
				type: p.type,
				description: p.description,
				priceAmount: primary ? (primary.amount / 100).toFixed(2) : "",
				promoAmount: primary?.promoAmount != null ? (primary.promoAmount / 100).toFixed(2) : "",
				priceCurrency: primary?.currency ?? "USD",
				priceCycle: primary?.cycle ?? "MONTHLY",
				active: p.active,
				featured: p.featured,
			},
		};
	});

	return (
		<div className="grid gap-6">
			<PageHeader eyebrow="Catalogue" title="Produits, services & tarifs" description="Catalogue unifié : définissez le tarif et le tarif promotionnel directement sur chaque produit ou service." />

			<ResourceManager
				title="Produits & services"
				description="Créez et modifiez vos offres. Le tarif se définit ici, sur la fiche produit."
				columns={["Nom", "Slug", "Type", "Tarif", "Statut"]}
				rows={rows}
				fields={fields}
				saveAction={saveProductAction}
				deleteAction={deleteProductAction}
				createLabel="Nouveau produit / service"
				emptyLabel="Aucun produit. Créez le premier."
			/>

			<AdminCard>
				<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Tarifs additionnels par produit</h2>
				<p className="mt-1 text-sm text-[#6f8db1]">Ajoutez des grilles tarifaires supplémentaires (autres cycles, options).</p>
				<div className="mt-4 grid gap-3">
					{products.length === 0 ? (
						<p className="text-sm text-[#6f8db1]">Créez d'abord un produit.</p>
					) : (
						products.map((p) => (
							<div key={p.id} className="rounded-2xl border border-[#e0ebf8] bg-white/70 p-4">
								<strong className="text-sm text-[#132b47]">{p.name}</strong>
								<div className="mt-3 flex flex-wrap gap-2">
									{p.prices.length === 0 ? (
										<span className="text-xs text-[#6f8db1]">Aucun tarif.</span>
									) : (
										p.prices.map((price) => (
											<form key={price.id} action={deletePriceAction} className="inline-flex items-center gap-2 rounded-full border border-[#cfe0f3] bg-white px-3 py-1.5 text-xs">
												<span className="font-semibold text-[#1f63b6]">
													{formatMoney(price.amount, price.currency)} / {cycleLabels[price.cycle] ?? price.cycle}
												</span>
												<input type="hidden" name="id" value={price.id} />
												<button type="submit" className="text-[#c0432c]" aria-label="Supprimer le tarif">×</button>
											</form>
										))
									)}
								</div>
								<form action={addPriceAction} className="mt-3 flex flex-wrap items-end gap-2 border-t border-[#eaf1fa] pt-3">
									<input type="hidden" name="productId" value={p.id} />
									<div>
										<label className="form-label text-xs">Montant (€)</label>
										<input name="amount" type="number" step="0.01" placeholder="9.90" className="input !py-2 !text-sm w-28" />
									</div>
									<div>
										<label className="form-label text-xs">Devise</label>
										<input name="currency" defaultValue="EUR" className="input !py-2 !text-sm w-20" />
									</div>
									<div>
										<label className="form-label text-xs">Cycle</label>
										<select name="cycle" className="input !py-2 !text-sm">
											<option value="MONTHLY">Mensuel</option>
											<option value="YEARLY">Annuel</option>
											<option value="ONE_TIME">Unique</option>
										</select>
									</div>
									<button type="submit" className="btn-ghost !px-3 !py-2 text-xs">Ajouter</button>
								</form>
							</div>
						))
					)}
				</div>
			</AdminCard>
		</div>
	);
}