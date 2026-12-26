import { createMutation, createQuery } from "@kane-ui/utils";
import type { Selector } from "@signaldb/core";
import { v7 } from "uuid";
import { client } from "@/api/api.ts";
import { db, type Habit, type HabitCreate } from "@/api/db.ts";

export type UseHabitsOptions = Selector<Habit>;

export const useHabits = createQuery<UseHabitsOptions, Habit[]>()({
	name: "habits",
	queryKey: (params) => [params],
	queryFn: async (selector) => {
		return db.habits.find(selector).fetch();
	},
});

export type UseHabitOptions = Selector<Habit>;

export const useHabit = createQuery<UseHabitOptions, Habit | undefined>()({
	name: "habit",
	queryKey: (params) => [params],
	queryFn: async (selector) => {
		return db.habits.findOne(selector);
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

		db.habits.insert(newHabit);
		return newHabit;
	},
	onSuccess: () => {
		client.invalidateQueries({ queryKey: ["get", "habits"] });
	},
});

export type UseHabitRemoveOptions = Selector<Habit>;

export const useHabitRemove = createMutation<UseHabitRemoveOptions, any>()({
	name: "habit",
	mutationKey: ["remove"],
	mutationFn: async (selector) => {
		db.habits.removeOne(selector);
		return true;
	},
	onSuccess: () => {
		client.invalidateQueries({ queryKey: ["get", "habits"] });
	},
});
