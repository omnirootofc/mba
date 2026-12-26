import { List, SplitRow, Typo } from "@kane-ui/react";
import { Link } from "@tanstack/react-router";
import type { Habit } from "@/api/db.ts";
import { HabitEntriesList } from "@/features/habits/components/HabitEntriesList.tsx";

interface HabitItemProps {
	habit: Habit;
}
export const HabitItem = ({ habit }: HabitItemProps) => {
	return (
		<SplitRow.Root w={"100%"} asChild>
			<List.Item asChild>
				<Link to="/habits/$habitId" params={{ habitId: habit.id }}>
					<SplitRow.Item direction={"column"} align={"start"}>
						<Typo>{habit.name}</Typo>
					</SplitRow.Item>
					<SplitRow.Item>
						<HabitEntriesList habitId={habit.id} />
					</SplitRow.Item>
				</Link>
			</List.Item>
		</SplitRow.Root>
	);
};
