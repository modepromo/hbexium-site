"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createTicketAction, type ActionState } from "@/app/client/actions";
import { StatusPill, EmptyState } from "@/components/client/portal-ui";
import { formatDate, relativeTime } from "@/lib/format";

export type TicketRow = {
	id: string;
	subject: string;
	message: string;
	status: string;
	priority: string;
	createdAt: string;
	updatedAt: string;
	replies: { id: string; message: string; createdAt: string }[];
};

const initialState: ActionState = { ok: false, message: "" };

const priorityLabels: Record<string, string> = {
	LOW: "Basse",
	NORMAL: "Normale",
	HIGH: "Haute",
	URGENT: "Urgente",
};

export function SupportView({ tickets }: { tickets: TicketRow[] }) {
	const [state, formAction, pending] = useActionState(createTicketAction, initialState);
	const [openId, setOpenId] = useState<string | null>(null);
	const formRef = useRef<HTMLFormElement>(null);

	useEffect(() => {
		if (state.ok) formRef.current?.reset();
	}, [state]);

	return (
		<div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
			<div className="glass panel-edge h-fit rounded-[1.5rem] p-6">
				<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Nouvelle demande</h2>
				<p className="mt-1 text-sm text-[#5b7ea7]">
					Notre équipe support vous répond dans les meilleurs délais.
				</p>

				{state.message && (
					<div
						role="status"
						className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${
							state.ok
								? "border-[#b8ecd6] bg-[#e7f8f0] text-[#127a56]"
								: "border-[#f6c4b8] bg-[#ffece7] text-[#c0432c]"
						}`}
					>
						{state.message}
					</div>
				)}

				<form ref={formRef} action={formAction} className="mt-4 grid gap-3">
					<div>
						<label htmlFor="subject" className="form-label">Sujet</label>
						<input id="subject" name="subject" required minLength={4} className="input w-full" placeholder="Résumé de votre demande" />
					</div>
					<div>
						<label htmlFor="priority" className="form-label">Priorité</label>
						<select id="priority" name="priority" className="input w-full" defaultValue="NORMAL">
							<option value="LOW">Basse</option>
							<option value="NORMAL">Normale</option>
							<option value="HIGH">Haute</option>
							<option value="URGENT">Urgente</option>
						</select>
					</div>
					<div>
						<label htmlFor="message" className="form-label">Message</label>
						<textarea id="message" name="message" required minLength={10} rows={5} className="input w-full resize-y" placeholder="Décrivez votre besoin en détail…" />
					</div>
					<button
						type="submit"
						disabled={pending}
						className="btn-primary mt-1 disabled:cursor-not-allowed disabled:opacity-60"
					>
						{pending ? "Envoi en cours…" : "Envoyer la demande"}
					</button>
				</form>
			</div>

			<div className="grid gap-3">
				<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Vos tickets</h2>
				{tickets.length === 0 ? (
					<EmptyState
						title="Aucun ticket"
						description="Vous n'avez pas encore ouvert de demande de support."
					/>
				) : (
					tickets.map((ticket) => {
						const open = openId === ticket.id;
						return (
							<div key={ticket.id} className="glass-soft panel-edge rounded-2xl p-4">
								<button
									type="button"
									onClick={() => setOpenId(open ? null : ticket.id)}
									className="flex w-full items-start justify-between gap-3 text-left"
									aria-expanded={open}
								>
									<div className="min-w-0">
										<strong className="block truncate text-sm text-[#132b47]">{ticket.subject}</strong>
										<span className="text-xs text-[#6f8db1]">
											#{ticket.id.slice(-6).toUpperCase()} · {relativeTime(ticket.updatedAt)} · Priorité {priorityLabels[ticket.priority] ?? ticket.priority}
										</span>
									</div>
									<StatusPill status={ticket.status} />
								</button>

								{open && (
									<div className="mt-4 grid gap-3 border-t border-[#e2ecf7] pt-4">
										<div className="rounded-2xl bg-white/70 px-4 py-3 text-sm text-[#3a5f8b]">
											<span className="mb-1 block text-xs font-semibold text-[#7191b6]">
												Vous · {formatDate(ticket.createdAt)}
											</span>
											{ticket.message}
										</div>
										{ticket.replies.map((reply) => (
											<div key={reply.id} className="rounded-2xl border border-[#d6e5f5] bg-[#f2f8ff] px-4 py-3 text-sm text-[#1c3f66]">
												<span className="mb-1 block text-xs font-semibold text-[#2f79ca]">
													HBexium · {formatDate(reply.createdAt)}
												</span>
												{reply.message}
											</div>
										))}
									</div>
								)}
							</div>
						);
					})
				)}
			</div>
		</div>
	);
}
