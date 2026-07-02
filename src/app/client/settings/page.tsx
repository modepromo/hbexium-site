import Link from "next/link";
import { getSettingsData } from "@/server/services/client-portal.service";
import { markAllNotificationsReadAction, signOutAction } from "@/app/client/actions";
import { PageHeader, PortalCard } from "@/components/client/portal-ui";
import { PreferencesForm } from "@/components/client/preferences-form";

export default async function Page() {
	const data = await getSettingsData();
	if (!data) return null;

	const { twoFactorEnabled, preferences } = data;

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Paramètres"
				title="Configuration de l'espace"
				description="Gérez la sécurité, vos préférences de notification et votre session."
			/>

			<div className="grid gap-6 lg:grid-cols-2">
				<PortalCard>
					<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Sécurité</h2>
					<div className="mt-4 grid gap-3">
						<div className="flex items-center justify-between gap-3 rounded-2xl border border-[#e0ebf8] bg-white/70 px-4 py-3">
							<div>
								<strong className="block text-sm text-[#132b47]">Double authentification (2FA)</strong>
								<span className="text-xs text-[#6f8db1]">
									{twoFactorEnabled ? "Activée — votre compte est renforcé." : "Désactivée — recommandé de l'activer."}
								</span>
							</div>
							<span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${twoFactorEnabled ? "bg-[#e7f8f0] text-[#127a56]" : "bg-[#fff5e2] text-[#9a6a10]"}`}>
								{twoFactorEnabled ? "Active" : "Inactive"}
							</span>
						</div>
						<div className="flex flex-wrap gap-2">
							<Link href="/2fa" className="btn-ghost">Gérer la 2FA</Link>
							<Link href="/forgot-password" className="btn-ghost">Changer le mot de passe</Link>
						</div>
					</div>
				</PortalCard>

				<PortalCard>
					<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Préférences de notification</h2>
					<div className="mt-4">
						<PreferencesForm preferences={preferences} />
					</div>
				</PortalCard>
			</div>

			<PortalCard>
				<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Session & données</h2>
				<div className="mt-4 flex flex-wrap items-center gap-3">
					<form action={markAllNotificationsReadAction}>
						<button type="submit" className="btn-ghost">Marquer les notifications comme lues</button>
					</form>
					<Link href="/" className="btn-ghost">Retour au site</Link>
					<form action={signOutAction}>
						<button type="submit" className="rounded-full bg-[#fff1ef] px-5 py-3 text-sm font-semibold text-[#c0432c] transition hover:bg-[#ffe4df]">
							Déconnexion
						</button>
					</form>
				</div>
			</PortalCard>
		</div>
	);
}