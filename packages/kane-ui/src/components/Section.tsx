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
		<Flex
			w="100%"
			justify="space-between"
			align={"center"}
			p={"12px"}
			bg={"neutral"}
			borderTopLeftRadius={"24px"}
			borderTopRightRadius={"24px"}
			borderBottomLeftRadius={"8px"}
			borderBottomRightRadius={"8px"}
			{...rest}
		>
			{children}
		</Flex>
	);
};

interface SectionHeaderLeftProps extends FlexProps {
	children?: ReactNode;
}
export const SectionHeaderLeft = ({ children, ...rest }: SectionHeaderLeftProps) => {
	return (
		<Flex w="100%" h={"100%"} justify="start" gap={"4px"} {...rest}>
			{children}
		</Flex>
	);
};

interface SectionHeaderRightProps extends FlexProps {
	children?: ReactNode;
}
export const SectionHeaderRight = ({ children, ...rest }: SectionHeaderRightProps) => {
	return (
		<Flex h={"100%"} justify="end" gap={"4px"} {...rest}>
			{children}
		</Flex>
	);
};

interface SectionContent extends FlexProps {
	children?: ReactNode;
}
export const SectionContent = ({ children, ...rest }: SectionContent) => {
	return (
		<Flex
			w="100%"
			flexDirection={"column"}
			gap={"4px"}
			css={{
				"& > *": { borderRadius: "8px !important", backgroundColor: "neutral" },
				"& > *:first-child": {
					borderTopLeftRadius: "8px !important",
					borderTopRightRadius: "8px !important",
				},
				"& > *:last-child": {
					borderBottomLeftRadius: "21px !important",
					borderBottomRightRadius: "21px !important",
				},
			}}
			{...rest}
		>
			{children}
		</Flex>
	);
};

interface SectionIconProps extends FlexProps {
	children?: ReactNode;
}
export const SectionIcon = ({ children, ...rest }: SectionIconProps) => {
	return (
		<Flex
			w="36px"
			h={"36px"}
			borderRadius={"12px"}
			justify={"center"}
			align={"center"}
			bg={"neutral"}
			_icon={{
				w: "20px",
				h: "20px",
			}}
			{...rest}
		>
			{children}
		</Flex>
	);
};

export const Section = {
	Root: SectionRoot,
	Header: SectionHeader,
	Left: SectionHeaderLeft,
	Right: SectionHeaderRight,
	Content: SectionContent,
	Icon: SectionIcon,
};
