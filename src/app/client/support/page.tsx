import { getSupportData } from "@/server/services/client-portal.service";
import { getPublicFaqs } from "@/server/services/public-content.service";
import { PageHeader } from "@/components/client/portal-ui";
import { SupportView, type TicketRow } from "@/components/client/support-view";

export default async function Page() {
	const data = await getSupportData();
	if (!data) return null;
	const faqs = await getPublicFaqs();

	const tickets: TicketRow[] = data.tickets.map((t) => ({
		id: t.id,
		subject: t.subject,
		message: t.message,
		status: t.status,
		priority: t.priority,
		createdAt: t.createdAt.toISOString(),
		updatedAt: t.updatedAt.toISOString(),
		replies: t.replies.map((r) => ({
			id: r.id,
			message: r.message,
			createdAt: r.createdAt.toISOString(),
		})),
	}));

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Support"
				title="Centre d'assistance"
				description="Ouvrez une demande, suivez vos tickets et échangez avec notre équipe, au même endroit."
			/>
			<SupportView tickets={tickets} />

			{faqs.length > 0 && (
				<section className="glass panel-edge rounded-[1.5rem] p-6">
					<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">
						Questions frequentes
					</h2>
					<p className="mt-1 text-sm text-[#6f8db1]">
						Trouvez une reponse immediate avant d&apos;ouvrir un ticket.
					</p>
					<div className="mt-5 grid gap-3">
						{faqs.slice(0, 8).map((f, i) => (
							<details
								key={`${f.question}-${i}`}
								className="group rounded-2xl border border-[#e0ebf8] bg-white/70 p-4 [&_summary::-webkit-details-marker]:hidden"
							>
								<summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold text-[#132b47]">
									{f.question}
									<span
										className="text-[#2f8cff] transition group-open:rotate-45"
										aria-hidden="true"
									>
										+
									</span>
								</summary>
								<p className="mt-3 text-sm leading-7 text-[#355a86]">{f.answer}</p>
							</details>
						))}
					</div>
				</section>
			)}
		</div>
	);
}