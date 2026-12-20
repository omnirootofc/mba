import { Flex } from "@chakra-ui/react";
import { PaperclipIcon } from "@phosphor-icons/react";
import { AnimatePresence } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { iconNames } from "../assets/icons";
import { IconButton } from "./IconButton";
import { IconPreview } from "./IconPreview";

type IconPickerProps = {
	size?: "sm" | "md" | "lg";
	value: string | null;
	position?: "bottom" | "top";
	onChange: (name: string) => void;
	onBlur: () => void;
};

const COLUMNS = 6;
const ROW_HEIGHT = 48;
const VIEWPORT_HEIGHT = 360;
const OVERSCAN = 3;

export function IconPicker({ value, onChange, onBlur, size = "md", position = "bottom" }: IconPickerProps) {
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState("");
	const [scrollTop, setScrollTop] = useState(0);
	const rootRef = useRef<HTMLDivElement>(null);

	const filtered = useMemo(() => {
		const q = query.trim().toLowerCase();
		if (!q) return iconNames;
		return iconNames.filter((name) => name.toLowerCase().includes(q));
	}, [query]);

	useEffect(() => {
		if (!open) return;

		const onPointerDown = (e: PointerEvent) => {
			if (!rootRef.current?.contains(e.target as Node)) {
				setOpen(false);
			}
		};
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") setOpen(false);
		};

		window.addEventListener("pointerdown", onPointerDown);
		window.addEventListener("keydown", onKeyDown);
		return () => {
			window.removeEventListener("pointerdown", onPointerDown);
			window.removeEventListener("keydown", onKeyDown);
		};
	}, [open]);

	const totalRows = Math.ceil(filtered.length / COLUMNS);
	const startRow = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
	const endRow = Math.min(totalRows, Math.ceil((scrollTop + VIEWPORT_HEIGHT) / ROW_HEIGHT) + OVERSCAN);

	const visibleItems: Array<{ name: string; index: number }> = [];
	for (let row = startRow; row < endRow; row++) {
		for (let col = 0; col < COLUMNS; col++) {
			const index = row * COLUMNS + col;
			if (index < filtered.length) {
				visibleItems.push({ name: filtered[index], index });
			}
		}
	}

	const handleSelect = (name: string) => {
		onChange(name);
		setOpen(false);
		setQuery("");
		setScrollTop(0);
	};

	return (
		<Flex ref={rootRef} position="relative">
			<IconButton size={size} onClick={() => setOpen((v) => !v)} onBlur={onBlur}>
				{value ? <IconPreview name={value} size={18} /> : <PaperclipIcon />}
			</IconButton>

			<AnimatePresence>
				{
					<Flex
						position="absolute"
						direction="column"
						gap={8}
						top={position === "top" ? "unset" : "calc(100% + 6px)"}
						bottom={position === "top" ? "calc(100% + 6px)" : "unset"}
						left={0}
						zIndex={50}
						width={360}
						padding="12px"
						border="2px solid {colors.border}"
						borderRadius="24px"
						bg="bg"
						onBlur={onBlur}
						opacity={open ? "1" : "0"}
						visibility={open ? "visible" : "hidden"}
						transition={"opacity 150ms, visibility 150ms"}
					>
						<Flex
							w="100%"
							color="text"
							_placeholder={{ color: "subtext" }}
							p="12px 8px"
							borderRadius="12px"
							_focus={{ outline: "2px solid {colors.border}" }}
							bg="neutral"
							asChild
						>
							<input
								type="search"
								value={query}
								onChange={(e) => {
									setQuery(e.target.value);
									setScrollTop(0);
								}}
								placeholder="Поиск иконки..."
							/>
						</Flex>

						<Flex
							w="100%"
							h={VIEWPORT_HEIGHT}
							overflowY="auto"
							position="relative"
							gap={"8px"}
							onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
						>
							<Flex w="100%" position="relative" gap={"8px"} style={{ height: totalRows * ROW_HEIGHT }}>
								{visibleItems.map(({ name, index }) => {
									const row = Math.floor(index / COLUMNS);
									const col = index % COLUMNS;

									return (
										<IconButton
											key={name}
											title={name}
											onClick={() => handleSelect(name)}
											position="absolute"
											top={`${row * ROW_HEIGHT}px`}
											left={`${(col / COLUMNS) * 100}%`}
											w={`${100 / COLUMNS}%`}
											h={`${ROW_HEIGHT}px`}
										>
											<IconPreview name={name} size={22} />
										</IconButton>
									);
								})}
							</Flex>
						</Flex>
					</Flex>
				}
			</AnimatePresence>
		</Flex>
	);
}
