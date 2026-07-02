"use client";

import { useActionState, useState } from "react";
import {
	previewCouponAction,
	placeOrderAction,
	type CouponPreview,
} from "@/app/order/actions";

const initialPreview: CouponPreview = {
	checked: false,
	valid: false,
	message: "",
	discountCents: 0,
	code: "",
};

function money(cents: number, currency: string) {
	try {
		return new Intl.NumberFormat("fr-FR", {
			style: "currency",
			currency,
		}).format(cents / 100);
	} catch {
		return `${(cents / 100).toFixed(2)} ${currency}`;
	}
}

export type CheckoutItemView = {
	slug: string;
	name: string;
	description: string;
	unitAmountCents: number;
	currency: string;
	cycleLabel: string;
	needsDomain: boolean;
};

export function CheckoutForm({
	item,
	stripeEnabled,
	paymentMode,
	defaultEmail,
	isAuthenticated,
}: {
	item: CheckoutItemView;
	stripeEnabled: boolean;
	paymentMode: string;
	defaultEmail: string;
	isAuthenticated: boolean;
}) {
	const [preview, previewAction, previewPending] = useActionState(
		previewCouponAction,
		initialPreview
	);
	const [code, setCode] = useState("");

	// La remise n'est prise en compte que si le code affiche correspond bien
	// au dernier code valide (evite une remise obsolete si l'utilisateur edite).
	const normalized = code.trim().toUpperCase();
	const applied = preview.valid && preview.code === normalized && normalized !== "";
	const discount = applied ? preview.discountCents : 0;
	const total = Math.max(0, item.unitAmountCents - discount);
	const willUseStripe = stripeEnabled && paymentMode !== "manual";

	return (
		<div className="mt-12 grid gap-6 lg:grid-cols-[1.35fr_.9fr] lg:items-start">
			<form className="glass panel-edge grid gap-6 rounded-[1.6rem] p-7">
				<input type="hidden" name="slug" value={item.slug} />

				<div>
					<h2 className="font-[var(--font-display)] text-xl font-semibold text-[#132b47]">
						Vos informations
					</h2>
					<p className="mt-1 text-sm text-[#6f8db1]">
						Nous utilisons ces informations pour votre facture et l&apos;activation.
					</p>
					<div className="mt-5 grid gap-4">
						<div>
							<label className="form-label" htmlFor="email">
								Email de facturation
							</label>
							<input
								id="email"
								name="email"
								type="email"
								defaultValue={defaultEmail}
								placeholder="vous@exemple.com"
								className="input"
							/>
						</div>
						{item.needsDomain && (
							<div>
								<label className="form-label" htmlFor="domain">
									Nom de domaine a heberger
								</label>
								<input
									id="domain"
									name="domain"
									placeholder="mondomaine.com"
									className="input"
								/>
								<p className="form-hint">
									Laissez vide si vous n&apos;avez pas encore de domaine, nous vous
									accompagnerons.
								</p>
							</div>
						)}
					</div>
				</div>

				{/* Code promo */}
				<div className="rounded-2xl border border-[#e0ebf8] bg-white/70 p-5">
					<label className="form-label" htmlFor="couponCode">
						Code promo
					</label>
					<div className="flex flex-wrap gap-2">
						<input
							id="couponCode"
							name="couponCode"
							value={code}
							onChange={(e) => setCode(e.target.value.toUpperCase())}
							placeholder="Ex : BIENVENUE10"
							className="input flex-1"
						/>
						<button
							type="submit"
							formAction={previewAction}
							className="btn-ghost text-sm disabled:opacity-60"
							disabled={previewPending || normalized === ""}
						>
							{previewPending ? "Verification…" : applied ? "Applique ✓" : "Appliquer"}
						</button>
					</div>
					{preview.checked && (
						<p
							className={`mt-2 text-sm ${
								applied ? "text-[#127a56]" : "text-[#c0432c]"
							}`}
						>
							{applied
								? preview.message
								: preview.valid
									? "Cliquez sur Appliquer pour confirmer le nouveau code."
									: preview.message}
						</p>
					)}
				</div>

				<button
					type="submit"
					formAction={placeOrderAction}
					className="btn-primary w-full text-base"
				>
					{!isAuthenticated
						? "Se connecter et payer"
						: willUseStripe
							? `Payer ${money(total, item.currency)} avec Stripe`
							: `Confirmer la commande — ${money(total, item.currency)}`}
				</button>

				<p className="text-center text-xs text-[#6f8db1]">
					{willUseStripe
						? "Paiement securise par Stripe. Vous serez redirige vers une page de paiement chiffree."
						: "Une facture vous sera envoyee avec les instructions de reglement."}
				</p>
			</form>

			{/* Colonne recapitulatif */}
			<aside className="glass panel-edge h-fit rounded-[1.6rem] p-7">
				<h3 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">
					Recapitulatif
				</h3>
				<div className="mt-5 grid gap-3 text-sm">
					<div className="flex items-start justify-between gap-4">
						<div>
							<span className="font-semibold text-[#132b47]">{item.name}</span>
							<p className="text-xs text-[#6f8db1]">{item.description}</p>
						</div>
						<span className="whitespace-nowrap font-semibold text-[#132b47]">
							{money(item.unitAmountCents, item.currency)}
						</span>
					</div>
					<div className="flex items-center justify-between text-[#5b7ea7]">
						<span>Cycle</span>
						<span>/{item.cycleLabel}</span>
					</div>
					{discount > 0 && (
						<div className="flex items-center justify-between text-[#127a56]">
							<span>Remise ({preview.code})</span>
							<span>-{money(discount, item.currency)}</span>
						</div>
					)}
					<div className="mt-2 flex items-center justify-between border-t border-[#dbe8f7] pt-3">
						<span className="text-[#5b7ea7]">Total</span>
						<span className="font-[var(--font-display)] text-2xl text-[#0f2743]">
							{money(total, item.currency)}
						</span>
					</div>
				</div>

				<div className="mt-5 grid gap-2 text-xs text-[#6f8db1]">
					<span className="inline-flex items-center gap-2">
						<span className="text-[#24b783]" aria-hidden="true">
							✓
						</span>
						Activation accompagnee par notre equipe
					</span>
					<span className="inline-flex items-center gap-2">
						<span className="text-[#24b783]" aria-hidden="true">
							✓
						</span>
						Support prioritaire inclus
					</span>
				</div>
			</aside>
		</div>
	);
}
