import { Flex, List } from "@kane-ui/react";
import { type UseHabitsOptions, useHabits } from "@/features/habits/api/habits.api.ts";
import { HabitItem } from "@/features/habits/components/HabitItem.tsx";

interface HabitListProps extends UseHabitsOptions {}

export const HabitList = (options: HabitListProps) => {
	const { habits } = useHabits(options);
	return (
		<Flex w={"100%"}>
			<List.Root>
				{habits?.map((habit) => {
					return <HabitItem key={habit.id} habit={habit} />;
				})}
			</List.Root>
		</Flex>
	);
};
