"use client";

import { useActionState } from "react";
import { updatePreferencesAction, type ActionState } from "@/app/client/actions";
import type { ClientPreferences } from "@/server/services/client-portal.service";

const initialState: ActionState = { ok: false, message: "" };

const options: { name: keyof ClientPreferences; label: string; hint: string }[] = [
	{ name: "emailNotifications", label: "Notifications par email", hint: "Recevez les mises à jour importantes de vos services." },
	{ name: "productUpdates", label: "Nouveautés produit", hint: "Soyez informé des nouvelles fonctionnalités et offres." },
	{ name: "securityAlerts", label: "Alertes de sécurité", hint: "Connexions et changements sensibles sur votre compte." },
];

export function PreferencesForm({ preferences }: { preferences: ClientPreferences }) {
	const [state, formAction, pending] = useActionState(updatePreferencesAction, initialState);

	return (
		<form action={formAction} className="grid gap-4">
			{state.message && (
				<div
					role="status"
					className={`rounded-2xl border px-4 py-3 text-sm ${
						state.ok
							? "border-[#b8ecd6] bg-[#e7f8f0] text-[#127a56]"
							: "border-[#f6c4b8] bg-[#ffece7] text-[#c0432c]"
					}`}
				>
					{state.message}
				</div>
			)}

			<div className="grid gap-2">
				{options.map((opt) => (
					<label
						key={opt.name}
						htmlFor={opt.name}
						className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[#e0ebf8] bg-white/70 px-4 py-3 transition hover:border-[#5a9be2]"
					>
						<span className="min-w-0">
							<span className="block text-sm font-semibold text-[#132b47]">{opt.label}</span>
							<span className="block text-xs text-[#6f8db1]">{opt.hint}</span>
						</span>
						<input
							id={opt.name}
							name={opt.name}
							type="checkbox"
							defaultChecked={preferences[opt.name]}
							className="mt-1 h-5 w-5 shrink-0 accent-[#2f8cff]"
						/>
					</label>
				))}
			</div>

			<div>
				<button type="submit" disabled={pending} className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
					{pending ? "Enregistrement…" : "Enregistrer les préférences"}
				</button>
			</div>
		</form>
	);
}
