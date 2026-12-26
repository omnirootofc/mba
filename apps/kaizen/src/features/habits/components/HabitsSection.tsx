import { IconButton, Section2 } from "@kane-ui/react";
import { IconPlus } from "@tabler/icons-react";
import type { Discipline } from "@/api/db.ts";
import { type UseHabitsOptions, useHabits } from "@/features/habits/api/habits.api.ts";
import { HabitItem } from "@/features/habits/components/HabitItem.tsx";
import { useModals } from "@/hooks/useModals.tsx";

interface HabitsSectionProps {
	disciplineId?: Discipline["id"];
	selector?: UseHabitsOptions;
}

export const HabitsSection = ({ disciplineId, selector }: HabitsSectionProps) => {
	const habitCreateModal = useModals("habits", "create");
	const { habits } = useHabits(selector);

	return (
		<Section2
			title="Habits"
			actionsSlot={
				<>
					<IconButton shape="pill" palette="primary" onClick={() => habitCreateModal.open({ disciplineId })}>
						<IconPlus />
					</IconButton>
				</>
			}
		>
			{habits?.map((habit) => {
				return <HabitItem key={habit.id} habit={habit} />;
			})}
		</Section2>
	);
};

<HabitsSection />;
