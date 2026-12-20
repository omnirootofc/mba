import { Button, Input2, Sheet } from "@kane-ui/react";
import { useForm } from "@tanstack/react-form";
import type { TaskCreate } from "@/api/db.ts";
import { useDisciplineOne } from "@/features/disciplines/api/disciplines.api.ts";
import { DisciplineBadge } from "@/features/disciplines/components/DisciplineBadge.tsx";
import { useTaskCreate } from "@/features/tasks/api/tasks.api.ts";
import { useModals } from "@/hooks/useModals.tsx";

export const TaskCreateModal = () => {
	const taskCreateModal = useModals("tasks", "create");
	const { data: discipline } = useDisciplineOne(
		{ disciplineId: taskCreateModal.payload?.disciplineId! },
		{ enabled: !!taskCreateModal.payload?.disciplineId },
	);

	const { mutate: createTask } = useTaskCreate();

	const form = useForm({
		defaultValues: {
			name: "",
			completed: false,
			status: "active",
			disciplineId: discipline?.id,
		} as TaskCreate,
		onSubmit: ({ value }) => {
			createTask(
				{ ...value },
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
			negativeSlot={<Button onClick={() => taskCreateModal.close()}>Cancel</Button>}
			positiveSlot={
				<Button palette="primary" type="submit">
					Create
				</Button>
			}
		>
			<form.Field name="name">
				{({ state, handleChange, handleBlur }) => {
					return (
						<Input2 placeholder="Name" value={state.value} onChange={handleChange} onBlur={handleBlur} />
					);
				}}
			</form.Field>
			{discipline && <DisciplineBadge discipline={discipline} />}
		</Sheet>
	);
};
