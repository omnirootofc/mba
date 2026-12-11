import { Flex, type FlexProps } from "@chakra-ui/react";

export interface CardProps extends FlexProps {}

export const Card = (props: CardProps) => {
	return (
		<Flex
			w={"100%"}
			direction={"column"}
			p={"12px"}
			gap={"8px"}
			borderRadius={"21px"}
			bg={"bg-high"}
			{...props}
		/>
	);
};
