import { Box, Button, Grid, HStack, IconButton, Text, VStack } from "@kane-ui/react";
import { capitalize, ddate } from "@kane-ui/utils";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import { useEffect, useMemo, useState } from "react";

dayjs.extend(isoWeek);

const WEEK_DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export interface DatePickerProps {
	value: string;
	onChange: (date: string) => void;
	showTodayButton?: boolean;
}

export const DatePicker = ({ value, onChange, showTodayButton = true }: DatePickerProps) => {
	const [viewDate, setViewDate] = useState(() => dayjs(value || new Date()));

	useEffect(() => {
		if (value) {
			setViewDate(dayjs(value));
		}
	}, [value]);

	const todayStr = ddate.getDate(new Date());

	const calendarDays = useMemo(() => {
		const startOfMonth = viewDate.startOf("month");
		const startGrid = startOfMonth.startOf("isoWeek");

		return Array.from({ length: 42 }, (_, index) => {
			const date = startGrid.add(index, "day");
			return {
				dateStr: ddate.getDate(date),
				dayNumber: date.date(),
				isCurrentMonth: date.month() === viewDate.month(),
			};
		});
	}, [viewDate]);

	const handleTodayClick = () => {
		setViewDate(dayjs(todayStr));
		onChange(todayStr);
	};

	const monthTitle = capitalize(viewDate.format("MMMM YYYY"));

	return (
		<VStack
			gap={"16px"}
			align={"stretch"}
			bg={"var(--uikit-colors-bg)"}
			color={"var(--uikit-colors-text)"}
			p={"16px"}
			borderRadius={"20px"}
		>
			<HStack w={"100%"} justify={"center"} align={"center"}>
				<HStack gap={"4px"} bg={"bg-high"} borderRadius={"12px"}>
					<IconButton variant={"ghost"} onClick={() => setViewDate((prev) => prev.subtract(1, "month"))}>
						<IconChevronLeft />
					</IconButton>

					<Text fontWeight={"semibold"} fontSize={"md"} px={"4px"}>
						{monthTitle}
					</Text>

					<IconButton variant={"ghost"} onClick={() => setViewDate((prev) => prev.add(1, "month"))}>
						<IconChevronRight />
					</IconButton>
				</HStack>

				{showTodayButton && <Button onClick={handleTodayClick}>Сегодня</Button>}
			</HStack>

			<Grid templateColumns={"repeat(7, 1fr)"} textAlign={"center"}>
				{WEEK_DAYS.map((day) => (
					<Text key={day} fontSize={"xs"} color={"var(--uikit-colors-subtext)"} fontWeight={"medium"}>
						{day}
					</Text>
				))}
			</Grid>

			<Grid templateColumns={"repeat(7, 1fr)"} gap={"4px"}>
				{calendarDays.map((item) => {
					const isSelected = item.dateStr === value;
					const isToday = item.dateStr === todayStr;

					return (
						<Box
							key={item.dateStr}
							as={"button"}
							h={"40px"}
							borderRadius={"12px"}
							display={"flex"}
							alignItems={"center"}
							justifyContent={"center"}
							cursor={"pointer"}
							transition={"all 0.15s ease"}
							bg={isSelected ? "primary" : "transparent"}
							color={isSelected ? "primary-text" : item.isCurrentMonth ? "text" : "subtext"}
							opacity={item.isCurrentMonth || isSelected ? 1 : 0.65}
							borderWidth={isToday && !isSelected ? "2px" : "0px"}
							borderColor={"border-active"}
							_hover={{
								bg: isSelected ? "primary-active" : "neutral",
							}}
							_active={{
								bg: isSelected ? "primary-active" : "neutral-active",
							}}
							onClick={() => onChange(item.dateStr)}
						>
							<Text fontSize={"sm"} fontWeight={isSelected || isToday ? "bold" : "normal"}>
								{item.dayNumber}
							</Text>
						</Box>
					);
				})}
			</Grid>
		</VStack>
	);
};
