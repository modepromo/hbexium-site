export default function Page() {
	return (
		<main className="container-premium section-shell pb-28">
			<span className="eyebrow">Contact commercial</span>
			<h1 className="section-heading mt-6 font-[var(--font-display)]">
				Parlons de votre projet.
			</h1>
			<p className="section-copy">
				Formulaire connecte a /api/contact. Configurez SMTP pour recevoir les
				emails transactionnels.
			</p>

			<form
				method="post"
				action="/api/contact"
				className="glass panel-edge mt-10 grid gap-5 rounded-[1.7rem] p-6 md:grid-cols-2 md:p-8"
			>
				<div>
					<label htmlFor="name" className="form-label">
						Nom complet
					</label>
					<input id="name" name="name" required placeholder="Votre nom" className="input" />
				</div>

				<div>
					<label htmlFor="email" className="form-label">
						Email
					</label>
					<input
						id="email"
						name="email"
						required
						type="email"
						placeholder="vous@organisation.com"
						className="input"
					/>
				</div>

				<div>
					<label htmlFor="phone" className="form-label">
						Telephone / WhatsApp
					</label>
					<input
						id="phone"
						name="phone"
						placeholder="+509 ..."
						className="input"
					/>
				</div>

				<div>
					<label htmlFor="projectType" className="form-label">
						Type de projet
					</label>
					<select id="projectType" name="projectType" className="input">
						<option>Hebergement web</option>
						<option>Site web</option>
						<option>Microsoft 365</option>
						<option>Odoo</option>
						<option>Support IT</option>
					</select>
				</div>

				<div className="md:col-span-2">
					<label htmlFor="message" className="form-label">
						Decrivez votre besoin
					</label>
					<textarea
						id="message"
						name="message"
						required
						placeholder="Contexte, objectifs, delai, budget estimatif..."
						className="input min-h-40"
					/>
					<p className="form-hint">
						Reponse initiale sous 24h ouvrables avec proposition de cadrage.
					</p>
				</div>

				<label className="md:col-span-2 inline-flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm text-white/65">
					<input type="checkbox" required className="mt-0.5 accent-hb-cyan" />
					J&apos;accepte d&apos;etre contacte par HBexium concernant ce projet.
				</label>

				<div className="md:col-span-2 flex flex-wrap items-center gap-3">
					<button type="submit" className="btn-primary">
						Envoyer la demande
					</button>
					<span className="text-sm text-white/52">Canal secondaire: support@hbexium.com</span>
				</div>
			</form>
		</main>
	);
}
