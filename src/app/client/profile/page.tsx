import { getProfileData } from "@/server/services/client-portal.service";
import { PageHeader, PortalCard } from "@/components/client/portal-ui";
import { ProfileForm, type ProfileValues } from "@/components/client/profile-form";
import { formatDate } from "@/lib/format";

export default async function Page() {
	const data = await getProfileData();
	if (!data) return null;

	const { identity, user } = data;

	const values: ProfileValues = {
		name: user?.name ?? identity.name,
		email: user?.email ?? identity.email,
		phone: user?.profile?.phone ?? "",
		company: user?.profile?.company ?? "",
		country: user?.profile?.country ?? "",
		address: user?.profile?.address ?? "",
		organizationName: user?.client?.organizationName ?? "",
		billingEmail: user?.client?.billingEmail ?? "",
	};

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Profil"
				title="Vos informations"
				description="Consultez et mettez à jour vos informations personnelles et de facturation."
			/>

			<div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
				<PortalCard className="h-fit text-center">
					<span className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-[#2f8cff] to-[#63d7b5] font-[var(--font-display)] text-2xl font-bold text-white">
						{identity.initials}
					</span>
					<h2 className="mt-4 font-[var(--font-display)] text-xl font-semibold text-[#132b47]">{values.name}</h2>
					<p className="text-sm text-[#5b7ea7]">{values.email}</p>
					<span className="mt-3 inline-flex rounded-full border border-[#bfe0ff] bg-[#edf6ff] px-3 py-1 text-xs font-semibold uppercase tracking-[0.1em] text-[#2f79ca]">
						{identity.role}
					</span>

					<dl className="mt-6 grid gap-3 text-left text-sm">
						<div className="flex justify-between gap-3">
							<dt className="text-[#6f8db1]">Organisation</dt>
							<dd className="font-semibold text-[#132b47]">{values.organizationName || "—"}</dd>
						</div>
						<div className="flex justify-between gap-3">
							<dt className="text-[#6f8db1]">Pays</dt>
							<dd className="font-semibold text-[#132b47]">{values.country || "—"}</dd>
						</div>
						<div className="flex justify-between gap-3">
							<dt className="text-[#6f8db1]">Membre depuis</dt>
							<dd className="font-semibold text-[#132b47]">{formatDate(user?.createdAt ?? null)}</dd>
						</div>
					</dl>
				</PortalCard>

				<PortalCard>
					<h2 className="mb-5 font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Modifier mes informations</h2>
					<ProfileForm values={values} />
				</PortalCard>
			</div>
		</div>
	);
}