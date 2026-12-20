import { Flex, Icon, Typo, useMediaQuery } from "@kane-ui/react";
import { IconQuestionMark } from "@tabler/icons-react";
import { useMatches } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";

const MotionFlex = motion.create(Flex);
const MotionTypo = motion.create(Typo);
// const MotionIconButton = motion.create(IconButton);

const liquidSpring = {
	type: "spring",
	stiffness: 380,
	damping: 30,
	mass: 0.9,
	opacity: { duration: 0.4 },
	filter: { duration: 0.4 },
} as const;

export const Header = () => {
	const matches = useMatches();
	const [isBig] = useMediaQuery(["(min-width: 500px)"]);

	const currentMatch = matches[matches.length - 1];
	const title = (currentMatch?.staticData as { title?: string })?.title || "Title not found in router";
	const icon = (currentMatch?.staticData as { icon?: ReactNode })?.icon || <IconQuestionMark />;

	return (
		<Flex
			w={isBig ? "500px" : "100%"}
			justify={"space-between"}
			align={"center"}
			p={"8px"}
			position={"fixed"}
		>
			<Flex></Flex>
			<AnimatePresence mode="popLayout" initial={false}>
				<MotionFlex
					layout
					key={title}
					whileTap={{ scale: 0.96 }}
					bg={"neutral"}
					p={"8px"}
					gap={"4px"}
					borderRadius={"21px"}
					touchAction={"none"}
					overflow={"hidden"}
					align={"center"}
					justify={"center"}
					initial={{ opacity: 0, filter: "blur(4px)" }}
					animate={{ opacity: 1, filter: "blur(0px)" }}
					exit={{ opacity: 0, filter: "blur(4px)" }}
					style={{
						backdropFilter: "blur(2px)",
					}}
					transition={liquidSpring}
				>
					<Icon w={"20px"} h={"20px"} strokeWidth={"2px"}>
						{icon}
					</Icon>
					<MotionTypo
						layout="position"
						touchAction={"none"}
						variant="headline"
						style={{ whiteSpace: "nowrap" }}
					>
						{title}
					</MotionTypo>
				</MotionFlex>
			</AnimatePresence>

			<Flex></Flex>
		</Flex>
	);
};
