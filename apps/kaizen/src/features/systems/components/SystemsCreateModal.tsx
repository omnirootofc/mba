import { Button, Input, Modal } from "@kane-ui/react";
import { useForm } from "@tanstack/react-form";
import type { SystemCreate } from "@/api/db.ts";
import { useSystemCreate } from "@/features/systems/api/systems.api.ts";
import { useModals } from "@/hooks/useModals.tsx";

export const SystemsCreateModal = () => {
	const { systemMutate: createSystem } = useSystemCreate();
	const systemsCreateModal = useModals("systems", "create");
	const form = useForm({
		defaultValues: { title: "" } as SystemCreate,
		onSubmit: ({ value, formApi }) => {
			createSystem(value, {
				onSuccess: () => {
					formApi.reset();
					systemsCreateModal.close();
				},
			});
		},
	});

	return (
		<Modal
			isOpen={systemsCreateModal.isOpen}
			onChange={systemsCreateModal.set}
			title="Create system"
			onSubmit={form.handleSubmit}
			negativeSlot={<Button onClick={() => systemsCreateModal.close()}>Cancel</Button>}
			positiveSlot={
				<Button type="submit" palette="primary">
					Create
				</Button>
			}
		>
			<form.Field name="title">
				{({ state, handleChange, handleBlur }) => (
					<Input value={state.value} onChange={(e) => handleChange(e.target.value)} onBlur={handleBlur} />
				)}
			</form.Field>
		</Modal>
	);
};
