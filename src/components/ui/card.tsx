export function PremiumCard({
	children,
	className = "",
	variant = "default",
}: {
	children: React.ReactNode;
	className?: string;
	variant?: "default" | "soft" | "elevated";
}) {
	const variantClass =
		variant === "soft"
			? "glass-soft"
			: variant === "elevated"
				? "glass shadow-[0_24px_60px_rgba(31,68,112,0.18)]"
				: "glass";

	return (
		<article
			className={`${variantClass} panel-edge rounded-[1.6rem] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#5f9fe5]/55 hover:shadow-[0_24px_56px_rgba(29,64,106,0.18)] ${className}`}
		>
			{children}
		</article>
	);
}