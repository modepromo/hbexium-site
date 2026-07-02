"use client";

import { useState } from "react";

export function TestimonialForm() {
	const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
		"idle"
	);
	const [message, setMessage] = useState("");

	async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setStatus("loading");
		setMessage("");
		const form = e.currentTarget;
		const data = Object.fromEntries(new FormData(form).entries());

		try {
			const res = await fetch("/api/testimonials", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(data),
			});
			const json = await res.json().catch(() => ({}));
			if (!res.ok || json?.success === false) {
				throw new Error(json?.error ?? "Envoi impossible.");
			}
			setStatus("success");
			setMessage(
				"Merci ! Votre temoignage a bien ete recu. Il sera publie apres validation."
			);
			form.reset();
		} catch (err) {
			setStatus("error");
			setMessage(
				err instanceof Error ? err.message : "Une erreur est survenue, reessayez."
			);
		}
	}

	if (status === "success") {
		return (
			<div className="glass panel-edge rounded-[1.6rem] p-7 text-center">
				<div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#e7f8f0] text-2xl text-[#1f9d6b]">
					✓
				</div>
				<h3 className="mt-4 font-[var(--font-display)] text-xl font-semibold text-[#132b47]">
					Temoignage envoye
				</h3>
				<p className="mt-2 text-[#355a86]">{message}</p>
				<button
					type="button"
					onClick={() => setStatus("idle")}
					className="btn-ghost mt-5 text-sm"
				>
					Ajouter un autre
				</button>
			</div>
		);
	}

	return (
		<form
			onSubmit={handleSubmit}
			className="glass panel-edge grid gap-4 rounded-[1.6rem] p-7"
		>
			<h3 className="font-[var(--font-display)] text-2xl font-semibold text-[#132b47]">
				Partagez votre experience
			</h3>
			<p className="-mt-1 text-sm text-[#6f8db1]">
				Votre avis nous aide a progresser et guide de futurs clients.
			</p>

			<div className="grid gap-4 sm:grid-cols-2">
				<div>
					<label className="form-label" htmlFor="t-name">
						Nom <span className="text-[#c0432c]">*</span>
					</label>
					<input id="t-name" name="name" required className="input" placeholder="Votre nom" />
				</div>
				<div>
					<label className="form-label" htmlFor="t-company">
						Entreprise / Organisation
					</label>
					<input id="t-company" name="company" className="input" placeholder="Optionnel" />
				</div>
			</div>

			<div className="grid gap-4 sm:grid-cols-2">
				<div>
					<label className="form-label" htmlFor="t-role">
						Fonction
					</label>
					<input id="t-role" name="role" className="input" placeholder="Ex: Directrice" />
				</div>
				<div>
					<label className="form-label" htmlFor="t-rating">
						Note
					</label>
					<select id="t-rating" name="rating" defaultValue="5" className="input">
						<option value="5">★★★★★ Excellent</option>
						<option value="4">★★★★ Tres bien</option>
						<option value="3">★★★ Bien</option>
						<option value="2">★★ Moyen</option>
						<option value="1">★ Insuffisant</option>
					</select>
				</div>
			</div>

			<div>
				<label className="form-label" htmlFor="t-quote">
					Votre temoignage <span className="text-[#c0432c]">*</span>
				</label>
				<textarea
					id="t-quote"
					name="quote"
					required
					rows={4}
					minLength={10}
					className="input"
					placeholder="Decrivez votre experience avec HBexium…"
				/>
			</div>

			{status === "error" && (
				<p className="text-sm text-[#c0432c]">{message}</p>
			)}

			<button
				type="submit"
				disabled={status === "loading"}
				className="btn-primary text-sm disabled:opacity-60"
			>
				{status === "loading" ? "Envoi…" : "Envoyer mon temoignage"}
			</button>
		</form>
	);
}
