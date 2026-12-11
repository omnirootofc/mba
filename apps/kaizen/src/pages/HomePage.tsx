import { Card, Typo } from "@kane-ui/react";
import { Fragment, useEffect, useState } from "react";
import { WeekPanel } from "@/components/WeekPanel.tsx";
import { useHabits } from "@/features/habits/api/habits.api.ts";
import { useHabitRecords } from "@/features/habits/api/habits_records.api.ts";
import { HabitsSection } from "@/features/habits/components/HabitsSection.tsx";
import { useGlobalStore } from "@/stores/global.store.ts";
import { ddate } from "@/utils/ddate.ts";

interface Ntc {
	habits?: number;
}

export const HomePage = () => {
	const { habits } = useHabits();
	const { habit_records } = useHabitRecords();
	const { selectedDate } = useGlobalStore();

	const [ntc, setNtc] = useState<Ntc>({ habits: 0 });

	useEffect(() => {
		const nextNtc = {
			habits: habits
				?.filter((habit) => {
					const record = habit_records?.find(
						(hr) => hr.habit_id === habit.id && hr.date === ddate.getDate(selectedDate),
					);
					console.log({ record });

					if (!record) return habit;
					if (record.value >= record.target) return undefined;
					return habit;
				})
				.filter(Boolean).length,
		};
		setNtc(nextNtc);
	}, [habits, habit_records]);
	// need to complete

	return (
		<Fragment>
			<Card>
				<Typo variant="title">Hi</Typo>
				<Typo>Today you need to complete: {ntc.habits} habits</Typo>
			</Card>
			<WeekPanel />
			<HabitsSection />
		</Fragment>
	);
};
