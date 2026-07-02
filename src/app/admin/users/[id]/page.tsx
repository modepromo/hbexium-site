import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-guard";
import { getAdminUserDetail } from "@/server/services/admin.service";
import { PageHeader, AdminCard, StatusPill, EmptyState } from "@/components/admin/admin-ui";
import { updateUserRoleAction } from "@/app/admin/actions";
import { formatDate, relativeTime } from "@/lib/format";

export const dynamic = "force-dynamic";

const roles = ["CLIENT", "STAFF", "ADMIN", "SUPER_ADMIN"];

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	await requireAdmin();
	const user = await getAdminUserDetail(id);
	if (!user) notFound();

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Utilisateurs · Dossier"
				title={user.name ?? user.email}
				description={`${user.email} · Inscrit ${formatDate(user.createdAt)}`}
				actions={<Link href="/admin/users" className="btn-ghost text-sm">← Utilisateurs</Link>}
			/>

			<div className="grid gap-6 lg:grid-cols-[1fr_320px]">
				<div className="grid gap-6">
					<AdminCard>
						<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Profil</h2>
						<dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
							<div className="flex justify-between gap-2 sm:block"><dt className="text-[#6f8db1]">Nom</dt><dd className="text-[#132b47]">{user.name ?? "—"}</dd></div>
							<div className="flex justify-between gap-2 sm:block"><dt className="text-[#6f8db1]">Email</dt><dd className="text-[#132b47]">{user.email}</dd></div>
							<div className="flex justify-between gap-2 sm:block"><dt className="text-[#6f8db1]">Rôle</dt><dd className="text-[#132b47]">{user.role}</dd></div>
							<div className="flex justify-between gap-2 sm:block"><dt className="text-[#6f8db1]">2FA</dt><dd className="text-[#132b47]">{user.twoFactorEnabled ? "Activée" : "Désactivée"}</dd></div>
							{user.profile?.phone && <div className="flex justify-between gap-2 sm:block"><dt className="text-[#6f8db1]">Téléphone</dt><dd className="text-[#132b47]">{user.profile.phone}</dd></div>}
							{user.profile?.company && <div className="flex justify-between gap-2 sm:block"><dt className="text-[#6f8db1]">Société</dt><dd className="text-[#132b47]">{user.profile.company}</dd></div>}
							{user.profile?.country && <div className="flex justify-between gap-2 sm:block"><dt className="text-[#6f8db1]">Pays</dt><dd className="text-[#132b47]">{user.profile.country}</dd></div>}
							{user.profile?.address && <div className="flex justify-between gap-2 sm:block"><dt className="text-[#6f8db1]">Adresse</dt><dd className="text-[#132b47]">{user.profile.address}</dd></div>}
						</dl>
					</AdminCard>

					<AdminCard>
						<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Tickets</h2>
						{user.tickets.length === 0 ? (
							<p className="mt-3 text-sm text-[#6f8db1]">Aucun ticket.</p>
						) : (
							<div className="mt-4 grid gap-2">
								{user.tickets.map((t) => (
									<Link key={t.id} href={`/admin/tickets/${t.id}`} className="flex items-center justify-between gap-2 rounded-xl border border-[#eef2f8] bg-white/70 px-4 py-2.5 text-sm hover:bg-[#f6faff]">
										<strong className="text-[#132b47]">{t.subject}</strong>
										<StatusPill status={t.status} />
									</Link>
								))}
							</div>
						)}
					</AdminCard>

					<AdminCard>
						<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Activité récente</h2>
						{user.auditLogs.length === 0 && user.notifications.length === 0 ? (
							<div className="mt-3"><EmptyState title="Aucune activité" description="L'historique d'activité apparaîtra ici." /></div>
						) : (
							<div className="mt-4 grid gap-2 text-sm">
								{user.notifications.map((n) => (
									<div key={n.id} className="rounded-xl border border-[#eef2f8] bg-white/70 px-4 py-2.5">
										<div className="flex items-center justify-between gap-2">
											<strong className="text-[#132b47]">{n.title}</strong>
											<span className="text-xs text-[#9fb2cc]">{relativeTime(n.createdAt)}</span>
										</div>
										<p className="mt-1 text-xs text-[#6f8db1]">{n.body}</p>
									</div>
								))}
								{user.auditLogs.map((a) => (
									<div key={a.id} className="flex items-center justify-between gap-2 px-1 text-xs text-[#9fb2cc]">
										<span>{a.action} · {a.entity}</span>
										<span>{relativeTime(a.createdAt)}</span>
									</div>
								))}
							</div>
						)}
					</AdminCard>
				</div>

				<aside className="grid gap-4">
					<AdminCard>
						<h3 className="text-sm font-semibold text-[#132b47]">Rôle & accès</h3>
						<form action={updateUserRoleAction} className="mt-3 grid gap-2">
							<input type="hidden" name="id" value={user.id} />
							<select name="role" defaultValue={user.role} className="input !py-2 !text-sm">
								{roles.map((r) => <option key={r} value={r}>{r}</option>)}
							</select>
							<button type="submit" className="btn-ghost text-sm">Mettre à jour le rôle</button>
						</form>
					</AdminCard>

					{user.client && (
						<AdminCard>
							<h3 className="text-sm font-semibold text-[#132b47]">Compte client</h3>
							<p className="mt-2 text-xs text-[#6f8db1]">
								{user.client._count.orders} commande(s) · {user.client._count.invoices} facture(s) · {user.client._count.services} service(s)
							</p>
							<div className="mt-3 grid gap-2">
								<Link href={`/admin/clients/${user.client.id}`} className="btn-ghost justify-center text-xs">Dossier client</Link>
								<Link href={`/admin/billing/${user.client.id}`} className="btn-ghost justify-center text-xs">Facturation</Link>
							</div>
						</AdminCard>
					)}
				</aside>
			</div>
		</div>
	);
}
