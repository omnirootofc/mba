import { Checkbox, SplitRow, Typo } from "@kane-ui/react";
import type { Task } from "@/api/db.ts";
import { useTaskUpdate } from "@/features/tasks/api/tasks.api.ts";

interface TaskItemProps {
	task: Task;
}

export const TaskItem = ({ task, ...rest }: TaskItemProps) => {
	const { taskMutate: updateTask } = useTaskUpdate();

	const onTaskToggle = (completed: boolean) => {
		console.log({ completed });

		updateTask({ taskId: task.id, task: { completed: completed } });
	};

	return (
		<SplitRow.Root {...rest}>
			<SplitRow.Item>
				<Typo>{task.title}</Typo>
			</SplitRow.Item>
			<SplitRow.Item>
				<Checkbox value={task.completed} onChange={onTaskToggle} />
			</SplitRow.Item>
		</SplitRow.Root>
	);
};
