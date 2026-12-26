import { Flex } from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
import { Typo } from "./Typo.tsx";

interface Value {
	value: string;
	label: string;
}

interface SelectProps {
	value: Value;
	onChange: (newValue: Value) => void;
	items: Value[];

	placeholder?: string;
	position?: "top" | "bottom";
}

export const Select = ({
	value,
	onChange,
	items,
	position = "bottom",
	placeholder = "Select",
}: SelectProps) => {
	const [isOpen, setIsOpen] = useState(false);
	const ref = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		if (!isOpen) return;
		const handle = (e: PointerEvent) => {
			if (e.target !== ref.current) {
				setIsOpen(false);
			}
		};
		window.addEventListener("pointerdown", handle);
		return () => window.removeEventListener("pointerdown", handle);
	}, [isOpen, ref]);

	return (
		<Flex w={"180px"} minH={"30px"} pos={"relative"} ref={ref}>
			<Flex
				w={"100%"}
				bg={"neutral"}
				p={"8px 12px"}
				borderRadius={"12px"}
				onClick={() => setIsOpen((prev) => !prev)}
			>
				<Typo color={value.label ? "text" : "subtext"}>{value.label || placeholder}</Typo>
			</Flex>
			<Flex
				w={"100%"}
				position={"absolute"}
				top={position === "top" ? "-100px" : "unset"}
				bottom={position === "top" ? "unset" : "-100px"}
				left={0}
				// left={"50%"}
				// translate={"-50%"}
				visibility={isOpen ? "visible" : "hidden"}
				opacity={isOpen ? 1 : 0}
				transition={"opacity 150ms, visibility 150ms"}
				bg={"bg"}
				gap={"4px"}
				direction={"column"}
				backdropFilter={"blur(25px)"}
				borderRadius={"12px"}
				p={"4px"}
				border={"2px solid {colors.border}"}
			>
				{items.map((item) => {
					return (
						<Flex
							w={"100%"}
							bg={"neutral"}
							p={"8px"}
							borderRadius={"12px"}
							key={item.value}
							onClick={() => {
								onChange(item);
								setIsOpen(false);
							}}
						>
							{item.label}
						</Flex>
					);
				})}
			</Flex>
		</Flex>
	);
};
