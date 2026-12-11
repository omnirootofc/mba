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
