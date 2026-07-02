"use client";

import { useMemo, useState } from "react";
import { EmptyState } from "@/components/client/portal-ui";
import { relativeTime } from "@/lib/format";

export type NotificationRow = {
	id: string;
	title: string;
	body: string;
	read: boolean;
	createdAt: string;
};

export function NotificationsView({ items }: { items: NotificationRow[] }) {
	const [filter, setFilter] = useState<"all" | "unread">("all");

	const filtered = useMemo(
		() => (filter === "unread" ? items.filter((n) => !n.read) : items),
		[items, filter]
	);

	const unread = items.filter((n) => !n.read).length;

	return (
		<div className="grid gap-4">
			<div className="flex flex-wrap gap-1.5">
				{(["all", "unread"] as const).map((key) => (
					<button
						key={key}
						type="button"
						onClick={() => setFilter(key)}
						className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
							filter === key
								? "bg-gradient-to-r from-[#2f8cff] to-[#63d7b5] text-white shadow-[0_8px_20px_rgba(47,140,255,0.28)]"
								: "border border-[#cfe0f3] bg-white/70 text-[#41618a] hover:border-[#5a9be2]"
						}`}
					>
						{key === "all" ? "Toutes" : `Non lues (${unread})`}
					</button>
				))}
			</div>

			{filtered.length === 0 ? (
				<EmptyState
					title="Aucune notification"
					description="Vous êtes à jour : aucune notification à afficher."
				/>
			) : (
				<div className="grid gap-2">
					{filtered.map((n) => (
						<div
							key={n.id}
							className={`glass-soft panel-edge rounded-2xl p-4 ${
								n.read ? "" : "ring-1 ring-[#bcd8f7]"
							}`}
						>
							<div className="flex items-start justify-between gap-3">
								<div className="min-w-0">
									<div className="flex items-center gap-2">
										{!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-[#2f8cff]" aria-hidden="true" />}
										<strong className="truncate text-sm text-[#132b47]">{n.title}</strong>
									</div>
									<p className="mt-1 text-sm text-[#4f739d]">{n.body}</p>
								</div>
								<span className="shrink-0 text-xs text-[#6f8db1]">{relativeTime(n.createdAt)}</span>
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
