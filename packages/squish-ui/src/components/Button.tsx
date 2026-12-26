import { mergeStyles, type SqComponent, type StyleObject } from "../core/engine.ts";
import { Box } from "./Box.tsx";

export type ButtonProps = SqComponent<
	"button",
	{
		variant?: "solid" | "ghost";
	}
>;

const variants: Record<NonNullable<ButtonProps["variant"]>, StyleObject> = {
	solid: {
		background: "tomato",
		color: "white",
		":hover": {
			filter: "brightness(90%)",
		},
	},

	ghost: {
		color: "black",
		":hover": {
			color: "black",
			background: "#a8a8a850",
		},
	},
};

export const Button = ({ variant = "solid", style, ...props }: ButtonProps) => {
	const mergedStyle = mergeStyles(style, {
		padding: "10px",
		borderRadius: "12px",
		cursor: "pointer",
		userSelect: "none",
		transition: "all 180ms",
		...variants[variant],
	});
	return <Box as="button" style={mergedStyle} {...props}></Box>;
};
