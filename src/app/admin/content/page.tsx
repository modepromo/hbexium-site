import { getAdminSettings } from "@/server/services/admin.service";
import { PageHeader, AdminCard } from "@/components/admin/admin-ui";
import { SettingForm } from "@/components/admin/setting-form";

const managedKeys: { key: string; label: string; hint?: string }[] = [
	{ key: "site.tagline", label: "Slogan du site", hint: "Texte court affiché en accroche." },
	{ key: "site.contactEmail", label: "Email de contact", hint: "Adresse publique de contact." },
	{ key: "site.phone", label: "Téléphone", hint: "Numéro affiché sur le site." },
	{ key: "site.address", label: "Adresse", hint: "Adresse postale de l'entreprise." },
	{ key: "site.promoBanner", label: "Bannière promo (JSON)", hint: 'Ex: {"active":true,"text":"-20% ce mois"}' },
	{ key: "site.socials", label: "Réseaux sociaux (JSON)", hint: 'Ex: {"linkedin":"https://..."}' },
];

function toStringValue(v: unknown): string {
	if (v == null) return "";
	if (typeof v === "string") return v;
	try {
		return JSON.stringify(v, null, 2);
	} catch {
		return String(v);
	}
}

export default async function Page() {
	const settings = await getAdminSettings();

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Contenu"
				title="Contenu & réglages"
				description="Paramètres globaux du site, éditables sans toucher au code."
			/>
			<AdminCard>
				<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Réglages du site</h2>
				<div className="mt-4 grid gap-4 md:grid-cols-2">
					{managedKeys.map((k) => (
						<SettingForm
							key={k.key}
							settingKey={k.key}
							label={k.label}
							hint={k.hint}
							value={toStringValue(settings[k.key])}
						/>
					))}
				</div>
			</AdminCard>
		</div>
	);
}