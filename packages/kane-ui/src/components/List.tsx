import { move } from "@dnd-kit/helpers";
import { DragDropProvider } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import { Flex } from "@kane-ui/react";
import { type Easing, motion, stagger, type Variants } from "motion/react";
import { createContext, type ReactNode, useContext } from "react";

const AFlex = motion.create(Flex);

const APPLE_EASE_OUT: Easing = [0.16, 1, 0.3, 1];
const APPLE_EASE_IN: Easing = [0.32, 0, 0.67, 0];

const listVariants: Variants = {
	hidden: { opacity: 0 },
	visible: {
		opacity: 1,
		transition: { delayChildren: stagger(0.08) },
	},
	exit: {
		opacity: 0,
		transition: { delayChildren: stagger(0.06, { from: "last" }) },
	},
};

const itemVariants: Variants = {
	hidden: {
		opacity: 0,
		y: "-25%",
		scale: 0.96,
		transition: { duration: 0.15, ease: APPLE_EASE_IN },
	},
	visible: {
		opacity: 1,
		y: 0,
		scale: 1,
		background: "var(--uikit-colors-neutral)",
		transition: { duration: 0.18, ease: APPLE_EASE_OUT },
	},
	exit: {
		opacity: 0,
		scale: 0.97,
		transition: { duration: 0.15, ease: APPLE_EASE_OUT },
	},
};

const ListContext = createContext<{ sortable: boolean }>({ sortable: false });

export interface ReorderPayload<T> {
	items: T[];
	moved: T;
	prev: T | null;
	next: T | null;
}

interface ListRootProps<T extends { id: string }>
	extends Omit<React.ComponentProps<typeof AFlex>, "children"> {
	children?: ReactNode;
	items?: T[];
	onReorder?: (payload: ReorderPayload<T>) => void;
}

const ListRoot = <T extends { id: string }>({ children, items, onReorder, ...props }: ListRootProps<T>) => {
	const isSortable = Boolean(items && onReorder);

	const content = (
		<ListContext.Provider value={{ sortable: isSortable }}>
			<AFlex
				w="100%"
				direction="column"
				gap="3px"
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
			</AFlex>
		</ListContext.Provider>
	);

	if (!isSortable || !items || !onReorder) {
		return content;
	}

	return (
		<DragDropProvider
			onDragEnd={(event) => {
				if (event.canceled || !items || !onReorder) return;

				const { source, transform } = event.operation;
				if (!source) return;

				const distance = Math.hypot(transform.x, transform.y);
				if (distance < 8) return;

				const reordered = move(items, event);
				const newIndex = reordered.findIndex((item) => item.id === source.id);
				const oldIndex = items.findIndex((item) => item.id === source.id);

				if (newIndex === -1 || newIndex === oldIndex) return;

				onReorder({
					items: reordered,
					moved: reordered[newIndex],
					prev: reordered[newIndex - 1] ?? null,
					next: reordered[newIndex + 1] ?? null,
				});
			}}
		>
			{content}
		</DragDropProvider>
	);
};

interface ListItemProps extends React.ComponentProps<typeof AFlex> {
	sortableId?: string;
	index?: number;
	disabled?: boolean;
}

const SortableListItem = ({
	sortableId,
	index = 0,
	disabled = false,
	children,
	...props
}: ListItemProps & { sortableId: string }) => {
	const { ref, isDragging } = useSortable({
		id: sortableId,
		index,
		disabled,
	});

	return (
		<AFlex
			ref={ref}
			gap="4px"
			w="100%"
			bg="neutral"
			p="12px"
			align="center"
			borderRadius="12px"
			variants={itemVariants}
			opacity={isDragging ? 0.6 : 1}
			zIndex={isDragging ? 10 : 1}
			cursor={isDragging ? "grabbing" : "grab"}
			{...props}
		>
			{children}
		</AFlex>
	);
};

const StaticListItem = ({ children, ...props }: ListItemProps) => {
	return (
		<AFlex
			gap="4px"
			w="100%"
			bg="neutral"
			p="12px"
			align="center"
			whileTap={{ scale: 0.98 }}
			borderRadius="12px"
			variants={itemVariants}
			{...props}
		>
			{children}
		</AFlex>
	);
};

const ListItem = ({ sortableId, index, disabled, ...props }: ListItemProps) => {
	const { sortable } = useContext(ListContext);

	if (sortable && sortableId !== undefined) {
		return <SortableListItem sortableId={sortableId} index={index} disabled={disabled} {...props} />;
	}

	return <StaticListItem {...props} />;
};

export const List = {
	Root: ListRoot,
	Item: ListItem,
};
