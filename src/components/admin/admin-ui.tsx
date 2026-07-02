import type { ReactNode } from "react";

export { PageHeader, PortalCard as AdminCard, StatTile, StatusPill, EmptyState } from "@/components/client/portal-ui";

export function DataTable({
	head,
	children,
	minWidth = 720,
}: {
	head: ReactNode;
	children: ReactNode;
	minWidth?: number;
}) {
	return (
		<div className="overflow-x-auto">
			<table className="w-full border-collapse text-sm" style={{ minWidth }}>
				<thead>
					<tr className="text-left text-xs uppercase tracking-[0.08em] text-[#7191b6]">{head}</tr>
				</thead>
				<tbody>{children}</tbody>
			</table>
		</div>
	);
}

export function Th({ children, className = "" }: { children?: ReactNode; className?: string }) {
	return <th className={`pb-3 pr-4 font-semibold ${className}`}>{children}</th>;
}

export function Td({ children, className = "" }: { children?: ReactNode; className?: string }) {
	return <td className={`py-3 pr-4 align-middle ${className}`}>{children}</td>;
}

export function Row({ children }: { children: ReactNode }) {
	return <tr className="border-t border-[#eaf1fa] text-[#3a5f8b]">{children}</tr>;
}
