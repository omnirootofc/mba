import * as cui from "@chakra-ui/react";

export type TypoSize = "title" | "headline" | "text" | "subtext" | "caption";
export type TypoWeight = "light" | "normal" | "bold";

export interface TypoProps extends cui.SpanProps {
	variant?: TypoSize;
	size?: TypoSize;
	weight?: TypoWeight;
}

export const Typo = ({ variant, size, weight, ...rest }: TypoProps) => {
	return <cui.Span lineHeight={"100%"} {...getTextStyles(variant, size, weight)} {...rest} />;
};

const getTextStyles = (variant?: TypoSize, size?: TypoSize, weight?: TypoWeight): cui.SpanProps => {
	const sizes: Record<TypoSize, string> = {
		title: "20px",
		headline: "17px",
		text: "17px",
		subtext: "15px",
		caption: "12px",
	};

	const weights: Record<TypoWeight, string> = {
		bold: "600",
		normal: "400",
		light: "300",
	};

	if (variant) {
		switch (variant) {
			case "title":
				return {
					fontSize: sizes.title,
					fontWeight: weights.bold,
				};
			case "headline":
				return {
					fontSize: sizes.headline,
					fontWeight: weights.bold,
				};
			case "text":
				return {
					fontSize: sizes.text,
					fontWeight: weights.normal,
				};
			case "subtext":
				return {
					fontSize: sizes.subtext,
					fontWeight: weights.normal,
				};
			case "caption":
				return {
					fontSize: sizes.caption,
					fontWeight: weights.bold,
				};
		}
	}

	return {
		fontSize: size ? sizes[size] : sizes.text,
		fontWeight: weight ? weights[weight] : weights.normal,
	};
};
