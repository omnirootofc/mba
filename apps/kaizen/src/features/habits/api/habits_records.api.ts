import { createMutation, createQuery } from "@kane-ui/utils";
import { v7 } from "uuid";
import { client } from "@/api/api.ts";
import { db, type HabitRecord, type HabitRecordCreate } from "@/api/db.ts";

interface UseHabitRecordsOptions {
	habit_id?: string;
}

export const useHabitRecords = createQuery<UseHabitRecordsOptions, HabitRecord[]>()({
	name: "habit_records",
	queryKey: (params) => [params],
	queryFn: async ({ habit_id }) => {
		let habitRecords = await db.habits_records.toArray();
		if (habit_id) {
			habitRecords = habitRecords.filter((hr) => hr.habit_id === habit_id);
		}
		return habitRecords;
	},
});

export const useHabitRecordCreate = createMutation<HabitRecordCreate, HabitRecord>()({
	name: "habit",
	mutationKey: ["create"],
	mutationFn: async (params) => {
		const newRecord: HabitRecord = {
			id: v7(),
			...params,
		};
		await db.habits_records.add(newRecord);
		return newRecord;
	},
	onSuccess: () => {
		client.invalidateQueries({ queryKey: ["get", "habit_records"] });
	},
});

export const useHabitRecordUpdate = createMutation<{ id: string; data: Partial<HabitRecord> }, any>()({
	name: "habit",
	mutationKey: ["update"],
	mutationFn: async ({ id, data }) => {
		await db.habits_records.update(id, data);
		return null;
	},
	onSuccess: () => {
		client.invalidateQueries({ queryKey: ["get", "habit_records"] });
	},
});

interface UpsertHabitRecordParams {
	habit_id: string;
	date: string;
	data: Partial<Omit<HabitRecord, "id" | "habit_id" | "date">>;
}

export const useHabitRecordUpsert = createMutation<UpsertHabitRecordParams, null>()({
	name: "habit_record",
	mutationKey: ["upsert"],
	mutationFn: async ({ habit_id, date, data }) => {
		await db.transaction("rw", db.habits_records, db.habits, async () => {
			const existing = await db.habits_records
				.where("habit_id")
				.equals(habit_id)
				.and((record) => record.date === date)
				.first();

			if (existing) {
				await db.habits_records.update(existing.id, data);
				return;
			}

			const habit = await db.habits.get(habit_id);
			if (!habit) {
				throw new Error(`Habit ${habit_id} not found`);
			}

			await db.habits_records.add({
				id: crypto.randomUUID(),
				habit_id,
				date,
				value: data.value ?? false,
				target: data.target ?? habit.target,
			});
		});

		return null;
	},
	onSuccess: () => {
		client.invalidateQueries({ queryKey: ["get", "habit_records"] });
	},
});
