import { getAdminPartners } from "@/server/services/admin.service";
import { PageHeader } from "@/components/admin/admin-ui";
import { ResourceManager, type Field, type ManagedRow } from "@/components/admin/resource-manager";
import { savePartnerAction, deletePartnerAction } from "@/app/admin/actions";

const fields: Field[] = [
	{ name: "name", label: "Nom", type: "text", required: true },
	{ name: "website", label: "Site web", type: "url", placeholder: "https://" },
	{ name: "logo", label: "URL du logo", type: "url" },
	{ name: "description", label: "Description", type: "textarea" },
	{ name: "active", label: "Affiché sur le site", type: "checkbox" },
];

export default async function Page() {
	const items = await getAdminPartners();
	const rows: ManagedRow[] = items.map((p) => ({
		id: p.id,
		cells: [
			p.name,
			{ muted: p.website ?? "—" },
			{ badge: p.active ? "Actif" : "Inactif" },
		],
		form: {
			id: p.id,
			name: p.name,
			website: p.website ?? "",
			logo: p.logo ?? "",
			description: p.description ?? "",
			active: p.active,
		},
	}));

	return (
		<div className="grid gap-6">
			<PageHeader eyebrow="Contenu" title="Partenaires" description="Gérez les partenaires et logos affichés." />
			<ResourceManager
				title="Partenaires"
				columns={["Nom", "Site web", "Statut"]}
				rows={rows}
				fields={fields}
				saveAction={savePartnerAction}
				deleteAction={deletePartnerAction}
				createLabel="Nouveau partenaire"
				emptyLabel="Aucun partenaire."
			/>
		</div>
	);
}