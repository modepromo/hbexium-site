"use client";

import { useRef, useState } from "react";
import {
	saveBenefitAction,
	extendBenefitAction,
	deleteBenefitAction,
} from "@/app/admin/billing-actions";

export type BenefitClientOption = { id: string; label: string };
export type BenefitRow = {
	id: string;
	name: string;
	clientLabel: string;
	typeLabel: string;
	valueLabel: string;
	period: string;
	active: boolean;
	form: Record<string, string | boolean>;
};

const TYPES = [
	{ value: "LOYALTY", label: "Fidélité" },
	{ value: "DISCOUNT", label: "Remise" },
	{ value: "CREDIT", label: "Crédit" },
	{ value: "UPGRADE", label: "Montée en gamme" },
	{ value: "GIFT", label: "Cadeau" },
];

export function BenefitsManager({
	rows,
	clients,
}: {
	rows: BenefitRow[];
	clients: BenefitClientOption[];
}) {
	const formRef = useRef<HTMLFormElement>(null);
	const [values, setValues] = useState<Record<string, string | boolean>>({});
	const [open, setOpen] = useState(false);

	const startCreate = () => {
		setValues({});
		setOpen(true);
	};
	const startEdit = (form: Record<string, string | boolean>) => {
		setValues(form);
		setOpen(true);
	};

	return (
		<div className="glass panel-edge rounded-[1.5rem] p-6">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Avantages (Benefits)</h2>
					<p className="mt-1 text-sm text-[#6f8db1]">Récompenses et avantages pour vos clients existants.</p>
				</div>
				<button type="button" onClick={startCreate} className="btn-primary text-sm">Nouvel avantage</button>
			</div>

			{open && (
				<form
					ref={formRef}
					key={String(values.id ?? "new")}
					action={async (fd) => {
						await saveBenefitAction(fd);
						setOpen(false);
					}}
					className="mt-5 grid gap-4 rounded-2xl border border-[#dbe8fa] bg-white/70 p-5 sm:grid-cols-2"
				>
					<input type="hidden" name="id" defaultValue={String(values.id ?? "")} />
					<div>
						<label className="form-label">Nom *</label>
						<input name="name" required defaultValue={String(values.name ?? "")} className="input" />
					</div>
					<div>
						<label className="form-label">Client bénéficiaire</label>
						<select name="clientId" defaultValue={String(values.clientId ?? "")} className="input">
							<option value="">Tous les clients</option>
							{clients.map((c) => (
								<option key={c.id} value={c.id}>{c.label}</option>
							))}
						</select>
					</div>
					<div>
						<label className="form-label">Type</label>
						<select name="type" defaultValue={String(values.type ?? "LOYALTY")} className="input">
							{TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
						</select>
					</div>
					<div>
						<label className="form-label">Valeur</label>
						<input name="value" type="number" step="0.01" defaultValue={String(values.value ?? "")} className="input" placeholder="ex : 10" />
						<label className="mt-2 flex items-center gap-2 text-xs text-[#4f739d]">
							<input name="isPercent" type="checkbox" defaultChecked={Boolean(values.isPercent)} className="h-4 w-4 accent-[#2f8cff]" />
							La valeur est un pourcentage (sinon montant)
						</label>
					</div>
					<div>
						<label className="form-label">Code (optionnel)</label>
						<input name="code" defaultValue={String(values.code ?? "")} className="input" placeholder="VIP2026" />
					</div>
					<div>
						<label className="form-label">Actif</label>
						<label className="flex h-[46px] items-center gap-2 rounded-xl border border-[#e0ebf8] bg-white/70 px-4">
							<input name="active" type="checkbox" defaultChecked={values.active !== false} className="h-5 w-5 accent-[#2f8cff]" />
							<span className="text-sm text-[#132b47]">Activé</span>
						</label>
					</div>
					<div>
						<label className="form-label">Début</label>
						<input name="startAt" type="date" defaultValue={String(values.startAt ?? "")} className="input" />
					</div>
					<div>
						<label className="form-label">Fin (optionnel)</label>
						<input name="endAt" type="date" defaultValue={String(values.endAt ?? "")} className="input" />
					</div>
					<div className="sm:col-span-2">
						<label className="form-label">Description</label>
						<textarea name="description" rows={2} defaultValue={String(values.description ?? "")} className="input" />
					</div>
					<div className="flex gap-2 sm:col-span-2">
						<button type="submit" className="btn-primary text-sm">{values.id ? "Mettre à jour" : "Créer"}</button>
						<button type="button" onClick={() => setOpen(false)} className="btn-ghost text-sm">Fermer</button>
					</div>
				</form>
			)}

			<div className="mt-5 overflow-x-auto">
				{rows.length === 0 ? (
					<p className="rounded-2xl border border-dashed border-[#cfe0f3] px-4 py-10 text-center text-sm text-[#6f8db1]">
						Aucun avantage. Créez le premier.
					</p>
				) : (
					<table className="w-full min-w-[720px] border-collapse text-sm">
						<thead>
							<tr className="text-left text-xs uppercase tracking-[0.08em] text-[#7191b6]">
								<th className="pb-3 pr-4 font-semibold">Avantage</th>
								<th className="pb-3 pr-4 font-semibold">Client</th>
								<th className="pb-3 pr-4 font-semibold">Type</th>
								<th className="pb-3 pr-4 font-semibold">Valeur</th>
								<th className="pb-3 pr-4 font-semibold">Période</th>
								<th className="pb-3 pr-4 font-semibold">Statut</th>
								<th className="pb-3 text-right font-semibold">Actions</th>
							</tr>
						</thead>
						<tbody>
							{rows.map((b) => (
								<tr key={b.id} className="border-t border-[#eaf1fa] text-[#3a5f8b]">
									<td className="py-3 pr-4 font-semibold text-[#132b47]">{b.name}</td>
									<td className="py-3 pr-4 text-[#6f8db1]">{b.clientLabel}</td>
									<td className="py-3 pr-4">{b.typeLabel}</td>
									<td className="py-3 pr-4">{b.valueLabel}</td>
									<td className="py-3 pr-4 text-[#6f8db1]">{b.period}</td>
									<td className="py-3 pr-4">
										<span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${b.active ? "bg-[#e7f8f0] text-[#127a56]" : "bg-[#f0f2f6] text-[#6b7c92]"}`}>
											{b.active ? "Actif" : "Inactif"}
										</span>
									</td>
									<td className="py-3 text-right">
										<div className="inline-flex flex-wrap justify-end gap-2">
											<button type="button" onClick={() => startEdit(b.form)} className="rounded-full border border-[#cfe0f3] px-3 py-1.5 text-xs font-semibold text-[#1f63b6] hover:bg-[#eef4fc]">Éditer</button>
											<form action={extendBenefitAction} className="inline-flex items-center gap-1">
												<input type="hidden" name="id" value={b.id} />
												<input type="hidden" name="months" value="1" />
												<button type="submit" className="rounded-full border border-[#cfe0f3] px-3 py-1.5 text-xs font-semibold text-[#127a56] hover:bg-[#e7f8f0]">+1 mois</button>
											</form>
											<form action={deleteBenefitAction} onSubmit={(e) => { if (!confirm("Supprimer cet avantage ?")) e.preventDefault(); }}>
												<input type="hidden" name="id" value={b.id} />
												<button type="submit" className="rounded-full border border-[#f6c4b8] px-3 py-1.5 text-xs font-semibold text-[#c0432c] hover:bg-[#ffece7]">Suppr.</button>
											</form>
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
