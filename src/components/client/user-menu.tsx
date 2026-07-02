"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { signOutAction } from "@/app/client/actions";

export function UserMenu({
	name,
	email,
	initials,
	role,
}: {
	name: string;
	email: string;
	initials: string;
	role: string;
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
				aria-expanded={open}
				onClick={() => setOpen((v) => !v)}
				className="inline-flex items-center gap-2.5 rounded-full border border-[#c8dcf3] bg-white/85 py-1.5 pl-1.5 pr-3 text-sm font-semibold text-[#16385f] transition hover:border-[#5a9be2]"
			>
				<span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-[#2f8cff] to-[#63d7b5] text-xs font-bold text-white">
					{initials}
				</span>
				<span className="hidden max-w-[9rem] truncate sm:block">{name}</span>
				<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`}>
					<path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			</button>

			{open && (
				<div
					role="menu"
					className="glass panel-edge absolute right-0 top-[calc(100%+0.6rem)] z-50 w-64 rounded-2xl p-3 shadow-[0_26px_58px_rgba(31,67,109,0.2)]"
				>
					<div className="rounded-xl bg-[#f3f9ff] px-3 py-3">
						<strong className="block truncate text-sm text-[#132b47]">{name}</strong>
						<span className="block truncate text-xs text-[#5b7ea7]">{email}</span>
						<span className="mt-2 inline-flex rounded-full border border-[#bfe0ff] bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#2f79ca]">
							{role}
						</span>
					</div>

					<div className="mt-2 grid gap-1">
						<Link
							href="/client/profile"
							onClick={() => setOpen(false)}
							className="rounded-xl px-3 py-2 text-sm text-[#41618a] transition hover:bg-[#eef5ff] hover:text-[#16385f]"
						>
							Mon profil
						</Link>
						<Link
							href="/client/settings"
							onClick={() => setOpen(false)}
							className="rounded-xl px-3 py-2 text-sm text-[#41618a] transition hover:bg-[#eef5ff] hover:text-[#16385f]"
						>
							Paramètres
						</Link>
						<Link
							href="/"
							onClick={() => setOpen(false)}
							className="rounded-xl px-3 py-2 text-sm text-[#41618a] transition hover:bg-[#eef5ff] hover:text-[#16385f]"
						>
							Retour au site
						</Link>
					</div>

					<form action={signOutAction} className="mt-2 border-t border-[#dbe8f7] pt-2">
						<button
							type="submit"
							className="w-full rounded-xl bg-[#fff1ef] px-3 py-2 text-left text-sm font-semibold text-[#c0432c] transition hover:bg-[#ffe4df]"
						>
							Déconnexion
						</button>
					</form>
				</div>
			)}
		</div>
	);
}
