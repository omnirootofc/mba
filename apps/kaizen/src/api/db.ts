import { Collection, DefaultDataAdapter } from "@signaldb/core";
import createIndexedDBAdapter from "@signaldb/indexeddb";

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

const DBAdapter = new DefaultDataAdapter({
	storage: createIndexedDBAdapter({
		version: 1,
		databaseName: "KaizenDB",
		schema: {
			disciplines: ["id", "icon", "name"],
			tasks: ["id", "name", "completed", "status", "disciplineId"],
		},
	}),
});

const disciplines = new Collection<Discipline>("disciplines", DBAdapter);
const tasks = new Collection<Task>("tasks", DBAdapter);

await disciplines.ready();
await tasks.ready();

export const db = {
	disciplines,
	tasks,
};

// indexedDB.deleteDatabase("KaizenDB")
