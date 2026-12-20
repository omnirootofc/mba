import type { Selector } from "@signaldb/core";
import { useMutation, useQuery } from "@tanstack/react-query";
import { v7 } from "uuid";
import { client } from "@/api/api.ts";
import { type Discipline, db, type Task, type TaskCreate, type TaskUpdate } from "@/api/db.ts";

export interface UseTasksListOptions {
	disciplineId?: Discipline["id"] | null;
	// isCompleted?: boolean;
}

export const useTasksList = (options: UseTasksListOptions = {}) => {
	return useQuery<Task[]>({
		queryKey: ["tasks", "list", options],
		queryFn: async () => {
			const selector: Selector<Task> = {};

			if (options.disciplineId !== undefined) {
				if (options.disciplineId === null) {
					selector["disciplineId"] = { $exists: false };
				} else {
					selector["disciplineId"] = options.disciplineId;
				}
			}

			return db.tasks.find(selector).fetch();
		},
	});
};

export interface UseTaskOneOptions {
	taskId?: Task["id"];
}

export const useTaskOne = (options: UseTaskOneOptions = {}) => {
	return useQuery<Task | undefined>({
		queryKey: ["tasks", "one", options],
		queryFn: async () => {
			const selector: Selector<Task> = {};

			selector["id"] = options.taskId;

			return db.tasks.findOne(selector);
		},
	});
};

export const useTaskCreate = () => {
	return useMutation<Task, null, TaskCreate>({
		mutationFn: async (data) => {
			const newTask: Task = {
				id: v7(),
				...data,
			};
			db.tasks.insert(newTask);
			return newTask;
		},
		onSuccess: () => {
			client.invalidateQueries({ queryKey: ["tasks", "list"] });
		},
	});
};

export const useTaskUpdate = () => {
	return useMutation<any, null, TaskUpdate>({
		mutationFn: async (data) => {
			db.tasks.updateOne({ id: data.id }, { $set: { ...data } });
		},
		onSuccess: () => {
			client.invalidateQueries({ queryKey: ["tasks", "list"] });
			client.invalidateQueries({ queryKey: ["tasks", "one"] });
		},
	});
};

// export const useTaskCreate = createMutation<UseTaskCreateOptions, Task>()({
// 	name: "task",
// 	mutationKey: ["create"],
// 	mutationFn: async ({ task }) => {
// 		const firstTask = await db.tasks.orderBy("order").first();

// 		const nextOrder = firstTask ? firstTask.order - consts.orderStep : consts.orderStep;

// 		const newTask: Task = {
// 			id: v7(),
// 			order: nextOrder,
// 			...task,
// 		};
// 		await db.tasks.add(newTask);
// 		return newTask;
// 	},
//
// });

// export interface UseTaskUpdateOptions {
// 	taskId: Task["id"];
// 	task: TaskUpdate;
// }

// export const useTaskUpdate = createMutation<UseTaskUpdateOptions, any>()({
// 	name: "task",
// 	mutationKey: ["update"],
// 	mutationFn: async ({ taskId, task }) => {
// 		await db.tasks.update(taskId, task);
// 		return;
// 	},
// 	onSuccess: () => {
// 		client.invalidateQueries({ queryKey: ["get", "tasks"] });
// 		client.invalidateQueries({ queryKey: ["get", "task"] });
// 	},
// });

// export interface UseTaskReorderOptions {
// 	id: string;
// 	prevOrder: number | null;
// 	nextOrder: number | null;
// }

// export const useTaskReorder = createMutation<UseTaskReorderOptions, void>()({
// 	name: "task",
// 	mutationKey: ["reorder"],
// 	mutationFn: async ({ id, prevOrder, nextOrder }) => {
// 		let newOrder: number;

// 		if (prevOrder === null && nextOrder !== null) {
// 			// Бросили в самый верх
// 			newOrder = nextOrder - consts.orderStep;
// 		} else if (prevOrder !== null && nextOrder === null) {
// 			// Бросили в самый низ
// 			newOrder = prevOrder + consts.orderStep;
// 		} else if (prevOrder !== null && nextOrder !== null) {
// 			// Бросили между двумя задачами
// 			newOrder = (prevOrder + nextOrder) / 2;
// 		} else {
// 			newOrder = consts.orderStep;
// 		}

// 		await db.tasks.update(id, { order: newOrder });

// 		// Если зазор схлопнулся до опасного минимума — пересчитываем всю таблицу
// 		if (prevOrder !== null && nextOrder !== null && Math.abs(nextOrder - prevOrder) < 0.001) {
// 			await db.transaction("rw", db.tasks, async () => {
// 				const allTasks = await db.tasks.orderBy("order").toArray();
// 				await db.tasks.bulkPut(
// 					allTasks.map((t, index) => ({
// 						...t,
// 						order: (index + 1) * consts.orderStep,
// 					})),
// 				);
// 			});
// 		}
// 	},
// 	onSuccess: () => {
// 		client.invalidateQueries({ queryKey: ["get", "tasks"] });
// 	},
// });
