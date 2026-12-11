import { Flex, type FlexProps } from "@kane-ui/react";
import type { ReactNode } from "react";

interface SectionRootProps extends FlexProps {
	children?: ReactNode;
}
export const SectionRoot = ({ children, ...rest }: SectionRootProps) => {
	return (
		<Flex w="100%" flexDirection={"column"} gap={"4px"} {...rest}>
			{children}
		</Flex>
	);
};

interface SectionHeaderProps extends FlexProps {
	children?: ReactNode;
}

export const SectionHeader = ({ children, ...rest }: SectionHeaderProps) => {
	return (
		<Flex w="100%" justify="space-between" align={"center"} {...rest}>
			{children}
		</Flex>
	);
};

interface SectionHeaderLeftProps extends FlexProps {
	children?: ReactNode;
}
export const SectionHeaderLeft = ({ children, ...rest }: SectionHeaderLeftProps) => {
	return (
		<Flex w="100%" justify="start" gap={"8px"} {...rest}>
			{children}
		</Flex>
	);
};

interface SectionHeaderRightProps extends FlexProps {
	children?: ReactNode;
}
export const SectionHeaderRight = ({ children, ...rest }: SectionHeaderRightProps) => {
	return (
		<Flex justify="end" gap={"8px"} {...rest}>
			{children}
		</Flex>
	);
};

interface SectionContent extends FlexProps {
	children?: ReactNode;
}
export const SectionContent = ({ children, ...rest }: SectionContent) => {
	return (
		<Flex w="100%" flexDirection={"column"} gap={"4px"} {...rest}>
			{children}
		</Flex>
	);
};

export const Section = {
	Root: SectionRoot,
	Header: SectionHeader,
	HeaderLeft: SectionHeaderLeft,
	HeaderRight: SectionHeaderRight,
	Content: SectionContent,
};
