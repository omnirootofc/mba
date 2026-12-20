import { Checkbox, List, SplitRow, Typo } from "@kane-ui/react";
import type { Task } from "@/api/db.ts";
import { useTaskUpdate } from "@/features/tasks/api/tasks.api.ts";

interface TaskItemProps {
	task: Task;
}

export const TaskItem = ({ task, ...rest }: TaskItemProps) => {
	const { mutate: updateTask } = useTaskUpdate();

	const onTaskToggle = (completed: boolean) => {
		console.log({ completed });

		updateTask({ id: task.id, completed });
	};

	return (
		<List.Item asChild>
			<SplitRow.Root>
				<SplitRow.Item>
					<Typo variant="headline">{task.name}</Typo>
				</SplitRow.Item>
				<SplitRow.Item>
					<Checkbox value={task.completed} onChange={onTaskToggle} />
				</SplitRow.Item>
			</SplitRow.Root>
		</List.Item>
	);
};
