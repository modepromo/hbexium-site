"use client";

import { useRef } from "react";
import { replyTicketAction } from "@/app/admin/billing-actions";

export function TicketReplyForm({
	ticketId,
	currentStatus,
}: {
	ticketId: string;
	currentStatus: string;
}) {
	const ref = useRef<HTMLFormElement>(null);

	return (
		<form
			ref={ref}
			action={async (fd) => {
				await replyTicketAction(fd);
				ref.current?.reset();
			}}
			className="mt-4 grid gap-3"
		>
			<input type="hidden" name="ticketId" value={ticketId} />
			<textarea
				name="message"
				rows={5}
				required
				placeholder="Votre réponse au client…"
				className="input"
			/>
			<div className="flex flex-wrap items-center gap-3">
				<button type="submit" className="btn-primary text-sm">Envoyer la réponse</button>
				<label className="flex items-center gap-2 text-xs text-[#4f739d]">
					Marquer le ticket comme
					<select
						name="status"
						defaultValue={currentStatus === "OPEN" ? "PENDING" : currentStatus}
						className="input !py-2 !text-xs"
					>
						<option value="PENDING">En attente</option>
						<option value="RESOLVED">Résolu</option>
						<option value="CLOSED">Fermé</option>
						<option value="OPEN">Ouvert</option>
					</select>
				</label>
			</div>
		</form>
	);
}
