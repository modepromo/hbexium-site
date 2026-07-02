"use client";

import { useActionState } from "react";
import { updateProfileAction, type ActionState } from "@/app/client/actions";

export type ProfileValues = {
	name: string;
	email: string;
	phone: string;
	company: string;
	country: string;
	address: string;
	organizationName: string;
	billingEmail: string;
};

const initialState: ActionState = { ok: false, message: "" };

export function ProfileForm({ values }: { values: ProfileValues }) {
	const [state, formAction, pending] = useActionState(updateProfileAction, initialState);

	return (
		<form action={formAction} className="grid gap-5">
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

			<div className="grid gap-5 md:grid-cols-2">
				<div>
					<label htmlFor="name" className="form-label">Nom complet</label>
					<input id="name" name="name" required defaultValue={values.name} className="input w-full" />
				</div>
				<div>
					<label htmlFor="email" className="form-label">Email (identifiant)</label>
					<input id="email" name="email" type="email" defaultValue={values.email} disabled className="input w-full opacity-70" />
				</div>
				<div>
					<label htmlFor="phone" className="form-label">Téléphone</label>
					<input id="phone" name="phone" defaultValue={values.phone} className="input w-full" placeholder="+509 …" />
				</div>
				<div>
					<label htmlFor="company" className="form-label">Société</label>
					<input id="company" name="company" defaultValue={values.company} className="input w-full" />
				</div>
				<div>
					<label htmlFor="country" className="form-label">Pays</label>
					<input id="country" name="country" defaultValue={values.country} className="input w-full" />
				</div>
				<div>
					<label htmlFor="address" className="form-label">Adresse</label>
					<input id="address" name="address" defaultValue={values.address} className="input w-full" />
				</div>
				<div>
					<label htmlFor="organizationName" className="form-label">Organisation (facturation)</label>
					<input id="organizationName" name="organizationName" defaultValue={values.organizationName} className="input w-full" />
				</div>
				<div>
					<label htmlFor="billingEmail" className="form-label">Email de facturation</label>
					<input id="billingEmail" name="billingEmail" type="email" defaultValue={values.billingEmail} className="input w-full" />
				</div>
			</div>

			<div>
				<button type="submit" disabled={pending} className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
					{pending ? "Enregistrement…" : "Enregistrer les modifications"}
				</button>
			</div>
		</form>
	);
}
