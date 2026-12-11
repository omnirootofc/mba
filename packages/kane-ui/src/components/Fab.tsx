import { Flex, type FlexProps } from "@chakra-ui/react";
import { IconButton, type IconButtonProps } from "./IconButton.tsx";

interface FabRootProps extends FlexProps {}

const Root = ({ children, ...rest }: FabRootProps) => {
	return (
		<Flex
			position={"absolute"}
			direction={"column"}
			justify={"start"}
			align={"center"}
			gap={"8px"}
			bottom={"100px"}
			right={"40px"}
			{...rest}
		>
			{children}
		</Flex>
	);
};

interface FabItemProps extends IconButtonProps {}

const Item = ({ children, ...rest }: FabItemProps) => {
	return (
		<IconButton size="lg" {...rest}>
			{children}
		</IconButton>
	);
};

export const Fab = {
	Root,
	Item,
};
