"use client";

import { useActionState, useState } from "react";
import { StatusPill } from "@/components/client/portal-ui";
import type { ActionState } from "@/app/admin/actions";

export type FieldType =
	| "text"
	| "email"
	| "textarea"
	| "number"
	| "money"
	| "select"
	| "checkbox"
	| "date"
	| "url";

export type Field = {
	name: string;
	label: string;
	type: FieldType;
	required?: boolean;
	placeholder?: string;
	hint?: string;
	options?: { value: string; label: string }[];
	full?: boolean;
};

export type Cell = string | { badge: string } | { muted: string };

export type ManagedRow = {
	id: string;
	cells: Cell[];
	form: Record<string, string | boolean>;
};

export type ResourceManagerProps = {
	title: string;
	description?: string;
	columns: string[];
	rows: ManagedRow[];
	fields: Field[];
	saveAction: (prev: ActionState, fd: FormData) => Promise<ActionState>;
	deleteAction: (fd: FormData) => void | Promise<void>;
	createLabel?: string;
	emptyLabel?: string;
};

const initial: ActionState = { ok: false, message: "" };

function renderCell(cell: Cell) {
	if (typeof cell === "string") return cell;
	if ("badge" in cell) return <StatusPill status={cell.badge} />;
	return <span className="text-[#6f8db1]">{cell.muted}</span>;
}

export function ResourceManager({
	title,
	description,
	columns,
	rows,
	fields,
	saveAction,
	deleteAction,
	createLabel = "Ajouter",
	emptyLabel = "Aucun élément pour le moment.",
}: ResourceManagerProps) {
	const [state, formAction, pending] = useActionState(saveAction, initial);
	const [values, setValues] = useState<Record<string, string | boolean> | null>(null);
	const [open, setOpen] = useState(false);

	const startCreate = () => {
		setValues(null);
		setOpen(true);
	};
	const startEdit = (form: Record<string, string | boolean>) => {
		setValues(form);
		setOpen(true);
	};

	const v = values ?? {};

	return (
		<div className="glass panel-edge rounded-[1.5rem] p-6">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">{title}</h2>
					{description && <p className="mt-1 text-sm text-[#6f8db1]">{description}</p>}
				</div>
				<button type="button" onClick={startCreate} className="btn-primary text-sm">
					{createLabel}
				</button>
			</div>

			{open && (
				<form
					action={formAction}
					className="mt-5 grid gap-4 rounded-2xl border border-[#dbe8fa] bg-white/70 p-5"
					key={String(v.id ?? "new")}
				>
					<input type="hidden" name="id" defaultValue={String(v.id ?? "")} />
					<div className="grid gap-4 sm:grid-cols-2">
						{fields.map((f) => (
							<div key={f.name} className={f.full || f.type === "textarea" ? "sm:col-span-2" : ""}>
								{f.type === "checkbox" ? (
									<label htmlFor={f.name} className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#e0ebf8] bg-white/70 px-4 py-3">
										<input
											id={f.name}
											name={f.name}
											type="checkbox"
											defaultChecked={Boolean(v[f.name])}
											className="h-5 w-5 accent-[#2f8cff]"
										/>
										<span className="text-sm font-medium text-[#132b47]">{f.label}</span>
									</label>
								) : (
									<>
										<label htmlFor={f.name} className="form-label">
											{f.label}
											{f.required && <span className="text-[#c0432c]"> *</span>}
										</label>
										{f.type === "textarea" ? (
											<textarea
												id={f.name}
												name={f.name}
												rows={4}
												required={f.required}
												placeholder={f.placeholder}
												defaultValue={String(v[f.name] ?? "")}
												className="input"
											/>
										) : f.type === "select" ? (
											<select
												id={f.name}
												name={f.name}
												defaultValue={String(v[f.name] ?? f.options?.[0]?.value ?? "")}
												className="input"
											>
												{f.options?.map((o) => (
													<option key={o.value} value={o.value}>
														{o.label}
													</option>
												))}
											</select>
										) : (
											<input
												id={f.name}
												name={f.name}
												type={f.type === "money" || f.type === "number" ? "number" : f.type === "url" ? "url" : f.type === "email" ? "email" : f.type === "date" ? "date" : "text"}
												step={f.type === "money" ? "0.01" : undefined}
												required={f.required}
												placeholder={f.placeholder}
												defaultValue={String(v[f.name] ?? "")}
												className="input"
											/>
										)}
										{f.hint && <p className="form-hint">{f.hint}</p>}
									</>
								)}
							</div>
						))}
					</div>

					{state.message && (
						<p className={`text-sm ${state.ok ? "text-[#127a56]" : "text-[#c0432c]"}`}>{state.message}</p>
					)}

					<div className="flex flex-wrap gap-2">
						<button type="submit" disabled={pending} className="btn-primary text-sm disabled:opacity-60">
							{pending ? "Enregistrement…" : v.id ? "Mettre à jour" : "Créer"}
						</button>
						<button type="button" onClick={() => setOpen(false)} className="btn-ghost text-sm">
							Fermer
						</button>
					</div>
				</form>
			)}

			<div className="mt-5 overflow-x-auto">
				{rows.length === 0 ? (
					<p className="rounded-2xl border border-dashed border-[#cfe0f3] px-4 py-10 text-center text-sm text-[#6f8db1]">
						{emptyLabel}
					</p>
				) : (
					<table className="w-full min-w-[640px] border-collapse text-sm">
						<thead>
							<tr className="text-left text-xs uppercase tracking-[0.08em] text-[#7191b6]">
								{columns.map((c) => (
									<th key={c} className="pb-3 pr-4 font-semibold">
										{c}
									</th>
								))}
								<th className="pb-3 text-right font-semibold">Actions</th>
							</tr>
						</thead>
						<tbody>
							{rows.map((row) => (
								<tr key={row.id} className="border-t border-[#eaf1fa] text-[#3a5f8b]">
									{row.cells.map((cell, i) => (
										<td key={i} className="py-3 pr-4 align-middle">
											{renderCell(cell)}
										</td>
									))}
									<td className="py-3 text-right align-middle">
										<div className="inline-flex gap-2">
											<button
												type="button"
												onClick={() => startEdit(row.form)}
												className="rounded-full border border-[#cfe0f3] px-3 py-1.5 text-xs font-semibold text-[#1f63b6] transition hover:bg-[#eef4fc]"
											>
												Éditer
											</button>
											<DeleteButton id={row.id} action={deleteAction} />
										</div>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				)}
			</div>
		</div>
	);
}

function DeleteButton({
	id,
	action,
}: {
	id: string;
	action: (fd: FormData) => void | Promise<void>;
}) {
	return (
		<form
			action={action}
			onSubmit={(e) => {
				if (!confirm("Confirmer la suppression ?")) e.preventDefault();
			}}
		>
			<input type="hidden" name="id" value={id} />
			<button
				type="submit"
				className="rounded-full border border-[#f6c4b8] px-3 py-1.5 text-xs font-semibold text-[#c0432c] transition hover:bg-[#ffece7]"
			>
				Supprimer
			</button>
		</form>
	);
}
