import { getAdminArticles, getAdminCategories } from "@/server/services/admin.service";
import { PageHeader } from "@/components/admin/admin-ui";
import { ResourceManager, type Field, type ManagedRow } from "@/components/admin/resource-manager";
import {
	saveArticleAction,
	deleteArticleAction,
	saveCategoryAction,
	deleteCategoryAction,
} from "@/app/admin/actions";
import { formatDate } from "@/lib/format";

export default async function Page() {
	const [articles, categories] = await Promise.all([
		getAdminArticles(),
		getAdminCategories(),
	]);

	const articleFields: Field[] = [
		{ name: "title", label: "Titre", type: "text", required: true, full: true },
		{ name: "slug", label: "Slug", type: "text", hint: "Généré automatiquement si vide." },
		{
			name: "categoryId",
			label: "Catégorie",
			type: "select",
			options: [{ value: "", label: "— Aucune —" }, ...categories.map((c) => ({ value: c.id, label: c.name }))],
		},
		{ name: "excerpt", label: "Extrait", type: "text", full: true },
		{ name: "content", label: "Contenu", type: "textarea", required: true },
		{ name: "published", label: "Publié", type: "checkbox" },
	];

	const articleRows: ManagedRow[] = articles.map((a) => ({
		id: a.id,
		cells: [
			a.title,
			{ muted: a.category?.name ?? "—" },
			formatDate(a.createdAt),
			{ badge: a.published ? "Publié" : "Brouillon" },
		],
		form: {
			id: a.id,
			title: a.title,
			slug: a.slug,
			categoryId: a.categoryId ?? "",
			excerpt: a.excerpt,
			content: a.content,
			published: a.published,
		},
	}));

	const categoryFields: Field[] = [
		{ name: "name", label: "Nom", type: "text", required: true },
		{ name: "slug", label: "Slug", type: "text", hint: "Généré automatiquement si vide." },
	];
	const categoryRows: ManagedRow[] = categories.map((c) => ({
		id: c.id,
		cells: [c.name, { muted: c.slug }, `${c._count.articles} article(s)`],
		form: { id: c.id, name: c.name, slug: c.slug },
	}));

	return (
		<div className="grid gap-6">
			<PageHeader eyebrow="Contenu" title="Blog" description="Rédigez et publiez vos articles et catégories." />
			<ResourceManager
				title="Articles"
				description="Créez, éditez et publiez les articles du blog."
				columns={["Titre", "Catégorie", "Créé le", "Statut"]}
				rows={articleRows}
				fields={articleFields}
				saveAction={saveArticleAction}
				deleteAction={deleteArticleAction}
				createLabel="Nouvel article"
				emptyLabel="Aucun article."
			/>
			<ResourceManager
				title="Catégories"
				columns={["Nom", "Slug", "Articles"]}
				rows={categoryRows}
				fields={categoryFields}
				saveAction={saveCategoryAction}
				deleteAction={deleteCategoryAction}
				createLabel="Nouvelle catégorie"
				emptyLabel="Aucune catégorie."
			/>
		</div>
	);
}