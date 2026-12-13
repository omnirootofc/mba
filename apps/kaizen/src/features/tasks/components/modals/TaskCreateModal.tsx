import { Button, Input, Sheet } from "@kane-ui/react";
import { useForm } from "@tanstack/react-form";
import type { TaskCreate } from "@/api/db.ts";
import { useTaskCreate } from "@/features/tasks/api/tasks.api.ts";
import { useModals } from "@/hooks/useModals.tsx";

export const TaskCreateModal = () => {
	const taskCreateModal = useModals("tasks", "create");

	const { taskMutate: createTask } = useTaskCreate();

	const form = useForm({
		defaultValues: { title: "", completed: false, status: "active" } as TaskCreate,
		onSubmit: ({ value }) => {
			createTask(
				{ task: value },
				{
					onSuccess: () => {
						form.reset();
						taskCreateModal.close();
					},
				},
			);
		},
	});

	return (
		<Sheet
			isOpen={taskCreateModal.isOpen}
			onChange={taskCreateModal.set}
			title="Create task"
			onSubmit={form.handleSubmit}
			positiveSlot={
				<Button palette="primary" type="submit">
					Create
				</Button>
			}
		>
			<form.Field name="title">
				{({ state, handleChange, handleBlur }) => {
					return (
						<Input value={state.value} onChange={(e) => handleChange(e.target.value)} onBlur={handleBlur} />
					);
				}}
			</form.Field>
		</Sheet>
	);
};
