import { Flex, type FlexProps } from "@chakra-ui/react";

interface SplitRowRootProps extends FlexProps {}

const Root = ({ children, ...rest }: SplitRowRootProps) => {
	return (
		<Flex justify={"space-between"} align={"center"} {...rest}>
			{children}
		</Flex>
	);
};

interface SplitRowItemProps extends FlexProps {}

const Item = ({ children, ...rest }: SplitRowItemProps) => {
	return (
		<Flex justify={"space-between"} align={"center"} gap={"4px"} {...rest}>
			{children}
		</Flex>
	);
};

export const SplitRow = {
	Root,
	Item,
};
