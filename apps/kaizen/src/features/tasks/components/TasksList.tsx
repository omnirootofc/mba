// import { List } from "@kane-ui/react";
// import { type UseTasksListOptions, useTaskReorder, useTasksList } from "@/features/tasks/api/tasks.api.ts";
// import { TaskItem } from "@/features/tasks/components/TaskItem.tsx";

// interface TasksListProps {
// 	options?: UseTasksListOptions;
// }

// export const TasksList = ({ options }: TasksListProps) => {
// 	const { tasks } = useTasksList(options);

// 	const { taskMutate: reorderTask } = useTaskReorder();

// 	return (
// 		<List.Root
// 			items={tasks}
// 			onReorder={({ moved, prev, next }) => {
// 				console.log({ moved, prev, next });

// 				reorderTask({
// 					id: moved.id,
// 					prevOrder: prev?.order ?? null,
// 					nextOrder: next?.order ?? null,
// 				});
// 			}}
// 		>
// 			{tasks?.map((task, index) => (
// 				<List.Item key={task.id} sortableId={task.id} index={index} asChild>
// 					<TaskItem task={task} />
// 				</List.Item>
// 			))}
// 		</List.Root>
// 	);
// };
