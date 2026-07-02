"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type BellNotification = {
	id: string;
	title: string;
	read: boolean;
	createdAt: string;
};

export function NotificationBell({
	count,
	recent = [],
}: {
	count: number;
	recent?: BellNotification[];
}) {
	const [open, setOpen] = useState(false);
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!open) return;
		function onDown(e: PointerEvent) {
			if (!ref.current?.contains(e.target as Node)) setOpen(false);
		}
		function onKey(e: KeyboardEvent) {
			if (e.key === "Escape") setOpen(false);
		}
		document.addEventListener("pointerdown", onDown);
		document.addEventListener("keydown", onKey);
		return () => {
			document.removeEventListener("pointerdown", onDown);
			document.removeEventListener("keydown", onKey);
		};
	}, [open]);

	return (
		<div ref={ref} className="relative">
			<button
				type="button"
				aria-label="Notifications"
				aria-expanded={open}
				onClick={() => setOpen((v) => !v)}
				className="relative grid h-10 w-10 place-items-center rounded-full border border-[#c8dcf3] bg-white/85 text-[#2a4a70] transition hover:border-[#5a9be2] hover:text-[#16385f]"
			>
				<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
					<path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
					<path d="M10 19a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
				</svg>
				{count > 0 && (
					<span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#ff6b52] px-1 text-[10px] font-bold text-white">
						{count > 9 ? "9+" : count}
					</span>
				)}
			</button>

			{open && (
				<div
					role="menu"
					className="glass panel-edge absolute right-0 top-[calc(100%+0.6rem)] z-50 w-80 rounded-2xl p-3 shadow-[0_26px_58px_rgba(31,67,109,0.2)]"
				>
					<div className="flex items-center justify-between px-1 pb-2">
						<strong className="text-sm font-semibold text-[#132b47]">Notifications</strong>
						<span className="rounded-full bg-[#edf6ff] px-2 py-0.5 text-[11px] font-semibold text-[#2f79ca]">
							{count} non lues
						</span>
					</div>

					<div className="grid max-h-72 gap-1 overflow-auto">
						{recent.length === 0 ? (
							<p className="px-2 py-6 text-center text-sm text-[#6f8db1]">
								Aucune notification récente.
							</p>
						) : (
							recent.slice(0, 5).map((n) => (
								<div
									key={n.id}
									className={`rounded-xl px-3 py-2 text-sm ${
										n.read ? "text-[#5b7ea7]" : "bg-[#f2f8ff] text-[#1c3f66]"
									}`}
								>
									<span className={n.read ? "" : "font-semibold"}>{n.title}</span>
								</div>
							))
						)}
					</div>

					<Link
						href="/client/notifications"
						onClick={() => setOpen(false)}
						className="mt-2 block rounded-xl border border-[#cfe2f6] bg-[#f3f9ff] px-3 py-2 text-center text-sm font-semibold text-[#2f79ca] transition hover:border-[#5a9be2]"
					>
						Voir tout l&apos;historique
					</Link>
				</div>
			)}
		</div>
	);
}
