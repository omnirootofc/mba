import { Box, Button, Grid, HStack, IconButton, Modal, Text, VStack } from "@kane-ui/react";
import { IconCalendarTime, IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import { useEffect, useMemo, useState } from "react";
import { useGlobalStore } from "@/stores/global.store.ts";
import { capitalize } from "@/utils/capitalize.ts";
import { ddate } from "@/utils/ddate.ts";

dayjs.extend(isoWeek);

const WEEK_DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export const DaySelectModalOld = () => {
	const isDaySelectOpen = useGlobalStore((store) => store.isDaySelectOpen);
	const setDaySelectOpen = useGlobalStore((store) => store.setDaySelectOpen);
	const selectedDate = useGlobalStore((store) => store.selectedDate);
	const setSelectedDate = useGlobalStore((store) => store.setSelectedDate);

	// Месяц, который сейчас открыт в календаре
	const [viewDate, setViewDate] = useState(() => dayjs(selectedDate));

	// При открытии дровера синхронизируем просматриваемый месяц с выбранной датой
	useEffect(() => {
		if (isDaySelectOpen) {
			setViewDate(dayjs(selectedDate));
		}
	}, [isDaySelectOpen, selectedDate]);

	const todayStr = ddate.getDate(new Date());

	// Генерируем 42 ячейки (6 недель), чтобы сетка не прыгала по высоте при смене месяца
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

	const handleSelectDate = (dateStr: string) => {
		setSelectedDate(dateStr);
		setDaySelectOpen(false);
	};

	const handleTodayClick = () => {
		setSelectedDate(todayStr);
		setViewDate(dayjs(todayStr));
		setDaySelectOpen(false);
	};

	const monthTitle = capitalize(viewDate.format("MMMM YYYY"));

	return (
		<Modal isOpen={isDaySelectOpen} onChange={(e) => setDaySelectOpen(e)} title="Select day">
			<HStack gap={"8px"}>
				<Button
					w={"100%"}
					palette="primary"
					justifyContent={"center"}
					borderRadius={"12px"}
					onClick={handleTodayClick}
				>
					<IconCalendarTime />
					Установить на сегодня
				</Button>
			</HStack>

			<VStack gap={"16px"} align={"stretch"}>
				{/* Навигация по месяцам */}
				<HStack justify={"space-between"} align={"center"}>
					<IconButton
						aria-label="Предыдущий месяц"
						variant={"ghost"}
						size={"sm"}
						borderRadius={"12px"}
						onClick={() => setViewDate((prev) => prev.subtract(1, "month"))}
					>
						<IconChevronLeft />
					</IconButton>

					<Text fontWeight={"semibold"} fontSize={"md"}>
						{monthTitle}
					</Text>

					<IconButton
						aria-label="Следующий месяц"
						variant={"ghost"}
						size={"sm"}
						borderRadius={"12px"}
						onClick={() => setViewDate((prev) => prev.add(1, "month"))}
					>
						<IconChevronRight />
					</IconButton>
				</HStack>

				{/* Шапка дней недели */}
				<Grid templateColumns={"repeat(7, 1fr)"} textAlign={"center"}>
					{WEEK_DAYS.map((day) => (
						<Text key={day} fontSize={"xs"} color={"subtext"} fontWeight={"medium"}>
							{day}
						</Text>
					))}
				</Grid>

				{/* Сетка чисел */}
				<Grid templateColumns={"repeat(7, 1fr)"} gap={"4px"}>
					{calendarDays.map((item) => {
						const isSelected = item.dateStr === selectedDate;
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
								transition={"background 0.15s ease"}
								color={isSelected ? "primary-text" : "subtext"}
								bg={isSelected ? "primary" : "transparent"}
								borderWidth={isToday && !isSelected ? "1px" : "0px"}
								borderColor={"outline"}
								opacity={item.isCurrentMonth ? 1 : 0.35}
								_hover={{
									bg: isSelected ? "surface_container_high" : "surface_container",
								}}
								onClick={() => handleSelectDate(item.dateStr)}
							>
								<Text fontSize={"sm"} fontWeight={isSelected || isToday ? "bold" : "normal"}>
									{item.dayNumber}
								</Text>
							</Box>
						);
					})}
				</Grid>
			</VStack>
		</Modal>
	);
};
