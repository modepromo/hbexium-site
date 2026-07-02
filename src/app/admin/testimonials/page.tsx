import { getAdminTestimonials } from "@/server/services/admin.service";
import { PageHeader } from "@/components/admin/admin-ui";
import { ResourceManager, type Field, type ManagedRow } from "@/components/admin/resource-manager";
import { saveTestimonialAction, deleteTestimonialAction } from "@/app/admin/actions";

const fields: Field[] = [
	{ name: "name", label: "Nom", type: "text", required: true },
	{ name: "role", label: "Fonction", type: "text" },
	{ name: "company", label: "Société", type: "text" },
	{ name: "rating", label: "Note (1-5)", type: "number" },
	{ name: "quote", label: "Témoignage", type: "textarea", required: true },
	{ name: "active", label: "Affiché sur le site", type: "checkbox" },
];

export default async function Page() {
	const items = await getAdminTestimonials();
	const rows: ManagedRow[] = items.map((t) => ({
		id: t.id,
		cells: [
			t.name,
			{ muted: [t.role, t.company].filter(Boolean).join(" · ") || "—" },
			"★".repeat(t.rating),
			{ badge: t.active ? "Actif" : "Inactif" },
		],
		form: {
			id: t.id,
			name: t.name,
			role: t.role ?? "",
			company: t.company ?? "",
			rating: String(t.rating),
			quote: t.quote,
			active: t.active,
		},
	}));

	return (
		<div className="grid gap-6">
			<PageHeader eyebrow="Contenu" title="Témoignages" description="Gérez les avis clients affichés sur le site." />
			<ResourceManager
				title="Témoignages"
				columns={["Nom", "Fonction", "Note", "Statut"]}
				rows={rows}
				fields={fields}
				saveAction={saveTestimonialAction}
				deleteAction={deleteTestimonialAction}
				createLabel="Nouveau témoignage"
				emptyLabel="Aucun témoignage."
			/>
		</div>
	);
}