import { Box, Button, Grid, HStack, IconButton, Text, VStack } from "@kane-ui/react";
import { capitalize, ddate } from "@kane-ui/utils";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import dayjs from "dayjs";
import "dayjs/locale/en";
import isoWeek from "dayjs/plugin/isoWeek";
import { useMemo, useState } from "react";

dayjs.extend(isoWeek);

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export interface ActivityCalendarProps {
	markedDates: string[];
	onDateClick: (date: string) => void;
	initialDate?: string;
	showTodayButton?: boolean;
}

export const ActivityCalendar = ({
	markedDates,
	onDateClick,
	initialDate,
	showTodayButton = true,
}: ActivityCalendarProps) => {
	const [viewDate, setViewDate] = useState(() => dayjs(initialDate || new Date()));

	const todayStr = ddate.getDate(new Date());

	const markedSet = useMemo(() => new Set(markedDates), [markedDates]);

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
	};

	const monthTitle = capitalize(viewDate.locale("en").format("MMMM YYYY"));

	return (
		<VStack gap={"16px"} align={"stretch"} bg={"bg"} color={"text"} p={"16px"} borderRadius={"20px"}>
			<HStack w={"100%"} justify={"center"} align={"center"} gap={"8px"}>
				<HStack gap={"4px"} bg={"bg-high"} borderRadius={"12px"}>
					<IconButton
						aria-label="Previous month"
						variant={"ghost"}
						onClick={() => setViewDate((prev) => prev.subtract(1, "month"))}
					>
						<IconChevronLeft />
					</IconButton>

					<Text fontWeight={"semibold"} fontSize={"md"} px={"4px"}>
						{monthTitle}
					</Text>

					<IconButton
						aria-label="Next month"
						variant={"ghost"}
						onClick={() => setViewDate((prev) => prev.add(1, "month"))}
					>
						<IconChevronRight />
					</IconButton>
				</HStack>

				{showTodayButton && <Button onClick={handleTodayClick}>Today</Button>}
			</HStack>

			<Grid templateColumns={"repeat(7, 1fr)"} textAlign={"center"}>
				{WEEK_DAYS.map((day) => (
					<Text key={day} fontSize={"xs"} color={"subtext"} fontWeight={"medium"}>
						{day}
					</Text>
				))}
			</Grid>

			<Grid templateColumns={"repeat(7, 1fr)"} gap={"4px"}>
				{calendarDays.map((item) => {
					const isMarked = markedSet.has(item.dateStr);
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
							bg={isMarked ? "primary" : "transparent"}
							color={isMarked ? "primary-text" : item.isCurrentMonth ? "text" : "subtext"}
							opacity={item.isCurrentMonth || isMarked ? 1 : 0.65}
							borderWidth={isToday && !isMarked ? "2px" : "0px"}
							borderColor={"border-active"}
							_hover={{
								bg: isMarked ? "primary-active" : "neutral",
							}}
							_active={{
								bg: isMarked ? "primary-active" : "neutral-active",
							}}
							onClick={() => onDateClick(item.dateStr)}
						>
							<Text fontSize={"sm"} fontWeight={isMarked || isToday ? "bold" : "normal"}>
								{item.dayNumber}
							</Text>
						</Box>
					);
				})}
			</Grid>
		</VStack>
	);
};
