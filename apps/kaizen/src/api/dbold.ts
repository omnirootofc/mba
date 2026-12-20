import Dexie, { type EntityTable } from "dexie";

export interface System {
	id: string;
	title: string;
}

export type SystemCreate = Omit<System, "id">;

type Status = "active" | "paused" | "archived";

export interface Habit {
	id: string;
	title: string;
	target: string | number | boolean;
	kind: "toggle" | "numeric";
	unit: string;
	status: Status;
	system_id: string;
}

export type HabitCreate = Omit<Habit, "id">;

export interface HabitRecord {
	id: string;
	date: string;
	value: string | number | boolean;
	target: string | number | boolean;
	habit_id: string;
}

export type HabitRecordCreate = Omit<HabitRecord, "id">;

export interface Task {
	id: string;
	title: string;
	date?: string;
	time?: string;
	completed: boolean;
	status: Status;
	order: number;
}

export type TaskCreate = Omit<Task, "id" | "order">;
export type TaskUpdate = Partial<Omit<Task, "id">>;

// export interface Metric {
// 	id: string;
// 	title: string;
// 	target: string | number | boolean;
// 	system_id: string;
// }

// export type MetricCreate = Omit<Metric, "id">;

// export interface MetricRecord {
// 	id: string;
// 	title: string;
// 	date: string;
// 	value: string | number | boolean;
// 	target: string | number | boolean;
// 	completed: boolean;
// 	metric_id: string;
// }

class KaizenDB extends Dexie {
	systems!: EntityTable<System, "id">;
	habits!: EntityTable<Habit, "id">;
	habits_records!: EntityTable<HabitRecord, "id">;
	tasks!: EntityTable<Task, "id">;
	// metrics!: EntityTable<Metric, "id">;
	// metrics_records!: EntityTable<MetricRecord, "id">;

	constructor() {
		super("KaizenDB");

		this.version(1).stores({
			disciplines: "",
			// systems: "id, title",
			// habits: "id, title, target, kind, unit, status, system_id",
			// habits_records: "id,  date, value, target, kind, unit, habit_id, [habit_id+date]",
			// tasks: "id, title, date, time, completed, status, order",
		});
	}
}

export const db = new KaizenDB();
