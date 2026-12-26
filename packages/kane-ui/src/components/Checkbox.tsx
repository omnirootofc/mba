import { Flex, Icon } from "@chakra-ui/react";
import { IconCheck } from "@tabler/icons-react";
import { motion } from "motion/react";
import type { MouseEvent } from "react";

const AIcon = motion.create(Icon);

export interface CheckboxProps {
	value: boolean;
	onChange: (nextState: boolean) => void;
	onClick?: (e: MouseEvent<HTMLDivElement>) => void;
}

export const Checkbox = ({ value, onChange, onClick }: CheckboxProps) => {
	const onCheckedChange = (e: MouseEvent<HTMLDivElement>) => {
		e?.stopPropagation();
		e?.preventDefault();
		onChange(!value);
		onClick?.(e);
	};

	return (
		<Flex pos={"relative"} onClick={onCheckedChange} cursor={"pointer"}>
			<input
				type="checkbox"
				checked={value}
				onChange={() => onChange(!value)}
				style={{ position: "absolute", top: -99999, left: -99999, opacity: 0, visibility: "hidden" }}
			/>
			<Flex
				minW={"30px"}
				minH={"30px"}
				justify={"center"}
				align={"center"}
				border={"2px solid"}
				borderRadius={"12px"}
				color={{ base: value ? "primary-text" : "text" }}
				bg={{ base: value ? "primary" : "neutral", _hover: value ? "primary-active" : "neutral-active" }}
				borderColor={value ? "primary" : "border"}
				outline={"none"}
				className="uikit-action-transition"
			>
				<AIcon
					w={"22px"}
					h={"22px"}
					visibility={value ? "visible" : "hidden"}
					animate={value ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
					transition={{ duration: 0.1 }}
				>
					<IconCheck />
				</AIcon>
			</Flex>
		</Flex>
	);
};
