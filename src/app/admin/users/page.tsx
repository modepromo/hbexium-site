import Link from "next/link";
import { getAdminUsers } from "@/server/services/admin.service";
import { PageHeader, AdminCard, DataTable, Th, Td, Row, EmptyState } from "@/components/admin/admin-ui";
import { updateUserRoleAction, deleteUserAction } from "@/app/admin/actions";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

const roles = ["CLIENT", "STAFF", "ADMIN", "SUPER_ADMIN"];

export default async function Page() {
	const users = await getAdminUsers();

	return (
		<div className="grid gap-6">
			<PageHeader eyebrow="Clients" title="Utilisateurs" description="Gérez les comptes et les rôles d'accès. Ouvrez un dossier pour tous les détails." />
			<AdminCard>
				{users.length === 0 ? (
					<EmptyState title="Aucun utilisateur" description="Les comptes créés apparaîtront ici." />
				) : (
					<DataTable head={<><Th>Nom</Th><Th>Email</Th><Th>Inscrit</Th><Th>Rôle</Th><Th>Actions</Th></>}>
						{users.map((u) => (
							<Row key={u.id}>
								<Td className="font-semibold text-[#132b47]">{u.name ?? "—"}</Td>
								<Td>{u.email}</Td>
								<Td className="text-[#6f8db1]">{formatDate(u.createdAt)}</Td>
								<Td>
									<form action={updateUserRoleAction} className="flex items-center gap-2">
										<input type="hidden" name="id" value={u.id} />
										<select name="role" defaultValue={u.role} className="input !py-2 !text-xs">
											{roles.map((r) => <option key={r} value={r}>{r}</option>)}
										</select>
										<button type="submit" className="btn-ghost !px-3 !py-2 text-xs">OK</button>
									</form>
								</Td>
								<Td>
									<div className="inline-flex gap-2">
										<Link href={`/admin/users/${u.id}`} className="rounded-full border border-[#cfe0f3] px-3 py-1.5 text-xs font-semibold text-[#1f63b6] hover:bg-[#eef4fc]">
											Consulter
										</Link>
										<form action={deleteUserAction} onSubmit={(e) => { if (!confirm("Supprimer cet utilisateur ?")) e.preventDefault(); }}>
											<input type="hidden" name="id" value={u.id} />
											<button type="submit" className="rounded-full border border-[#f6c4b8] px-3 py-1.5 text-xs font-semibold text-[#c0432c] transition hover:bg-[#ffece7]">Supprimer</button>
										</form>
									</div>
								</Td>
							</Row>
						))}
					</DataTable>
				)}
			</AdminCard>
		</div>
	);
}