import { Flex } from "@kane-ui/react";
import { type Easing, motion, stagger, type Variants } from "motion/react";
import type { ReactNode } from "react";

const AFlex = motion.create(Flex);

const APPLE_EASE_OUT: Easing = [0.16, 1, 0.3, 1];
const APPLE_EASE_IN: Easing = [0.32, 0, 0.67, 0];

const listVariants: Variants = {
	hidden: {
		opacity: 0,
	},
	visible: {
		opacity: 1,
		transition: {
			delayChildren: stagger(0.08), // 40ms — быстрый каскад, не задерживающий глаз
		},
	},
	exit: {
		opacity: 0,
		transition: {
			delayChildren: stagger(0.06, { from: "last" }), // Уход еще быстрее
		},
	},
};

const itemVariants: Variants = {
	// 1. Исходная точка перед появлением
	hidden: {
		opacity: 0,
		y: "-25%",
		scale: 0.96,
		transition: {
			duration: 0.15, // Всего 150ms на исчезновение
			ease: APPLE_EASE_IN,
		},
	},
	// 2. Плавный вход
	visible: {
		opacity: 1,
		y: 0,
		scale: 1,
		background: "var(--uikit-colors-neutral)",
		transition: {
			duration: 0.18,
			ease: APPLE_EASE_OUT,
		},
	},
	// 3. Быстрый и аккуратный уход
	exit: {
		opacity: 0,
		scale: 0.97,
		transition: {
			duration: 0.15, // Всего 150ms на исчезновение
			ease: APPLE_EASE_OUT,
		},
	},
};

interface ListRoot extends Omit<React.ComponentProps<typeof AFlex>, "children"> {
	children?: ReactNode;
}

const ListRoot = ({ children, className, ...props }: ListRoot) => {
	return (
		<AFlex
			w={"100%"}
			direction={"column"}
			gap={"3px"}
			// transition={{
			// 	delayChildren: stagger(0.2),
			// }}
			initial="hidden"
			animate="visible"
			exit="exit"
			variants={listVariants}
			css={{
				"& > *": { borderRadius: "6px !important" },
				"& > *:first-child": {
					borderTopLeftRadius: "21px !important",
					borderTopRightRadius: "21px !important",
				},
				"& > *:last-child": {
					borderBottomLeftRadius: "21px !important",
					borderBottomRightRadius: "21px !important",
				},
			}}
			{...props}
		>
			{children}
			{/* <AnimatePresence></AnimatePresence> */}
		</AFlex>
	);
};

interface ListItem extends React.ComponentProps<typeof AFlex> {}

const ListItem = ({ children, ...props }: ListItem) => {
	return (
		<AFlex
			gap={"4px"}
			w={"100%"}
			bg={"neutral"}
			p={"12px"}
			align={"center"}
			// py={"15px"}
			// whileHover={{ background: "var(--uikit-colors-neutral-active)" }}
			whileTap={{ scale: 0.98 }}
			borderRadius={"12px"}
			variants={itemVariants}
			{...props}
		>
			{children}
		</AFlex>
	);
};

export const List = {
	Root: ListRoot,
	Item: ListItem,
};
