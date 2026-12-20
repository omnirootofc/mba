import { Flex, type FlexProps } from "@chakra-ui/react";
import type { ReactNode } from "react";
import { useHover } from "../hooks/useHover.tsx";

type TooltipPosition = "left" | "right" | "top" | "bottom";

export interface TooltipProps extends Omit<FlexProps, "content"> {
	content?: ReactNode;
	children?: ReactNode;
	position?: TooltipPosition;
	positionShift?: number;
}

export const Tooltip = ({
	content,
	position = "top",
	positionShift = 40,
	children,
	...rest
}: TooltipProps) => {
	const { ref, isHover } = useHover({ delay: 500 });
	const [top, left] = getTL(position, positionShift);

	return (
		<Flex ref={ref} pos={"relative"}>
			{children}
			<Flex
				pos={"absolute"}
				top={top}
				left={left}
				bg={"bg"}
				border={"2px solid {colors.border}"}
				// backdropFilter={"blur(10px)"}s
				p={"8px"}
				borderRadius={"24px"}
				zIndex={100000}
				style={{
					opacity: isHover ? 1 : 0,
					visibility: isHover ? "visible" : "hidden",
				}}
				transition={"opacity 90ms ease-out, visibility 90ms ease-out"}
				{...rest}
			>
				{content}
			</Flex>
		</Flex>
	);
};

const getTL = (position: TooltipPosition, positionShift: number): [number, number] => {
	switch (position) {
		case "top":
			return [-positionShift, 0];
		case "bottom":
			return [positionShift, 0];

		case "left":
			return [0, -positionShift];

		case "right":
			return [0, positionShift];
	}
};
