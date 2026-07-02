import Link from "next/link";
import type { ReactNode } from "react";

export function PageHeader({
	eyebrow,
	title,
	description,
	actions,
}: {
	eyebrow?: string;
	title: string;
	description?: string;
	actions?: ReactNode;
}) {
	return (
		<div className="flex flex-wrap items-end justify-between gap-4">
			<div>
				{eyebrow && (
					<span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2f79ca]">
						{eyebrow}
					</span>
				)}
				<h1 className="mt-2 font-[var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-[#0f2743] md:text-4xl">
					{title}
				</h1>
				{description && (
					<p className="mt-2 max-w-2xl text-sm leading-6 text-[#4f739d]">{description}</p>
				)}
			</div>
			{actions && <div className="flex flex-wrap gap-2">{actions}</div>}
		</div>
	);
}

export function PortalCard({
	children,
	className = "",
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<div
			className={`glass panel-edge rounded-[1.5rem] p-6 ${className}`}
		>
			{children}
		</div>
	);
}

export function StatTile({
	label,
	value,
	hint,
	tone = "blue",
}: {
	label: string;
	value: ReactNode;
	hint?: string;
	tone?: "blue" | "green" | "amber" | "red";
}) {
	const tones: Record<string, string> = {
		blue: "from-[#2f8cff]/14 to-[#63d7b5]/10 text-[#1f63b6]",
		green: "from-[#24b783]/16 to-[#63d7b5]/10 text-[#127a56]",
		amber: "from-[#f5b63c]/18 to-[#ffd987]/12 text-[#9a6a10]",
		red: "from-[#ff6b52]/16 to-[#ff9b6e]/10 text-[#c0432c]",
	};
	return (
		<div className="glass-soft panel-edge rounded-2xl p-5">
			<div className={`inline-flex rounded-xl bg-gradient-to-br px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] ${tones[tone]}`}>
				{label}
			</div>
			<div className="mt-3 font-[var(--font-display)] text-3xl font-bold tracking-[-0.02em] text-[#0f2743]">
				{value}
			</div>
			{hint && <p className="mt-1 text-xs text-[#6f8db1]">{hint}</p>}
		</div>
	);
}

const statusStyles: Record<string, string> = {
	// generic
	active: "bg-[#e7f8f0] text-[#127a56] border-[#b8ecd6]",
	paid: "bg-[#e7f8f0] text-[#127a56] border-[#b8ecd6]",
	pending: "bg-[#fff5e2] text-[#9a6a10] border-[#f4d99a]",
	overdue: "bg-[#ffece7] text-[#c0432c] border-[#f6c4b8]",
	cancelled: "bg-[#f0f2f6] text-[#6b7c92] border-[#dbe1ea]",
	failed: "bg-[#ffece7] text-[#c0432c] border-[#f6c4b8]",
	open: "bg-[#e9f2ff] text-[#1f63b6] border-[#bcd8f7]",
	default: "bg-[#eef4fc] text-[#3a5f8b] border-[#cfe0f3]",
};

export function StatusPill({ status }: { status: string }) {
	const key = status.toLowerCase();
	const style =
		statusStyles[key] ??
		(key.includes("paid") || key.includes("active") || key.includes("resolved")
			? statusStyles.paid
			: key.includes("pend") || key.includes("provision") || key.includes("sent")
				? statusStyles.pending
				: key.includes("over") || key.includes("fail") || key.includes("refund")
					? statusStyles.overdue
					: key.includes("cancel") || key.includes("void") || key.includes("closed")
						? statusStyles.cancelled
						: statusStyles.default);
	return (
		<span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${style}`}>
			<span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
			{status}
		</span>
	);
}

export function EmptyState({
	title,
	description,
	actionHref,
	actionLabel,
}: {
	title: string;
	description: string;
	actionHref?: string;
	actionLabel?: string;
}) {
	return (
		<div className="glass-soft panel-edge rounded-2xl px-6 py-12 text-center">
			<div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[#2f8cff]/16 to-[#63d7b5]/12 text-[#2f79ca]">
				<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
					<circle cx="11" cy="11" r="7" />
					<path d="m20 20-3-3" strokeLinecap="round" />
				</svg>
			</div>
			<h3 className="mt-4 font-[var(--font-display)] text-lg font-semibold text-[#132b47]">{title}</h3>
			<p className="mx-auto mt-1 max-w-md text-sm text-[#5b7ea7]">{description}</p>
			{actionHref && actionLabel && (
				<Link
					href={actionHref}
					className="mt-5 inline-flex rounded-full bg-gradient-to-r from-[#2f8cff] to-[#63d7b5] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(47,140,255,0.28)] transition hover:brightness-105"
				>
					{actionLabel}
				</Link>
			)}
		</div>
	);
}
