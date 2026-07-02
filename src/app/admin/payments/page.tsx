import { requireAdmin } from "@/lib/admin-guard";
import { getAdminSettings } from "@/server/services/admin.service";
import { PageHeader, AdminCard, StatusPill } from "@/components/admin/admin-ui";
import { SettingForm } from "@/components/admin/setting-form";
import { togglePaymentGatewayAction } from "@/app/admin/billing-actions";

export const dynamic = "force-dynamic";

function toStringValue(v: unknown): string {
	if (v == null) return "";
	if (typeof v === "string") return v;
	try {
		return JSON.stringify(v);
	} catch {
		return String(v);
	}
}

function isEnabled(settings: Record<string, unknown>, key: string, fallback: boolean) {
	const v = settings[key];
	if (typeof v === "boolean") return v;
	if (typeof v === "string") return v === "true" || v === "1";
	return fallback;
}

export default async function Page() {
	const admin = await requireAdmin();
	const settings = await getAdminSettings();
	const isSuper = admin.role === "SUPER_ADMIN";

	const stripeSecret = Boolean(process.env.STRIPE_SECRET_KEY);
	const stripeWebhook = Boolean(process.env.STRIPE_WEBHOOK_SECRET);
	const stripePublic = Boolean(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);
	const paypal = Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);

	const stripeReady = stripeSecret && stripeWebhook;
	const currentMode = typeof settings["payments.mode"] === "string" ? (settings["payments.mode"] as string) : "stripe";

	const gateways = [
		{ id: "stripe", label: "Stripe (carte)", ready: stripeReady, enabled: isEnabled(settings, "payments.stripe.enabled", stripeReady) },
		{ id: "paypal", label: "PayPal", ready: paypal, enabled: isEnabled(settings, "payments.paypal.enabled", paypal) },
		{ id: "manual", label: "Paiement manuel (facture)", ready: true, enabled: isEnabled(settings, "payments.manual.enabled", true) },
	];

	const envRows = [
		{ label: "Clé secrète Stripe", ok: stripeSecret, hint: "STRIPE_SECRET_KEY" },
		{ label: "Secret webhook Stripe", ok: stripeWebhook, hint: "STRIPE_WEBHOOK_SECRET" },
		{ label: "Clé publique Stripe", ok: stripePublic, hint: "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY" },
		{ label: "PayPal (optionnel)", ok: paypal, hint: "PAYPAL_CLIENT_ID / SECRET" },
	];

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Facturation · Paiements"
				title="Paiements"
				description="Activez ou désactivez les moyens de paiement. Les réglages sensibles sont réservés aux super-administrateurs."
			/>

			{/* Activation des passerelles */}
			<AdminCard>
				<div className="flex flex-wrap items-center justify-between gap-3">
					<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Moyens de paiement</h2>
					<StatusPill status={stripeReady ? "Stripe prêt" : "Configuration incomplète"} />
				</div>
				<p className="mt-1 text-sm text-[#6f8db1]">
					Activez un moyen de paiement d&apos;un clic. La clé secrète se renseigne dans le fichier{" "}
					<code className="rounded bg-[#eef4fc] px-1">.env.local</code> ; l&apos;activation se fait ici.
				</p>
				<div className="mt-4 grid gap-3">
					{gateways.map((g) => (
						<div key={g.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6eff8] bg-white/70 px-4 py-3">
							<div>
								<strong className="text-sm text-[#132b47]">{g.label}</strong>
								<p className="text-xs text-[#6f8db1]">
									{g.ready ? "Clés détectées" : "Clés manquantes"} ·{" "}
									<span className={g.enabled ? "text-[#127a56]" : "text-[#9a6a10]"}>{g.enabled ? "Activé" : "Désactivé"}</span>
								</p>
							</div>
							{isSuper ? (
								<form action={togglePaymentGatewayAction}>
									<input type="hidden" name="gateway" value={g.id} />
									<input type="hidden" name="enabled" value={g.enabled ? "false" : "true"} />
									<button
										type="submit"
										disabled={!g.ready && g.id !== "manual"}
										className={`rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-50 ${
											g.enabled ? "bg-[#fff1ef] text-[#c0432c]" : "bg-[#e7f8f0] text-[#127a56]"
										}`}
									>
										{g.enabled ? "Désactiver" : "Activer"}
									</button>
								</form>
							) : (
								<span className="text-xs text-[#9fb2cc]">Super-admin requis</span>
							)}
						</div>
					))}
				</div>
			</AdminCard>

			{/* Etat des variables d'environnement */}
			<AdminCard>
				<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">État des clés (environnement)</h2>
				<p className="mt-1 text-sm text-[#6f8db1]">
					Les clés sont lues depuis les variables d&apos;environnement et ne sont jamais affichées ni stockées en base.
				</p>
				<div className="mt-4 overflow-x-auto">
					<table className="w-full min-w-[520px] border-collapse text-sm">
						<tbody>
							{envRows.map((r) => (
								<tr key={r.hint} className="border-t border-[#eaf1fa]">
									<td className="py-3 pr-4 font-medium text-[#132b47]">{r.label}</td>
									<td className="py-3 pr-4"><code className="rounded bg-[#eef4fc] px-1.5 py-0.5 text-xs text-[#4f739d]">{r.hint}</code></td>
									<td className="py-3 text-right">
										<span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${r.ok ? "bg-[#e7f8f0] text-[#127a56]" : "bg-[#fff1ec] text-[#c0432c]"}`}>
											{r.ok ? "Configuré" : "Manquant"}
										</span>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</AdminCard>

			{/* Reglages avances (super admin uniquement) */}
			{isSuper ? (
				<AdminCard>
					<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">
						Réglages avancés <span className="ml-2 rounded-full bg-[#2a2f36] px-2 py-0.5 text-[10px] font-semibold uppercase text-white">Super-admin</span>
					</h2>
					<p className="mt-1 text-sm text-[#6f8db1]">
						Mode d&apos;encaissement actuel : <strong className="text-[#132b47]">{currentMode}</strong>.
					</p>
					<div className="mt-4 grid gap-4 md:grid-cols-2">
						<SettingForm settingKey="payments.mode" label="Mode de paiement (stripe | manual)" hint="Si Stripe n'est pas configuré, le mode manuel s'applique automatiquement." value={toStringValue(settings["payments.mode"]) || "stripe"} />
						<SettingForm settingKey="payments.currency" label="Devise par défaut (USD, EUR…)" hint="Appliquée aux nouvelles commandes." value={toStringValue(settings["payments.currency"]) || "USD"} />
						<SettingForm settingKey="payments.vat" label="Taux de TVA (%)" hint="Utilisé pour les factures générées." value={toStringValue(settings["payments.vat"]) || "0"} />
						<SettingForm settingKey="payments.terms" label="Conditions de règlement (jours)" hint="Échéance par défaut des factures." value={toStringValue(settings["payments.terms"]) || "14"} />
					</div>
				</AdminCard>
			) : (
				<AdminCard>
					<p className="text-sm text-[#6f8db1]">
						🔒 Les réglages de paiement avancés (mode d&apos;encaissement, devise, TVA, transactions sensibles) sont réservés aux super-administrateurs.
					</p>
				</AdminCard>
			)}

			<AdminCard>
				<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Mise en place Stripe</h2>
				<ol className="mt-4 grid gap-2 text-sm text-[#355a86]">
					<li>1. Renseignez <code className="rounded bg-[#eef4fc] px-1">STRIPE_SECRET_KEY</code> et <code className="rounded bg-[#eef4fc] px-1">NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code> dans <code className="rounded bg-[#eef4fc] px-1">.env.local</code>.</li>
					<li>2. Créez un webhook Stripe vers <code className="rounded bg-[#eef4fc] px-1">/api/webhooks/stripe</code> et copiez son secret dans <code className="rounded bg-[#eef4fc] px-1">STRIPE_WEBHOOK_SECRET</code>.</li>
					<li>3. Événement requis : <code className="rounded bg-[#eef4fc] px-1">checkout.session.completed</code>.</li>
					<li>4. Activez Stripe ci-dessus, puis redémarrez le serveur.</li>
				</ol>
			</AdminCard>
		</div>
	);
}
