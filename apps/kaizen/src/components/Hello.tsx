import { Badge, Card, Flex, Typo } from "@kane-ui/react";
import { ddate } from "@kane-ui/utils";
import { IconListCheck, IconRepeat } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { useHabits } from "@/features/habits/api/habits.api.ts";
import { useHabitEntries } from "@/features/habits/api/habits_records.api.ts";
import { useGlobalStore } from "@/stores/global.store.ts";

interface Ntc {
	habits?: number;
	tasks?: number;
}

export const Hello = () => {
	const { habits } = useHabits();
	const { habit_records } = useHabitEntries();
	const { selectedDate } = useGlobalStore();

	const [needToComplete, setNeedToComplete] = useState<Ntc>({ habits: 0, tasks: 0 });

	useEffect(() => {
		const nextNtc = {
			habits: habits
				?.filter((habit) => {
					const record = habit_records?.find(
						(hr) => hr.habitId === habit.id && hr.date === ddate.getDate(selectedDate),
					);
					console.log({ record });

					if (!record) return habit;
					if ((record?.value || 0) >= (record?.target || 1)) return undefined;
					return habit;
				})
				.filter(Boolean).length,

			tasks: 0,
		};
		setNeedToComplete(nextNtc);
	}, [habits, habit_records, selectedDate]);
	return (
		<Card>
			<Typo variant="title">Hi</Typo>
			<Typo>Today you need to complete:</Typo>
			<Flex gap={"8px"}>
				<Badge
					color={"primary-text"}
					bg={{ base: "primary", _hover: "primary" }}
					_icon={{ w: "20px", h: "20px" }}
				>
					<IconRepeat />
					<Typo>{needToComplete.habits} habits</Typo>
				</Badge>
				<Badge
					color={"secondary-text"}
					bg={{ base: "secondary", _hover: "secondary" }}
					_icon={{ w: "20px", h: "20px" }}
				>
					<IconListCheck />
					<Typo>{needToComplete.tasks} tasks</Typo>
				</Badge>
			</Flex>
		</Card>
	);
};
