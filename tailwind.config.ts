import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: ["./src/**/*.{ts,tsx}"],
	theme: {
		extend: {
			colors: {
				hb: {
					navy: "#eaf2ff",
					cyan: "#2f8cff",
					blue: "#2b5cff",
					red: "#ff6b52",
					green: "#24b783",
				},
			},
			boxShadow: {
				premium: "0 30px 90px rgba(30,69,112,0.2)",
			},
		},
	},
	plugins: [],
} satisfies Config;
