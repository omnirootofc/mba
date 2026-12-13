import { Card, IconButton, Section, Typo } from "@kane-ui/react";
import { IconPlus } from "@tabler/icons-react";
import type { UseTasksListOptions } from "@/features/tasks/api/tasks.api.ts";
import { TasksList } from "@/features/tasks/components/TasksList.tsx";
import { useModals } from "@/hooks/useModals.tsx";

interface TasksSectionProps {
	options?: UseTasksListOptions;
}

export const TasksSection = ({ options }: TasksSectionProps) => {
	const tasksCreateModal = useModals("tasks", "create");

	return (
		<Card>
			<Section.Root>
				<Section.Header>
					<Section.HeaderLeft direction={"column"} gap={"0px"}>
						<Typo variant="headline">Tasks</Typo>
					</Section.HeaderLeft>
					<Section.HeaderRight>
						<IconButton onClick={() => tasksCreateModal.open()}>
							<IconPlus />
						</IconButton>
					</Section.HeaderRight>
				</Section.Header>
				<Section.Content>
					<TasksList options={options} />
				</Section.Content>
			</Section.Root>
		</Card>
	);
};
