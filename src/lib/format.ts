export function formatMoney(amountInCents: number, currency = "USD") {
	const value = (amountInCents ?? 0) / 100;
	try {
		return new Intl.NumberFormat("fr-FR", {
			style: "currency",
			currency,
			maximumFractionDigits: 2,
		}).format(value);
	} catch {
		return `${value.toFixed(2)} ${currency}`;
	}
}

export function formatDate(value?: Date | string | null) {
	if (!value) return "—";
	const date = typeof value === "string" ? new Date(value) : value;
	if (Number.isNaN(date.getTime())) return "—";
	return new Intl.DateTimeFormat("fr-FR", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	}).format(date);
}

export function formatMonth(value?: Date | string | null) {
	if (!value) return "—";
	const date = typeof value === "string" ? new Date(value) : value;
	if (Number.isNaN(date.getTime())) return "—";
	return new Intl.DateTimeFormat("fr-FR", {
		month: "long",
		year: "numeric",
	}).format(date);
}

export function relativeTime(value?: Date | string | null) {
	if (!value) return "—";
	const date = typeof value === "string" ? new Date(value) : value;
	if (Number.isNaN(date.getTime())) return "—";
	const diff = Date.now() - date.getTime();
	const minutes = Math.round(diff / 60000);
	if (minutes < 1) return "à l'instant";
	if (minutes < 60) return `il y a ${minutes} min`;
	const hours = Math.round(minutes / 60);
	if (hours < 24) return `il y a ${hours} h`;
	const days = Math.round(hours / 24);
	if (days < 30) return `il y a ${days} j`;
	return formatDate(date);
}
