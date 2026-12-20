import * as cui from "@chakra-ui/react";
import clsx from "clsx";

export type ButtonVariant = "solid" | "outline" | "ghost";
export type ButtonPalette = "accent" | "primary" | "neutral" | "neutral-high";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends Omit<cui.ButtonProps, "variant"> {
	variant?: ButtonVariant;
	palette?: ButtonPalette;
}

export const Button = ({ variant = "solid", palette = "neutral", className, ...rest }: ButtonProps) => {
	return (
		<cui.Button
			display={"flex"}
			justifyContent={"center"}
			alignItems={"center"}
			gap={"4px"}
			px={"12px"}
			py={"6px"}
			borderRadius={"12px"}
			textWrap={"nowrap"}
			fontSize={"17px"}
			className={clsx("uikit-action-transition", className)}
			cursor={"pointer"}
			{...getButtonStyles(variant, palette)}
			{...rest}
		/>
	);
};

const getButtonStyles = (variant: ButtonVariant, palette: ButtonPalette): cui.ButtonProps => {
	const { color, bg, border } = {
		color: `${palette}-text`,
		bg: { base: palette, _hover: `${palette}-active` },
		border: `2px solid {colors.${palette}}`,
	};
	switch (variant) {
		case "solid":
			return { color, bg };
		case "outline":
			return {
				color: palette,
				bg: "transparent",
				border,
			};
		case "ghost":
			return {
				color: "text",
				bg: { base: "transparent", _hover: "neutral-active" },
			};
	}
};
