import { Sheet } from "@kane-ui/react";
import { useDisciplineOne } from "@/features/disciplines/api/disciplines.api.ts";
import { DisciplineSelect } from "@/features/disciplines/components/DisciplineSelect.tsx";
import { useTaskOne, useTaskUpdate } from "@/features/tasks/api/tasks.api.ts";
import { useModals } from "@/hooks/useModals.tsx";

export const TaskViewModal = () => {
	const taskViewModal = useModals("tasks", "view");
	const { data: task } = useTaskOne({ taskId: taskViewModal.payload?.taskId });
	const { mutate: updateTask } = useTaskUpdate();
	const { data: discipline } = useDisciplineOne(
		{ disciplineId: task?.disciplineId! },
		{ enabled: !!task?.disciplineId },
	);

	return (
		<Sheet isOpen={taskViewModal.isOpen} onChange={taskViewModal.set} title={task?.name}>
			<DisciplineSelect
				value={discipline}
				onChange={(newDiscipline) => {
					updateTask({ id: task?.id, disciplineId: newDiscipline?.id });
				}}
			/>
			{/* <Flex></Flex> */}
		</Sheet>
	);
};
