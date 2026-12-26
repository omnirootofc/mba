import { Flex } from "@kane-ui/react";
import dayjs from "dayjs";
import type { Habit } from "@/api/db.ts";
import { useHabitEntries, useHabitEntriesUpsert } from "@/features/habits/api/habits_records.api.ts";
import { useGlobalStore } from "@/stores/global.store.ts";

interface HabitEntriesListProps {
	habitId: Habit["id"];
}

export const HabitEntriesList = ({ habitId }: HabitEntriesListProps) => {
	const { selectedDate } = useGlobalStore();
	const { habit_records } = useHabitEntries({ habitId });
	const { habit_recordsMutate: upsertHabitEntry } = useHabitEntriesUpsert();
	const dates = Array.from({ length: 5 }, (_, index) => {
		const todayDate = selectedDate ? dayjs(selectedDate) : dayjs();
		if (index === 0) return todayDate.format("YYYY-MM-DD");
		return todayDate.subtract(index, "day").format("YYYY-MM-DD");
	}).reverse();

	const onDateClick = (date: string) => {
		upsertHabitEntry({
			selector: { habitId, date },
			data: {
				date,
				value: habit_records?.find((hr) => hr.habitId === habitId && hr.date === date)?.value === 1 ? 0 : 1,
			},
		});
	};

	return (
		<Flex gap={"4px"}>
			{dates.map((date) => {
				const findedEntry = habit_records?.find((hr) => hr.habitId === habitId && hr.date === date);
				const isComplete = (findedEntry?.value || 0) >= (findedEntry?.target || 1);
				console.log({ findedEntry, isComplete });

				return (
					<Flex
						key={date}
						w={"40px"}
						h={"40px"}
						justify={"center"}
						align={"center"}
						color={isComplete ? "primary-text" : "text"}
						bg={isComplete ? "primary" : "neutral"}
						borderRadius={"12px"}
						onClick={(e) => {
							e.stopPropagation();
							e.preventDefault();
							onDateClick(date);
						}}
					>
						{dayjs(date).format("DD")}
					</Flex>
				);
			})}

			{/* {habit_records?.map((entry) => {
				return <Flex
			})} */}
		</Flex>
	);
};
