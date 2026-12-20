import * as cui from "@chakra-ui/react";
import clsx from "clsx";
import type { ButtonPalette, ButtonSize, ButtonVariant } from "./Button.tsx";

interface ButtonProps {
	size?: ButtonSize;
	variant?: ButtonVariant;
	palette?: ButtonPalette;
	shape?: "cirlce" | "pill";
}

export type IconButtonProps = ButtonProps & Omit<cui.ButtonProps, "variant" | "size">;

export const IconButton = ({
	variant = "solid",
	palette = "neutral",
	shape = "cirlce",
	size = "md",
	className,
	...rest
}: IconButtonProps) => {
	let bw = "0px";
	let bh = "0px";
	let biwh = "0px";

	if (shape === "cirlce") {
		if (size === "sm") {
			bw = "32px";
			bh = "32px";
			biwh = "15px";
		}
		if (size === "md") {
			bw = "40px";
			bh = "40px";
			biwh = "20px";
		}
		if (size === "lg") {
			bw = "48px";
			bh = "48px";
			biwh = "25px";
		}
	}

	if (shape === "pill") {
		if (size === "sm") {
			bw = "32px";
			bh = "25px";
			biwh = "15px";
		}
		if (size === "md") {
			bw = "40px";
			bh = "32px";
			biwh = "20px";
		}
		if (size === "lg") {
			bw = "48px";
			bh = "40px";
			biwh = "25px";
		}
	}

	return (
		<cui.Button
			display="flex"
			alignItems="center"
			justifyContent="center"
			gap="4px"
			w={bw}
			h={bh}
			p={0}
			cursor={"pointer"}
			css={{
				"& > svg": {
					w: biwh,
					h: biwh,
				},
			}}
			borderRadius={{ base: "24px" }}
			fontSize="17px"
			className={clsx("uikit-action-transition", className)}
			{...getButtonStyles({ variant, palette })}
			{...rest}
		/>
	);
};

const getButtonStyles = ({ palette = "neutral", variant = "solid" }: ButtonProps): cui.ButtonProps => {
	// Для прозрачных вариантов (ghost, outline) цвет текста — это сам цвет палитры.
	// Исключение: neutral, у которого цвет текста полупрозрачный, поэтому берем основной 'text'.
	// const textColor =  "subtext" : palette;

	switch (variant) {
		case "ghost":
			return {
				color: palette === "neutral" ? "text" : palette,
				bg: "transparent",
				_hover: {
					color: `text`,
					bg: `${palette}-active`,
				},
			};

		case "outline":
			return {
				color: palette === "neutral" ? "text" : palette,
				bg: "transparent",
				border: "2px solid",
				borderColor: palette,
				_hover: {
					color: `text`,
					bg: `${palette}-active`,
				},
			};

		case "solid":
			return {
				color: palette === "neutral" ? "text" : `${palette}-text`,
				bg: palette,
				border: "2px solid transparent",
				_hover: {
					bg: `${palette}-active`,
				},
			};
	}
};
