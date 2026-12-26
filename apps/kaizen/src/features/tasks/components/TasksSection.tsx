import { IconButton, Section2, type Section2Props } from "@kane-ui/react";
import { IconPlus } from "@tabler/icons-react";
import type { Discipline } from "@/api/db.ts";
import { type UseTasksListOptions, useTasksList } from "@/features/tasks/api/tasks.api.ts";
import { TaskItem } from "@/features/tasks/components/TaskItem.tsx";
import { useModals } from "@/hooks/useModals.tsx";

interface TasksSectionProps {
	disciplineId?: Discipline["id"];
	options?: UseTasksListOptions;
	sectionProps?: Section2Props;
}

export const TasksSection = ({ options, sectionProps }: TasksSectionProps) => {
	const tasksCreateModal = useModals("tasks", "create");

	const { data } = useTasksList(options);

	return (
		<Section2
			title="Tasks"
			actionsSlot={
				<>
					<IconButton
						shape="pill"
						palette="primary"
						onClick={() => tasksCreateModal.open({ disciplineId: options?.disciplineId })}
					>
						<IconPlus />
					</IconButton>
				</>
			}
			{...sectionProps}
		>
			{data?.map((task) => {
				return <TaskItem key={task.id} task={task} />;
			})}
		</Section2>
		// <Card>
		// 	<Section.Root>
		// 		<Section.Header>
		// 			<Section.Left direction={"column"} gap={"0px"}>
		// 				<Typo variant="headline">Tasks</Typo>
		// 			</Section.Left>
		// 			<Section.Right>

		// 			</Section.Right>
		// 		</Section.Header>
		// 		<Section.Content>
		// 			<TasksList options={options} />
		// 		</Section.Content>
		// 	</Section.Root>
		// </Card>
	);
};
