import { createMutation, createQuery } from "@kane-ui/utils";
import { v7 } from "uuid";
import { client } from "@/api/api.ts";
import { db, type Habit, type HabitCreate } from "@/api/db.ts";

export interface UseHabitsOptions {
	system_id?: string;
}

export const useHabits = createQuery<UseHabitsOptions, Habit[]>()({
	name: "habits",
	queryKey: (params) => [params],
	queryFn: async ({ system_id }) => {
		let habits = await db.habits.toArray();

		if (system_id) {
			habits = habits.filter((h) => h.system_id === system_id);
		}

		return habits;
	},
});

export const useHabit = createQuery<Pick<Habit, "id">, Habit>()({
	name: "habit",
	queryKey: (params) => [params],
	queryFn: async ({ id }) => {
		const system = await db.habits.where("id").equals(id).first();
		if (!system) throw `system ${id} not found`;
		return system;
	},
});

export const useHabitCreate = createMutation<HabitCreate, Habit>()({
	name: "habit",
	mutationKey: ["create"],
	mutationFn: async (params) => {
		const newHabit: Habit = {
			id: v7(),
			...params,
		};

		await db.habits.add(newHabit);
		return newHabit;
	},
	onSuccess: () => {
		client.invalidateQueries({ queryKey: ["get", "habits"] });
	},
});

export const useHabitRemove = createMutation<Pick<Habit, "id">, any>()({
	name: "habit",
	mutationKey: ["remove"],
	mutationFn: async ({ id }) => {
		await db.habits.where("id").equals(id).delete();
	},
	onSuccess: () => {
		client.invalidateQueries({ queryKey: ["get", "habits"] });
	},
});
