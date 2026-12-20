import { Checkbox, List, SplitRow, Typo } from "@kane-ui/react";
import type { Task } from "@/api/db.ts";
import { useDisciplineOne } from "@/features/disciplines/api/disciplines.api.ts";
import { DisciplineBadge } from "@/features/disciplines/components/DisciplineBadge.tsx";
import { useTaskUpdate } from "@/features/tasks/api/tasks.api.ts";
import { useModals } from "@/hooks/useModals.tsx";

interface TaskItemProps {
	task: Task;
}

export const TaskItem = ({ task }: TaskItemProps) => {
	const { mutate: updateTask } = useTaskUpdate();
	const taskViewModal = useModals("tasks", "view");
	const { data: discipline } = useDisciplineOne(
		{ disciplineId: task.disciplineId! },
		{ enabled: !!task.disciplineId },
	);

	const onTaskToggle = (completed: boolean) => {
		console.log({ completed });

		updateTask({ id: task.id, completed });
	};

	return (
		<List.Item asChild>
			<SplitRow.Root onClick={() => taskViewModal.open({ taskId: task.id })}>
				<SplitRow.Item align={"start"} direction={"column"} gap={"4px"}>
					<Typo variant="headline">{task.name}</Typo>
					{discipline && <DisciplineBadge discipline={discipline} />}
				</SplitRow.Item>
				<SplitRow.Item>
					<Checkbox value={task.completed} onChange={onTaskToggle} />
				</SplitRow.Item>
			</SplitRow.Root>
		</List.Item>
	);
};
