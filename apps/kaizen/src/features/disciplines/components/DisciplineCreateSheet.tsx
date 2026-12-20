import { Button, Flex, IconPicker, Input2, Sheet } from "@kane-ui/react";
import { useForm } from "@tanstack/react-form";
import { useDisciplineCreate } from "@/features/disciplines/api/disciplines.api.ts";
import { useModals } from "@/hooks/useModals.tsx";

export const DisciplineCreateSheet = () => {
	const disciplineCreateModal = useModals("disciplines", "create");
	const discilpineCreate = useDisciplineCreate();

	const form = useForm({
		defaultValues: { name: "", icon: "Question" },
		onSubmit: ({ value }) => {
			discilpineCreate.mutate(value, {
				onSuccess: () => {
					form.reset();
					disciplineCreateModal.close();
				},
			});
		},
	});

	return (
		<Sheet
			isOpen={disciplineCreateModal.isOpen}
			onChange={disciplineCreateModal.set}
			title="Create Discipline"
			negativeSlot={<Button onClick={() => disciplineCreateModal.close()}>Cancel</Button>}
			positiveSlot={
				<Button palette="primary" type="submit">
					Create
				</Button>
			}
			onSubmit={form.handleSubmit}
		>
			<Flex align={"center"} gap={"4px"}>
				<form.Field name="icon">
					{({ state, handleChange, handleBlur }) => {
						return (
							<IconPicker
								position="top"
								size="lg"
								value={state.value}
								onChange={handleChange}
								onBlur={handleBlur}
							/>
						);
					}}
				</form.Field>
				<form.Field name="name">
					{({ state, handleChange, handleBlur }) => {
						return (
							<Input2 placeholder="Name" value={state.value} onChange={handleChange} onBlur={handleBlur} />
						);
					}}
				</form.Field>
			</Flex>
		</Sheet>
	);
};
