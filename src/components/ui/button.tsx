import Link from "next/link";

export function ButtonLink({
	href,
	children,
	variant = "primary",
}: {
	href: string;
	children: React.ReactNode;
	variant?: "primary" | "ghost" | "red" | "accent";
}) {
	const cls =
		variant === "primary"
			? "bg-gradient-to-r from-[#2f8cff] via-[#42b7ff] to-[#63d7b5] text-white shadow-[0_14px_30px_rgba(47,140,255,0.3)] hover:brightness-[1.03]"
			: variant === "red"
				? "bg-gradient-to-r from-[#ff6b52] to-[#ff9b6e] text-white shadow-[0_10px_24px_rgba(255,107,82,0.28)]"
				: variant === "accent"
					? "bg-gradient-to-r from-[#f5b63c] to-[#ffd987] text-[#2e2306] shadow-[0_10px_24px_rgba(245,182,60,0.25)]"
					: "border border-[#9ebee4] bg-white/75 text-[#15365f] hover:border-[#4e92da] hover:bg-white";

	return (
		<Link
			href={href}
			className={`inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b8fe8]/45 ${cls}`}
		>
			{children}
		</Link>
	);
}