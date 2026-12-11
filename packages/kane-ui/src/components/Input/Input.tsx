import { Flex } from "@chakra-ui/react";
import clsx from "clsx";
import { motion } from "motion/react";
import { type DetailedHTMLProps, type InputHTMLAttributes, useRef } from "react";
import { Typo } from "../Typo.tsx";
import styles from "./Input.module.css";

const ATypo = motion.create(Typo);

interface InputProps extends DetailedHTMLProps<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement> {
	variant?: "solid" | "outline";
}

export const Input = ({ value, placeholder, variant = "solid", className, ...rest }: InputProps) => {
	const isEmpty = !value?.toString().length;
	const ref = useRef<HTMLInputElement>(null);

	const onInputClick = () => {
		requestAnimationFrame(() => {
			ref.current?.focus();
		});
	};

	return (
		<Flex
			data-variant={variant}
			className={clsx(styles.input, className)}
			align={"center"}
			gap={"4px"}
			cursor={"text"}
			onClick={onInputClick}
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
				{...rest}
				value={value}
				placeholder={placeholder}
				style={{ width: "100%", height: "100%", background: "inherit", color: "inherit" }}
			/>
		</Flex>
	);
};
