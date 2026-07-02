import { getAdminFaqs } from "@/server/services/admin.service";
import { PageHeader } from "@/components/admin/admin-ui";
import { ResourceManager, type Field, type ManagedRow } from "@/components/admin/resource-manager";
import { saveFaqAction, deleteFaqAction } from "@/app/admin/actions";

const fields: Field[] = [
	{ name: "question", label: "Question", type: "text", required: true, full: true },
	{ name: "answer", label: "Réponse", type: "textarea", required: true },
	{ name: "order", label: "Ordre d'affichage", type: "number" },
];

export default async function Page() {
	const faqs = await getAdminFaqs();
	const rows: ManagedRow[] = faqs.map((f) => ({
		id: f.id,
		cells: [String(f.order), f.question],
		form: { id: f.id, question: f.question, answer: f.answer, order: String(f.order) },
	}));

	return (
		<div className="grid gap-6">
			<PageHeader eyebrow="Contenu" title="FAQ" description="Gérez les questions fréquentes affichées sur le site." />
			<ResourceManager
				title="Questions fréquentes"
				columns={["Ordre", "Question"]}
				rows={rows}
				fields={fields}
				saveAction={saveFaqAction}
				deleteAction={deleteFaqAction}
				createLabel="Nouvelle question"
				emptyLabel="Aucune FAQ. Ajoutez la première."
			/>
		</div>
	);
}