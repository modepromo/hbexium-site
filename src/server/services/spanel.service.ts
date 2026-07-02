import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { HostingStatus } from "@prisma/client";

/**
 * SPanel (ScalaHosting) integration.
 *
 * Tant que les variables d'environnement du plan revendeur ne sont pas
 * renseignees, le service fonctionne en mode "attente" : les comptes sont
 * enregistres en base avec le statut PENDING et aucun appel reseau n'est fait.
 * Des que SPANEL_API_URL + SPANEL_API_TOKEN sont configures, le provisioning
 * et le SSO 1 clic s'activent automatiquement, sans changer le reste du code.
 *
 * Variables d'environnement attendues :
 *   SPANEL_API_URL      ex: https://mon-serveur.scalahosting.com
 *   SPANEL_API_TOKEN    token API revendeur (SWS)
 *   SPANEL_SERVER_HOST  hote du serveur d'hebergement (optionnel)
 *   SPANEL_ENC_KEY      cle 32 octets (base64/hex) pour chiffrer les mots de passe
 */

export type SpanelConfig = {
	apiUrl: string;
	apiToken: string;
	serverHost: string | null;
};

export function getSpanelConfig(): SpanelConfig | null {
	const apiUrl = process.env.SPANEL_API_URL?.trim();
	const apiToken = process.env.SPANEL_API_TOKEN?.trim();
	if (!apiUrl || !apiToken) return null;
	return {
		apiUrl: apiUrl.replace(/\/+$/, ""),
		apiToken,
		serverHost: process.env.SPANEL_SERVER_HOST?.trim() || null,
	};
}

export function isSpanelConfigured(): boolean {
	return getSpanelConfig() !== null;
}

// ---------------------------------------------------------------------------
// Chiffrement des mots de passe temporaires (AES-256-GCM)
// ---------------------------------------------------------------------------

function getEncKey(): Buffer | null {
	const raw = process.env.SPANEL_ENC_KEY?.trim();
	if (!raw) return null;
	// Accepte hex (64 chars) ou base64
	const buf = /^[0-9a-fA-F]{64}$/.test(raw)
		? Buffer.from(raw, "hex")
		: Buffer.from(raw, "base64");
	return buf.length === 32 ? buf : null;
}

export function encryptSecret(plain: string): string | null {
	const key = getEncKey();
	if (!key) return null;
	const iv = crypto.randomBytes(12);
	const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
	const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
	const tag = cipher.getAuthTag();
	return `${iv.toString("base64")}.${tag.toString("base64")}.${enc.toString("base64")}`;
}

export function decryptSecret(payload: string): string | null {
	const key = getEncKey();
	if (!key) return null;
	const [ivB64, tagB64, dataB64] = payload.split(".");
	if (!ivB64 || !tagB64 || !dataB64) return null;
	try {
		const decipher = crypto.createDecipheriv(
			"aes-256-gcm",
			key,
			Buffer.from(ivB64, "base64")
		);
		decipher.setAuthTag(Buffer.from(tagB64, "base64"));
		const dec = Buffer.concat([
			decipher.update(Buffer.from(dataB64, "base64")),
			decipher.final(),
		]);
		return dec.toString("utf8");
	} catch {
		return null;
	}
}

// ---------------------------------------------------------------------------
// Helpers de generation
// ---------------------------------------------------------------------------

function slugifyUsername(base: string): string {
	const clean = base
		.toLowerCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/[^a-z0-9]/g, "")
		.slice(0, 8);
	const suffix = crypto.randomBytes(2).toString("hex");
	return `hbx${clean || "user"}${suffix}`.slice(0, 16);
}

function generatePassword(): string {
	// 18 caracteres, sans ambiguite
	const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#%*?";
	let out = "";
	const bytes = crypto.randomBytes(18);
	for (let i = 0; i < 18; i++) out += chars[bytes[i] % chars.length];
	return out;
}

// ---------------------------------------------------------------------------
// Appels API SPanel (actives uniquement si configure)
// ---------------------------------------------------------------------------

type SpanelCreateResult = {
	ok: boolean;
	remoteId?: string;
	serverHost?: string;
	error?: string;
};

