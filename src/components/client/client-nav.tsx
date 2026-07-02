"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = {
	href: string;
	label: string;
	icon: keyof typeof icons;
	badge?: number;
};

const icons = {
	dashboard: (
		<>
			<rect x="3" y="3" width="7" height="9" rx="1.5" />
			<rect x="14" y="3" width="7" height="5" rx="1.5" />
			<rect x="14" y="11" width="7" height="10" rx="1.5" />
			<rect x="3" y="15" width="7" height="6" rx="1.5" />
		</>
	),
	services: (
		<>
			<path d="M4 7h16M4 12h16M4 17h16" />
			<circle cx="8" cy="7" r="1.4" />
			<circle cx="14" cy="12" r="1.4" />
			<circle cx="10" cy="17" r="1.4" />
		</>
	),
	orders: (
		<>
			<path d="M6 4h9l4 4v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" />
			<path d="M14 4v4h4M8 13h8M8 17h5" />
		</>
	),
	billing: (
		<>
			<rect x="3" y="5" width="18" height="14" rx="2" />
			<path d="M3 10h18M7 15h4" />
		</>
	),
	support: (
		<>
			<path d="M5 18v-6a7 7 0 0 1 14 0v6" />
			<rect x="3" y="13" width="4" height="6" rx="1.4" />
			<rect x="17" y="13" width="4" height="6" rx="1.4" />
		</>
	),
	notifications: (
		<>
			<path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z" />
			<path d="M10 19a2 2 0 0 0 4 0" />
		</>
	),
	profile: (
		<>
			<circle cx="12" cy="8" r="4" />
			<path d="M4 20a8 8 0 0 1 16 0" />
		</>
	),
	settings: (
		<>
			<circle cx="12" cy="12" r="3" />
			<path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
		</>
	),
};

export function ClientNav({ items }: { items: NavItem[] }) {
	const pathname = usePathname();

	return (
		<nav className="grid gap-1.5" aria-label="Navigation espace client">
			{items.map((item) => {
				const active =
					pathname === item.href || pathname.startsWith(`${item.href}/`);
				return (
					<Link
						key={item.href}
						href={item.href}
						aria-current={active ? "page" : undefined}
						className={`group relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition ${
							active
								? "bg-gradient-to-r from-[#2f8cff]/16 to-[#63d7b5]/12 text-[#123963] shadow-[inset_0_0_0_1px_rgba(47,140,255,0.28)]"
								: "text-[#41618a] hover:bg-[#eef5ff] hover:text-[#16385f]"
						}`}
					>
						<span
							className={`absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-full transition ${
								active ? "bg-gradient-to-b from-[#2f8cff] to-[#63d7b5]" : "bg-transparent"
							}`}
							aria-hidden="true"
						/>
						<svg
							width="20"
							height="20"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.6"
							strokeLinecap="round"
							strokeLinejoin="round"
							className={active ? "text-[#2f79ca]" : "text-[#7191b6] group-hover:text-[#2f79ca]"}
							aria-hidden="true"
						>
							{icons[item.icon]}
						</svg>
						<span className="flex-1">{item.label}</span>
						{item.badge ? (
							<span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#ff6b52] px-1.5 text-[11px] font-bold text-white">
								{item.badge > 99 ? "99+" : item.badge}
							</span>
						) : null}
					</Link>
				);
			})}
		</nav>
	);
}
