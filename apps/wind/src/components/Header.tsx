import { Flex, Typo, useMediaQuery } from "@kane-ui/react";
import { useMatches } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";

const MotionFlex = motion.create(Flex);
const MotionTypo = motion.create(Typo);
// const MotionIconButton = motion.create(IconButton);

const liquidSpring = {
	type: "spring",
	stiffness: 380,
	damping: 30,
	mass: 0.9,
} as const;

export const Header = () => {
	const matches = useMatches();
	const [isBig] = useMediaQuery(["(min-width: 500px)"]);

	// const canGoBack = useCanGoBack();
	// const { history } = useRouter();
	// const canGoBack = history.canGoBack();

	const currentMatch = matches[matches.length - 1];
	const title = (currentMatch?.staticData as { title?: string })?.title || "Title not found in router";

	return (
		<Flex
			w={isBig ? "500px" : "100%"}
			justify={"space-between"}
			align={"center"}
			p={"8px"}
			position={"absoulte"}
			// left={"50%"}
			// translate={"-50%"}
		>
			{/* {String(canGoBack)} */}
			{/* <MotionIconButton
					animate={canGoBack ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
					onClick={() => history.back()}
					>
					<IconChevronLeft />
					</MotionIconButton> */}
			<Flex></Flex>
			<MotionFlex
				layout
				transition={liquidSpring}
				whileTap={{ scale: 0.96 }}
				bg={"bg-high-opacity"}
				px={"14px"}
				py={"5px"}
				borderRadius={"21px"}
				touchAction={"none"}
				overflow={"hidden"}
				align={"center"}
				justify={"center"}
				style={{
					backdropFilter: "blur(2px)",
				}}
			>
				<AnimatePresence mode="popLayout" initial={false}>
					<MotionTypo
						key={title}
						layout="position"
						touchAction={"none"}
						variant="headline"
						initial={{ opacity: 0, filter: "blur(4px)" }}
						animate={{ opacity: 1, filter: "blur(0px)" }}
						exit={{ opacity: 0, filter: "blur(4px)" }}
						transition={{
							opacity: { duration: 0.4 },
							filter: { duration: 0.4 },
							// layout: liquidSpring,
						}}
						style={{ whiteSpace: "nowrap" }}
					>
						{title}
					</MotionTypo>
				</AnimatePresence>
			</MotionFlex>
			<Flex></Flex>
		</Flex>
	);
};
