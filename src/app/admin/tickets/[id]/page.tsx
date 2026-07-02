import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminTicket } from "@/server/services/admin.service";
import { PageHeader, AdminCard, StatusPill } from "@/components/admin/admin-ui";
import { setTicketStatusAction, setTicketPriorityAction } from "@/app/admin/billing-actions";
import { TicketReplyForm } from "@/components/admin/ticket-reply-form";
import { formatDate, relativeTime } from "@/lib/format";

export const dynamic = "force-dynamic";

const statuses = ["OPEN", "PENDING", "RESOLVED", "CLOSED"];
const priorities = ["LOW", "NORMAL", "HIGH", "URGENT"];

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	const ticket = await getAdminTicket(id);
	if (!ticket) notFound();

	const client = ticket.client ?? null;

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Support · Ticket"
				title={ticket.subject}
				description={`Reçu ${relativeTime(ticket.createdAt)} · ${ticket.user?.email ?? ""}`}
				actions={
					<Link href="/admin/tickets" className="btn-ghost text-sm">← Tous les tickets</Link>
				}
			/>

			<div className="grid gap-6 lg:grid-cols-[1fr_320px]">
				<div className="grid gap-4">
					<AdminCard>
						<div className="flex flex-wrap items-center justify-between gap-2">
							<strong className="text-sm text-[#132b47]">{ticket.user?.name ?? ticket.user?.email}</strong>
							<span className="text-xs text-[#6f8db1]">{formatDate(ticket.createdAt)}</span>
						</div>
						<p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#3a5f8b]">{ticket.message}</p>
					</AdminCard>

					{ticket.replies.map((r) => {
						const fromClient = r.authorId === ticket.userId;
						return (
							<div
								key={r.id}
								className={`glass panel-edge rounded-[1.5rem] p-6 ${fromClient ? "" : "border-l-4 border-l-[#2f8cff] bg-[#f6faff]/60"}`}
							>
								<div className="flex flex-wrap items-center justify-between gap-2">
									<strong className="text-sm text-[#132b47]">
										{fromClient ? "Client" : "Support HBexium"}
									</strong>
									<span className="text-xs text-[#6f8db1]">{relativeTime(r.createdAt)}</span>
								</div>
								<p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#3a5f8b]">{r.message}</p>
							</div>
						);
					})}

					<AdminCard>
						<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Répondre</h2>
						<p className="mt-1 text-sm text-[#6f8db1]">La réponse est envoyée au client par e-mail et notification.</p>
						<TicketReplyForm ticketId={ticket.id} currentStatus={ticket.status} />
					</AdminCard>
				</div>

				<aside className="grid gap-4">
					<AdminCard>
						<h3 className="text-sm font-semibold text-[#132b47]">État</h3>
						<div className="mt-3"><StatusPill status={ticket.status} /></div>
						<form action={setTicketStatusAction} className="mt-4 grid gap-2">
							<input type="hidden" name="id" value={ticket.id} />
							<label className="form-label">Changer le statut</label>
							<div className="flex gap-2">
								<select name="status" defaultValue={ticket.status} className="input !py-2 !text-sm">
									{statuses.map((s) => <option key={s} value={s}>{s}</option>)}
								</select>
								<button type="submit" className="btn-ghost !px-3 !py-2 text-xs">OK</button>
							</div>
						</form>
						<form action={setTicketPriorityAction} className="mt-4 grid gap-2 border-t border-[#eaf1fa] pt-4">
							<input type="hidden" name="id" value={ticket.id} />
							<label className="form-label">Priorité</label>
							<div className="flex gap-2">
								<select name="priority" defaultValue={ticket.priority} className="input !py-2 !text-sm">
									{priorities.map((p) => <option key={p} value={p}>{p}</option>)}
								</select>
								<button type="submit" className="btn-ghost !px-3 !py-2 text-xs">OK</button>
							</div>
						</form>
					</AdminCard>

					<AdminCard>
						<h3 className="text-sm font-semibold text-[#132b47]">Demandeur</h3>
						<dl className="mt-3 grid gap-2 text-sm">
							<div className="flex justify-between gap-2"><dt className="text-[#6f8db1]">Nom</dt><dd className="text-[#132b47]">{ticket.user?.name ?? "—"}</dd></div>
							<div className="flex justify-between gap-2"><dt className="text-[#6f8db1]">Email</dt><dd className="text-[#132b47]">{ticket.user?.email}</dd></div>
							{ticket.user?.profile?.phone && (
								<div className="flex justify-between gap-2"><dt className="text-[#6f8db1]">Tél.</dt><dd className="text-[#132b47]">{ticket.user.profile.phone}</dd></div>
							)}
							{ticket.user?.profile?.company && (
								<div className="flex justify-between gap-2"><dt className="text-[#6f8db1]">Société</dt><dd className="text-[#132b47]">{ticket.user.profile.company}</dd></div>
							)}
						</dl>
						{client && (
							<Link href={`/admin/clients/${client.id}`} className="btn-ghost mt-4 w-full justify-center text-xs">
								Voir le dossier client
							</Link>
						)}
					</AdminCard>
				</aside>
			</div>
		</div>
	);
}
