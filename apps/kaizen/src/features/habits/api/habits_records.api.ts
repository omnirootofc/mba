import { createMutation, createQuery } from "@kane-ui/utils";
import type { Selector } from "@signaldb/core";
import { client } from "@/api/api.ts";
import { db, type HabitEntry, type HabitEntryCreate } from "@/api/db.ts";

export type UseHabitRecordsOptions = Selector<HabitEntry>;

export const useHabitEntries = createQuery<UseHabitRecordsOptions, HabitEntry[]>()({
	name: "habit_records",
	queryKey: (params) => [params],
	queryFn: async (selector) => {
		return db.habitsEntries.find(selector).fetch();
	},
});

export type UseHabitRecordUpsertOptions = {
	selector: Selector<HabitEntry>;
	data: Partial<HabitEntryCreate> & { date: HabitEntry["date"] };
};

export const useHabitEntriesUpsert = createMutation<UseHabitRecordUpsertOptions, any>()({
	name: "habit_records",
	mutationFn: async ({ selector, data }) => {
		const habit = db.habits.findOne({ id: selector.habitId });
		if (!habit) return;

		if (db.habitsEntries.findOne(selector)) {
			db.habitsEntries.updateOne(selector, { $set: data });
		} else {
			db.habitsEntries.insert({
				disciplineId: habit?.disciplineId,
				habitId: habit?.id,
				kind: habit?.kind,
				status: habit?.status,
				target: habit?.target,
				...data,
			});
		}
		return true;
	},
	onSuccess: () => {
		client.invalidateQueries({ queryKey: ["get", "habit_records"] });
	},
});

// export const useHabitRecordCreate = createMutation<HabitRecordCreate, HabitRecord>()({
// 	name: "habit",
// 	mutationKey: ["create"],
// 	mutationFn: async (params) => {
// 		const newRecord: HabitRecord = {
// 			id: v7(),
// 			...params,
// 		};
// 		await db.habits_records.add(newRecord);
// 		return newRecord;
// 	},
// 	onSuccess: () => {
// 		client.invalidateQueries({ queryKey: ["get", "habit_records"] });
// 	},
// });

// export const useHabitRecordUpdate = createMutation<{ id: string; data: Partial<HabitRecord> }, any>()({
// 	name: "habit",
// 	mutationKey: ["update"],
// 	mutationFn: async ({ id, data }) => {
// 		await db.habits_records.update(id, data);
// 		return null;
// 	},
// 	onSuccess: () => {
// 		client.invalidateQueries({ queryKey: ["get", "habit_records"] });
// 	},
// });

// interface UpsertHabitRecordParams {
// 	habit_id: string;
// 	date: string;
// 	data: Partial<Omit<HabitRecord, "id" | "habit_id" | "date">>;
// }

// export const useHabitRecordUpsert = createMutation<UpsertHabitRecordParams, null>()({
// 	name: "habit_record",
// 	mutationKey: ["upsert"],
// 	mutationFn: async ({ habit_id, date, data }) => {
// 		await db.transaction("rw", db.habits_records, db.habits, async () => {
// 			const existing = await db.habits_records
// 				.where("habit_id")
// 				.equals(habit_id)
// 				.and((record) => record.date === date)
// 				.first();

// 			if (existing) {
// 				await db.habits_records.update(existing.id, data);
// 				return;
// 			}

// 			const habit = await db.habits.get(habit_id);
// 			if (!habit) {
// 				throw new Error(`Habit ${habit_id} not found`);
// 			}

// 			await db.habits_records.add({
// 				id: crypto.randomUUID(),
// 				habit_id,
// 				date,
// 				value: data.value ?? false,
// 				target: data.target ?? habit.target,
// 			});
// 		});

// 		return null;
// 	},
// 	onSuccess: () => {
// 		client.invalidateQueries({ queryKey: ["get", "habit_records"] });
// 	},
// });
