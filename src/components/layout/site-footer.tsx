import Link from "next/link";
import { getSiteSettings } from "@/server/services/public-content.service";

export async function SiteFooter() {
	const settings = await getSiteSettings();
	const socialEntries = Object.entries(settings.socials ?? {}).filter(
		([, url]) => typeof url === "string" && url.trim()
	);

	const cols = {
		Plateforme: [
			{ href: "/services", label: "Services" },
			{ href: "/solutions", label: "Solutions" },
			{ href: "/products", label: "Produits" },
			{ href: "/pricing", label: "Tarifs" },
		],
		Ressources: [
			{ href: "/docs", label: "Documentation" },
			{ href: "/tutorials", label: "Tutoriels" },
			{ href: "/knowledge-base", label: "Base de connaissance" },
			{ href: "/faq", label: "FAQ" },
			{ href: "/blog", label: "Blog" },
		],
		Entreprise: [
			{ href: "/about", label: "A propos" },
			{ href: "/partners", label: "Partenaires" },
			{ href: "/testimonials", label: "Temoignages" },
			{ href: "/careers", label: "Carrieres" },
		],
		Legal: [
			{ href: "/terms", label: "Conditions" },
			{ href: "/privacy", label: "Confidentialite" },
			{ href: "/cookies", label: "Cookies" },
			{ href: "/service-status", label: "Statut des services" },
		],
	};

	return (
		<footer className="mt-24 border-t border-[#dce8f5] bg-[linear-gradient(180deg,rgba(255,255,255,0.86),rgba(238,246,255,0.84))] py-20 backdrop-blur-xl">
			<div className="container-premium grid gap-10 md:grid-cols-5">
				<div className="md:col-span-2">
					<strong className="font-[var(--font-display)] text-3xl tracking-[-0.02em] text-[#112a46]">
						HBexium
					</strong>
					<p className="mt-4 max-w-sm text-sm leading-7 text-[#355a86]">
						{settings.tagline}
					</p>
					<div className="mt-6 grid gap-2 text-sm text-[#355a86]">
						<a
							href={`mailto:${settings.contactEmail}`}
							className="inline-flex w-fit items-center gap-2 transition hover:text-[#266bb4]"
						>
							<span aria-hidden="true">✉</span> {settings.contactEmail}
						</a>
						<a
							href={`tel:${settings.phone.replace(/\s+/g, "")}`}
							className="inline-flex w-fit items-center gap-2 transition hover:text-[#266bb4]"
						>
							<span aria-hidden="true">☎</span> {settings.phone}
						</a>
						<span className="inline-flex items-center gap-2">
							<span aria-hidden="true">📍</span> {settings.address}
						</span>
					</div>
					{socialEntries.length > 0 && (
						<div className="mt-5 flex flex-wrap gap-2">
							{socialEntries.map(([label, url]) => (
								<a
									key={label}
									href={url}
									target="_blank"
									rel="noopener noreferrer"
									className="rounded-full border border-[#bfd6ef] bg-white/78 px-4 py-1.5 text-xs font-semibold capitalize text-[#275f9f] transition hover:border-[#4e92da]"
								>
									{label}
								</a>
							))}
						</div>
					)}
					<div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#bfd6ef] bg-white/78 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#275f9f]">
						<span className="h-2 w-2 rounded-full bg-[#24b783]" aria-hidden="true" />
						Monitoring actif
					</div>
				</div>

				{Object.entries(cols).map(([title, links]) => (
					<div key={title}>
						<h4 className="font-[var(--font-display)] text-base font-semibold text-[#133154]">{title}</h4>
						<div className="mt-3 grid gap-2">
							{links.map((link) => (
								<Link
									className="text-sm text-[#3a5f8b] transition hover:text-[#266bb4]"
									href={link.href}
									key={link.href}
								>
									{link.label}
								</Link>
							))}
						</div>
					</div>
				))}
			</div>

			<div className="container-premium mt-12 border-t border-[#dce8f5] pt-6 text-sm text-[#4b6e98]">
				© 2026 HBexium Consulting. Tous droits reserves.
			</div>
		</footer>
	);
}
