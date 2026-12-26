import { Flex, Icon } from "@chakra-ui/react";
import { QuestionIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { Tooltip } from "./Tooltip.tsx";
import { Typo } from "./Typo.tsx";

export interface Section2Props {
	title?: string;
	description?: string;
	actionsSlot?: ReactNode;
	children?: ReactNode;
}

export const Section2 = ({ title, description, actionsSlot, children }: Section2Props) => {
	return (
		<Flex w="100%" flexDirection={"column"} gap={"4px"}>
			<Flex
				w="100%"
				minH={"60px"}
				justify="space-between"
				align={"center"}
				p={"12px"}
				bg={"neutral"}
				gap={"8px"}
				borderTopLeftRadius={"24px"}
				borderTopRightRadius={"24px"}
				borderBottomLeftRadius={(children as any[])?.length || 0 ? "8px !important" : "24px !important"}
				borderBottomRightRadius={(children as any[])?.length || 0 ? "8px !important" : "24px !important"}
			>
				<Flex justify={"start"} align={"center"} w="100%" h={"100%"} gap={"4px"}>
					<Typo variant="title">{title}</Typo>
					{description && (
						<Tooltip w={"250px"} content={<>{description}</>}>
							<Icon color={"subtext"}>
								<QuestionIcon weight="bold" size={24} />
							</Icon>
						</Tooltip>
					)}
					{/*  <Typo variant="subtext">{description}</Typo>} */}
				</Flex>
				<Flex align={"center"} h={"100%"} justify="end" gap={"4px"}>
					{actionsSlot}
				</Flex>
			</Flex>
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
			>
				{children}
			</Flex>
		</Flex>
	);
};
