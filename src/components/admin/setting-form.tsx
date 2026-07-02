"use client";

import { useActionState } from "react";
import { updateSettingAction, type ActionState } from "@/app/admin/actions";

const initial: ActionState = { ok: false, message: "" };

export function SettingForm({
	settingKey,
	value,
	label,
	hint,
}: {
	settingKey: string;
	value: string;
	label: string;
	hint?: string;
}) {
	const [state, formAction, pending] = useActionState(updateSettingAction, initial);

	return (
		<form action={formAction} className="grid gap-2 rounded-2xl border border-[#e0ebf8] bg-white/70 p-4">
			<input type="hidden" name="key" value={settingKey} />
			<label className="form-label" htmlFor={`s-${settingKey}`}>
				{label}
			</label>
			<textarea
				id={`s-${settingKey}`}
				name="value"
				rows={3}
				defaultValue={value}
				className="input font-mono text-xs"
			/>
			{hint && <p className="form-hint">{hint}</p>}
			<div className="flex items-center gap-3">
				<button type="submit" disabled={pending} className="btn-ghost text-sm disabled:opacity-60">
					{pending ? "Enregistrement…" : "Enregistrer"}
				</button>
				{state.message && (
					<span className={`text-xs ${state.ok ? "text-[#127a56]" : "text-[#c0432c]"}`}>{state.message}</span>
				)}
			</div>
		</form>
	);
}
