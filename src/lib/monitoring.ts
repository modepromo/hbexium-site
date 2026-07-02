type LogLevel = "info" | "warn" | "error";

function write(level: LogLevel, event: string, metadata: Record<string, unknown>) {
	const payload = JSON.stringify({
		level,
		event,
		metadata,
		ts: new Date().toISOString(),
	});

	if (level === "error") {
		console.error(payload);
		return;
	}

	if (level === "warn") {
		console.warn(payload);
		return;
	}

	console.info(payload);
}

export function logEvent(event: string, metadata: Record<string, unknown> = {}) {
	if (process.env.LOG_LEVEL === "silent") {
		return;
	}

	write("info", event, metadata);
}

export function captureError(
	error: unknown,
	context: Record<string, unknown> = {}
) {
	write("error", "unhandled_error", {
		error: error instanceof Error ? error.message : String(error),
		...context,
	});
}