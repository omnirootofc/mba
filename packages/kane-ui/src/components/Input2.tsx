import { Flex } from "@chakra-ui/react";
import type { DetailedHTMLProps, InputHTMLAttributes } from "react";

export interface Input2Props
	extends Omit<DetailedHTMLProps<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>, "onChange"> {
	placeholder?: string;

	value?: string | number;
	onChange?: (newValue: string) => void;
}

export const Input2 = ({ value, onChange, placeholder = "Placeholder", ...rest }: Input2Props) => {
	return (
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
				value={value}
				onChange={(e) => {
					onChange?.(e.target.value);
				}}
				placeholder={placeholder}
				{...rest}
			/>
		</Flex>
	);
};
