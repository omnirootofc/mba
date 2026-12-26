import { Flex, IconButton, Section2, Typo } from "@kane-ui/react";
import { IconCalendar } from "@tabler/icons-react";
import { useMemo } from "react";
import { useModals } from "@/hooks/useModals.tsx";
import { useGlobalStore } from "@/stores/global.store.ts";
import { ddate } from "@/utils/ddate";

interface WeekDetail {
	day: number;
	dayName: string;
	dateStr: string;
}

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function getCurrentWeekDates(): WeekDetail[] {
	const today = new Date();
	const dayOfWeek = today.getDay();
	const startOfWeek = today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1);

	return DAY_NAMES.map((dayName, index) => {
		const date = new Date(today);
		date.setDate(startOfWeek + index);

		return {
			day: date.getDate(),
			dayName,
			dateStr: ddate.getDate(date),
		};
	});
}

export const WeekPanel = () => {
	const { selectedDate, setSelectedDate } = useGlobalStore();
	const globalDateSelectModal = useModals("global", "date_select");

	const days = useMemo(() => getCurrentWeekDates(), []);
	const todayStr = ddate.getDate(new Date());

	return (
		<Section2
			title="Day"
			actionsSlot={
				<>
					<IconButton shape="pill" palette="primary" onClick={() => globalDateSelectModal.open()}>
						<IconCalendar />
					</IconButton>
				</>
			}
		>
			<Flex w="100%" justify="space-between" gap="4px" p={"8px"}>
				{days.map((day) => {
					const isSelected = day.dateStr === selectedDate;
					const isToday = day.dateStr === todayStr;

					return (
						<Flex
							key={day.dateStr}
							w="100%"
							gap="4px"
							direction={"column"}
							p="8px 2px"
							color={isSelected ? "primary-text" : "subtext"}
							bg={isSelected ? "primary" : "neutral"}
							_hover={{ bg: isSelected ? "primary-active" : "neutral-active" }}
							borderRadius={"15px"}
							justify={"center"}
							align={"center"}
							transition={"background 120ms, color 120ms"}
							cursor={"pointer"}
							data-today={isToday || undefined}
							onClick={() => setSelectedDate(day.dateStr)}
						>
							<Typo>{day.dayName}</Typo>
							<Typo>{day.day}</Typo>
						</Flex>
					);
				})}
			</Flex>
		</Section2>
	);
};
