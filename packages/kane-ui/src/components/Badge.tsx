import { Flex, type FlexProps } from "@chakra-ui/react";

export interface BadgeProps extends FlexProps {}

export const Badge = ({ children, ...rest }: BadgeProps) => {
	return (
		<Flex
			align={"center"}
			gap={"4px"}
			bg={{ base: "neutral", _hover: "neutral-active" }}
			p={"4px 8px"}
			borderRadius={"12px"}
			className="uikit-action-transition"
			{...rest}
		>
			{children}
		</Flex>
	);
};
