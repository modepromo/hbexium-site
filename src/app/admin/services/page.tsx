import { getAdminServices } from "@/server/services/admin.service";
import { PageHeader } from "@/components/admin/admin-ui";
import { ResourceManager, type Field, type ManagedRow } from "@/components/admin/resource-manager";
import { saveServiceAction, deleteServiceAction } from "@/app/admin/actions";

const serviceTypes = [
	"HOSTING", "VPS", "DEDICATED", "DOMAIN", "BACKUP", "CYBERSECURITY",
	"MIGRATION", "MICROSOFT365", "ODOO", "WEBSITE", "SUPPORT",
];

const fields: Field[] = [
	{ name: "title", label: "Titre", type: "text", required: true },
	{ name: "slug", label: "Slug", type: "text", hint: "Laisser vide pour générer automatiquement." },
	{ name: "type", label: "Type", type: "select", options: serviceTypes.map((t) => ({ value: t, label: t })) },
	{ name: "summary", label: "Résumé", type: "text", full: true, required: true },
	{ name: "body", label: "Description complète", type: "textarea" },
	{ name: "active", label: "Actif (visible sur le site)", type: "checkbox" },
];

export default async function Page() {
	const services = await getAdminServices();
	const rows: ManagedRow[] = services.map((s) => ({
		id: s.id,
		cells: [
			s.title,
			{ muted: s.slug },
			s.type,
			{ badge: s.active ? "Actif" : "Inactif" },
		],
		form: {
			id: s.id,
			title: s.title,
			slug: s.slug,
			type: s.type,
			summary: s.summary,
			body: s.body ?? "",
			active: s.active,
		},
	}));

	return (
		<div className="grid gap-6">
			<PageHeader eyebrow="Catalogue" title="Services" description="Gérez les services présentés sur le site." />
			<ResourceManager
				title="Services"
				description="Créez, modifiez et publiez vos services."
				columns={["Titre", "Slug", "Type", "Statut"]}
				rows={rows}
				fields={fields}
				saveAction={saveServiceAction}
				deleteAction={deleteServiceAction}
				createLabel="Nouveau service"
				emptyLabel="Aucun service. Créez le premier."
			/>
		</div>
	);
}