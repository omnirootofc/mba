import { Flex } from "@chakra-ui/react";
import { IconX } from "@tabler/icons-react";
import clsx from "clsx";
import { motion } from "motion/react";
import { type DetailedHTMLProps, type InputHTMLAttributes, useRef } from "react";
import { IconButton } from "../IconButton.tsx";
import { Typo } from "../Typo.tsx";
import styles from "./Input.module.css";

const ATypo = motion.create(Typo);

interface InputProps
	extends Omit<DetailedHTMLProps<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>, "onChange"> {
	variant?: "solid" | "outline";
	onChange: (nextValue: string) => void;
}

export const Input = ({
	value,
	placeholder,
	variant = "solid",
	className,
	onChange,
	...rest
}: InputProps) => {
	const isEmpty = !value?.toString().length;
	const ref = useRef<HTMLInputElement>(null);

	const onInputClick = () => {
		requestAnimationFrame(() => {
			ref.current?.focus();
		});
	};

	return (
		<Flex
			w={"100%"}
			data-variant={variant}
			className={clsx(styles.input, className)}
			align={"center"}
			gap={"4px"}
			cursor={"text"}
			onClick={onInputClick}
			h={"38px"}
			p={"12px"}
		>
			<ATypo
				w={"fit"}
				h={"fit"}
				variant="subtext"
				color={"subtext"}
				initial={{
					width: "0px",
					opacity: 0,
					display: "none",
				}}
				textWrap={"nowrap"}
				animate={
					isEmpty
						? { width: "0px", opacity: 0, display: "none" }
						: { width: "fit-content", opacity: 1, display: "flex" }
				}
				exit={{
					width: "0px",
					opacity: 0,
					display: "none",
				}}
			>
				{placeholder}
			</ATypo>
			<input
				ref={ref}
				value={value}
				placeholder={placeholder}
				onChange={(e) => onChange(e.target.value)}
				style={{ width: "100%", background: "inherit", color: "inherit" }}
				{...rest}
			/>
			{!isEmpty && (
				<IconButton variant="ghost" size="sm" onClick={() => onChange("")}>
					<IconX />
				</IconButton>
			)}
		</Flex>
	);
};
