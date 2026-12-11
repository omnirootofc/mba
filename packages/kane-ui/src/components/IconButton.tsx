import * as cui from "@chakra-ui/react";
import clsx from "clsx";
import type { ButtonPalette, ButtonSize, ButtonVariant } from "./Button.tsx";

interface ButtonProps {
	size?: ButtonSize;
	variant?: ButtonVariant;
	palette?: ButtonPalette;
}

export type IconButtonProps = ButtonProps & Omit<cui.ButtonProps, "variant" | "size">;

export const IconButton = ({
	variant = "solid",
	palette = "neutral",
	size = "md",
	className,
	...rest
}: IconButtonProps) => {
	const bwh = size === "sm" ? "32px" : size === "md" ? "40px" : size === "lg" ? "48px" : "40px";
	const iwh = size === "sm" ? "20px" : size === "md" ? "24px" : size === "lg" ? "28px" : "24px";

	return (
		<cui.Button
			display="flex"
			alignItems="center"
			justifyContent="center"
			gap="4px"
			w={bwh}
			h={bwh}
			p={0}
			cursor={"pointer"}
			css={{
				"& > svg": {
					w: iwh,
					h: iwh,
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
