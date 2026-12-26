import { Button, Flex, Input2, Sheet, Typo } from "@kane-ui/react";
import { useForm } from "@tanstack/react-form";
import { Fragment } from "react/jsx-runtime";
import type { HabitCreate } from "@/api/db.ts";
import { useHabitCreate } from "@/features/habits/api/habits.api.ts";
import { useModals } from "@/hooks/useModals.tsx";

export const HabitsCreateModal = () => {
	const { habitMutate: createHabit } = useHabitCreate();
	const habitsCreateModal = useModals("habits", "create");
	const form = useForm({
		defaultValues: {
			name: "",
			kind: "toggle",
			status: "active",
			unit: "",
			target: 1,
			disciplineId: habitsCreateModal.payload?.disciplineId,
		} as HabitCreate,
		onSubmit: ({ value, formApi }) => {
			createHabit(value, {
				onSuccess: () => {
					formApi.reset();
					habitsCreateModal.close();
				},
			});
		},
	});

	return (
		<Sheet
			isOpen={habitsCreateModal.isOpen}
			onChange={habitsCreateModal.set}
			title="Create habit"
			onSubmit={form.handleSubmit}
			negativeSlot={<Button onClick={() => habitsCreateModal.close()}>Cancel</Button>}
			positiveSlot={
				<Button type="submit" palette="primary">
					Create
				</Button>
			}
		>
			<form.Field name="name">
				{({ state, handleChange, handleBlur }) => (
					<Input2 placeholder="Title" value={state.value} onChange={handleChange} onBlur={handleBlur} />
				)}
			</form.Field>
			<form.Field name="kind">
				{({ state, handleChange, handleBlur }) => {
					return (
						<Flex w={"100%"} justify={"space-between"} align={"center"} gap={"8px"} onBlur={handleBlur}>
							<Typo size="subtext" color={"subtext"}>
								Kind
							</Typo>
							<Button
								w={"100%"}
								palette={state.value === "toggle" ? "primary" : "neutral"}
								onClick={() => handleChange("toggle")}
							>
								Toggle
							</Button>
						</Flex>
					);
				}}
			</form.Field>
			<form.Subscribe selector={(s) => s.values.kind}>
				{(kind) => {
					if (kind === "numeric") {
						return (
							<Fragment>
								<form.Field name="target">
									{({ state, handleChange, handleBlur }) => {
										if (typeof state.value === "boolean") return;
										return (
											<Input2
												placeholder="Target"
												value={state.value}
												onChange={(v) => handleChange(Number(v))}
												onBlur={handleBlur}
											/>
										);
									}}
								</form.Field>
								<form.Field name="unit">
									{({ state, handleChange, handleBlur }) => {
										if (typeof state.value === "boolean") return;
										return (
											<Input2
												placeholder="Unit"
												value={state.value}
												onChange={handleChange}
												onBlur={handleBlur}
											/>
										);
									}}
								</form.Field>
							</Fragment>
						);
					}
				}}
			</form.Subscribe>

			<form.Field name="disciplineId">
				{({ state, handleChange, handleBlur }) => (
					<Input2
						placeholder="disciplineId"
						value={state.value}
						onChange={handleChange}
						onBlur={handleBlur}
					/>
				)}
			</form.Field>
		</Sheet>
	);
};
