import { Card, IconButton, List, Section, Typo } from "@kane-ui/react";
import { IconPlus } from "@tabler/icons-react";
import { type UseHabitsOptions, useHabits } from "@/features/habits/api/habits.api.ts";
import { HabitItem } from "@/features/habits/components/HabitItem.tsx";
import { useModals } from "@/hooks/useModals.tsx";

interface HabitsSectionProps extends UseHabitsOptions {}

export const HabitsSection = (options: HabitsSectionProps) => {
	const habitCreateModal = useModals("habits", "create");
	const { habits } = useHabits(options);

	return (
		<Card>
			<Section.Root>
				<Section.Header>
					<Section.Left>
						<Typo variant="headline">Habits</Typo>
					</Section.Left>
					<Section.Right>
						<IconButton onClick={() => habitCreateModal.open({ system_id: options.system_id || "" })}>
							<IconPlus />
						</IconButton>
					</Section.Right>
				</Section.Header>
				<Section.Content>
					<List.Root>
						{habits?.map((habit) => {
							return <HabitItem key={habit.id} habit={habit} />;
						})}
					</List.Root>
				</Section.Content>
			</Section.Root>
		</Card>
	);
};
