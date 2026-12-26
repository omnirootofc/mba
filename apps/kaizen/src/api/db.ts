import { Collection, DefaultDataAdapter } from "@signaldb/core";
import createLocalStorageAdapter from "@signaldb/localstorage";

type Status = "active" | "archived";

export interface Discipline {
	id: string;
	icon: string;
	name: string;
}

export type DisciplineCreate = Omit<Discipline, "id">;

export interface Task {
	id: string;
	name: string;
	completed: boolean;
	status: Status;
	disciplineId?: Discipline["id"];
}

export type TaskCreate = Omit<Task, "id">;
export type TaskUpdate = Partial<Task>;

export interface Habit {
	id: string;
	name: string;
	target?: number;
	kind: "toggle" | "numeric";
	unit: string;
	status: Status;
	disciplineId?: Discipline["id"];
}

export type HabitCreate = Omit<Habit, "id">;
export type HabitUpdate = Partial<Habit>;

export interface HabitEntry {
	id: string;
	value?: number;
	target?: number;
	kind: "toggle" | "numeric";
	habitId: Habit["id"];
	date: string;
	status: Status;
	disciplineId?: Discipline["id"];
}

export type HabitEntryCreate = Omit<HabitEntry, "id">;
export type HabitEntryUpdate = Partial<HabitEntry>;

const DBAdapter = new DefaultDataAdapter({
	storage: (name) => createLocalStorageAdapter(name, { databaseName: "KaizenDB" }),
	// storage: createIndexedDBAdapter({
	// 	version: 1,
	// 	databaseName: "KaizenDB",
	// 	schema: {
	// 		disciplines: ["id", "icon", "name"],
	// 		tasks: ["id", "name", "completed", "status", "disciplineId"],
	// 		habits: ["id", "name", "target", "kind", "unit", "status", "disciplineId"],
	// 		habitsEntries: ["id", "value", "target", "kind", "date", "habitId", "status", "disciplineId"],
	// 	},
	// 	onUpgrade: async (database, transaction, oldVersion, newVersion) => {
	// 		console.log("@db", database, transaction, oldVersion, newVersion);
	// 	},
	// }),
});

const disciplines = new Collection<Discipline>("disciplines", DBAdapter);
const tasks = new Collection<Task>("tasks", DBAdapter);
const habits = new Collection<Habit>("habits", DBAdapter);
const habitsEntries = new Collection<HabitEntry>("habitsEntries", DBAdapter);

await disciplines.ready();
await tasks.ready();

export const db = {
	disciplines,
	tasks,
	habits,
	habitsEntries,
};

// indexedDB.deleteDatabase("KaizenDB")
