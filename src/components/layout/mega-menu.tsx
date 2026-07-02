"use client";

import type { Route } from "next";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const solutions: [string, Route, string][] = [
	["Cloud & Hosting", "/infrastructure-cloud", "Infra resilientes et elastiques."],
	["Serveurs VPS", "/vps", "Performance dediee pour applications critiques."],
	["Hebergement Web", "/web-hosting", "Sites rapides, proteges et maintenus."],
	["Cybersecurite", "/cybersecurity", "Controles proactifs et plans de reprise."],
	["Marketplace", "/marketplace", "Produits et modules prets a deployer."],
	["Documentation", "/docs", "Guides operationnels et standards techniques."],
];

export function MegaMenu() {
	const [open, setOpen] = useState(false);
	const containerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!open) return;

		function onPointerDown(event: PointerEvent) {
			if (!containerRef.current?.contains(event.target as Node)) {
				setOpen(false);
			}
		}

		function onKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape") setOpen(false);
		}

		document.addEventListener("pointerdown", onPointerDown);
		document.addEventListener("keydown", onKeyDown);

		return () => {
			document.removeEventListener("pointerdown", onPointerDown);
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [open]);

	return (
		<div ref={containerRef} className="relative">
			<button
				type="button"
				aria-expanded={open}
				aria-haspopup="true"
				onClick={() => setOpen((value) => !value)}
				className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium transition ${
					open
						? "bg-[#eaf3ff] text-[#16385f]"
						: "text-[#2a4a70] hover:bg-[#eaf3ff] hover:text-[#16385f]"
				}`}
			>
				Solutions
				<svg
					width="12"
					height="12"
					viewBox="0 0 12 12"
					aria-hidden="true"
					className={`transition-transform ${open ? "rotate-180" : ""}`}
				>
					<path
						d="M2.5 4.5 6 8l3.5-3.5"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.6"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			</button>

			{open && (
				<div
					role="menu"
					aria-label="Solutions"
					className="glass panel-edge fixed left-1/2 top-[calc(5rem+0.6rem)] z-40 w-[min(760px,calc(100vw-2.5rem))] -translate-x-1/2 rounded-[1.6rem] p-5 shadow-[0_26px_58px_rgba(31,67,109,0.2)]"
				>
					<div className="grid gap-3 sm:grid-cols-2">
						{solutions.map(([label, href, copy]) => (
							<Link
								key={href}
								href={href as Route}
								role="menuitem"
								onClick={() => setOpen(false)}
								className="rounded-2xl border border-[#d6e5f5] bg-white/82 p-4 transition hover:-translate-y-0.5 hover:border-[#5a9be2] hover:shadow-[0_16px_34px_rgba(30,69,112,0.16)]"
							>
								<strong className="font-[var(--font-display)] text-lg tracking-[-0.02em] text-[#122c49]">
									{label}
								</strong>
								<p className="mt-1 text-sm text-[#355a86]">{copy}</p>
							</Link>
						))}
					</div>

					<div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#cfe2f6] bg-[#f3f9ff] px-4 py-3">
						<span className="text-sm text-[#355a86]">
							Besoin d&apos;aide pour choisir votre solution ?
						</span>
						<Link
							href="/contact"
							onClick={() => setOpen(false)}
							className="text-sm font-semibold text-[#2f79ca] hover:text-[#1e5eab]"
						>
							Parler a un expert →
						</Link>
					</div>
				</div>
			)}
		</div>
	);
}
