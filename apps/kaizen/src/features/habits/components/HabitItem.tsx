import { Badge, List, SplitRow, Typo } from "@kane-ui/react";
import { Link } from "@tanstack/react-router";
import type { Habit } from "@/api/db.ts";
import { useHabitRecords } from "@/features/habits/api/habits_records.api.ts";
import { HabitRecordItem } from "@/features/habits/components/HabitRecordItem.tsx";
import { useSystem } from "@/features/systems/api/systems.api.ts";
import { normalizeHabitRecords } from "@/utils/normalizeHabitRecords.ts";

interface HabitItemProps {
	habit: Habit;
}
export const HabitItem = ({ habit }: HabitItemProps) => {
	const { habit_records } = useHabitRecords({ habit_id: habit.id });
	const { system } = useSystem({ id: habit.system_id });

	const normalizedHabitRecords = normalizeHabitRecords(habit_records, 5, new Date(), habit.id);

	return (
		<SplitRow.Root
			w={"100%"}
			// transition={"background-color 180ms"}

			asChild
		>
			<List.Item asChild>
				<Link to="/habits/$habitId" params={{ habitId: habit.id }}>
					<SplitRow.Item direction={"column"} align={"start"}>
						<Typo>{habit.title}</Typo>
						{system && (
							// <SystemItem system={system} />
							<Badge bg={{ base: "neutral-high", _hover: "neutral-high-active" }} asChild>
								<Link to="/systems/$systemId" params={{ systemId: system.id }}>
									{system?.title}
								</Link>
							</Badge>
							// <Flex bg={"neutral-high"} p={"4px 8px"} borderRadius={"12px"}>
							// </Flex>
						)}
					</SplitRow.Item>
					<SplitRow.Item>
						{normalizedHabitRecords?.reverse()?.map((habitRecord) => {
							return <HabitRecordItem key={habitRecord.id} record={habitRecord} />;
						})}
					</SplitRow.Item>
				</Link>
			</List.Item>
		</SplitRow.Root>
	);
};