async function spanelApiCreateAccount(input: {
	username: string;
	password: string;
	domain: string;
	plan: string;
	email: string;
}): Promise<SpanelCreateResult> {
	const cfg = getSpanelConfig();
	if (!cfg) return { ok: false, error: "SPanel non configuré" };

	try {
		const res = await fetch(`${cfg.apiUrl}/api/v1/accounts`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${cfg.apiToken}`,
			},
			body: JSON.stringify({
				username: input.username,
				password: input.password,
				domain: input.domain,
				plan: input.plan,
				email: input.email,
			}),
			// Ne jamais bloquer indefiniment
			signal: AbortSignal.timeout(15_000),
		});

		if (!res.ok) {
			const text = await res.text().catch(() => "");
			return { ok: false, error: `SPanel ${res.status}: ${text.slice(0, 200)}` };
		}
		const data = (await res.json().catch(() => ({}))) as {
			id?: string;
			account_id?: string;
			server?: string;
		};
		return {
			ok: true,
			remoteId: data.id ?? data.account_id,
			serverHost: data.server ?? cfg.serverHost ?? undefined,
		};
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : "Erreur réseau SPanel",
		};
	}
}

async function spanelApiCreateSsoUrl(input: {
	username: string;
	remoteId: string | null;
}): Promise<{ url: string | null; error?: string }> {
	const cfg = getSpanelConfig();
	if (!cfg) return { url: null, error: "SPanel non configuré" };

	try {
		const res = await fetch(`${cfg.apiUrl}/api/v1/accounts/sso`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${cfg.apiToken}`,
			},
			body: JSON.stringify({
				username: input.username,
				account_id: input.remoteId,
			}),
			signal: AbortSignal.timeout(15_000),
		});
		if (!res.ok) {
			const text = await res.text().catch(() => "");
			return { url: null, error: `SPanel ${res.status}: ${text.slice(0, 200)}` };
		}
		const data = (await res.json().catch(() => ({}))) as {
			url?: string;
			login_url?: string;
		};
		return { url: data.url ?? data.login_url ?? null };
	} catch (err) {
		return {
			url: null,
			error: err instanceof Error ? err.message : "Erreur réseau SPanel",
		};
	}
}

// ---------------------------------------------------------------------------
// API de haut niveau (utilisee par l'app)
// ---------------------------------------------------------------------------

export type ProvisionInput = {
	clientId: string;
	serviceId?: string | null;
	domain: string;
	plan?: string;
	email: string;
};

/**
 * Cree (ou re-tente) le provisioning d'un compte SPanel pour un client.
 * Si SPanel n'est pas configure, le compte est enregistre en PENDING.
 */
export async function provisionHostingAccount(input: ProvisionInput) {
	const username = slugifyUsername(input.domain.split(".")[0] || input.email);
	const password = generatePassword();
	const plan = input.plan?.trim() || "default";

	// Enregistrement initial
	let account = await prisma.hostingAccount.create({
		data: {
			clientId: input.clientId,
			serviceId: input.serviceId ?? undefined,
			username,
			domain: input.domain,
			plan,
			status: HostingStatus.PROVISIONING,
			passwordEnc: encryptSecret(password) ?? undefined,
		},
	});

	if (!isSpanelConfigured()) {
		// Mode attente : le plan revendeur n'est pas encore souscrit
		account = await prisma.hostingAccount.update({
			where: { id: account.id },
			data: {
				status: HostingStatus.PENDING,
				lastError: "SPanel non configuré (plan revendeur non souscrit)",
			},
		});
		return { account, provisioned: false, password };
	}

	const result = await spanelApiCreateAccount({
		username,
		password,
		domain: input.domain,
		plan,
		email: input.email,
	});

	account = await prisma.hostingAccount.update({
		where: { id: account.id },
		data: result.ok
			? {
					status: HostingStatus.ACTIVE,
					remoteId: result.remoteId,
					serverHost: result.serverHost,
					provisionedAt: new Date(),
					lastSyncedAt: new Date(),
					lastError: null,
				}
			: {
					status: HostingStatus.FAILED,
					lastError: result.error ?? "Échec du provisioning",
				},
	});

	return { account, provisioned: result.ok, password: result.ok ? password : null };
}

export type SsoResult =
	| { ok: true; url: string }
	| { ok: false; reason: "not_configured" | "not_ready" | "error"; message: string };

/**
 * Genere une URL de connexion SSO 1 clic vers le SPanel du client.
 * Verifie que le compte appartient bien au client (RBAC applique en amont).
 */
export async function createSpanelSsoUrl(hostingAccountId: string): Promise<SsoResult> {
	const account = await prisma.hostingAccount.findUnique({
		where: { id: hostingAccountId },
	});
	if (!account) {
		return { ok: false, reason: "error", message: "Compte d'hébergement introuvable." };
	}

	if (!isSpanelConfigured()) {
		return {
			ok: false,
			reason: "not_configured",
			message:
				"L'accès direct au SPanel sera disponible dès l'activation du plan revendeur.",
		};
	}

	if (account.status !== HostingStatus.ACTIVE) {
		return {
			ok: false,
			reason: "not_ready",
			message: "Votre hébergement est en cours de préparation.",
		};
	}

	const { url, error } = await spanelApiCreateSsoUrl({
		username: account.username,
		remoteId: account.remoteId,
	});

	if (!url) {
		return { ok: false, reason: "error", message: error ?? "Connexion SPanel indisponible." };
	}
	return { ok: true, url };
}
