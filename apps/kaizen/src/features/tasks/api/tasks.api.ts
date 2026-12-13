import { createMutation, createQuery } from "@kane-ui/utils";
import { v7 } from "uuid";
import { client } from "@/api/api.ts";
import { db, type Task, type TaskCreate, type TaskUpdate } from "@/api/db.ts";
import { consts } from "@/consts/global.consts.ts";

export interface UseTasksListOptions {
	isCompleted?: boolean;
}

export const useTasksList = createQuery<UseTasksListOptions, Task[]>()({
	name: "tasks",
	queryKey: (params) => ["list", params],
	queryFn: async ({ isCompleted }) => {
		let collection = await db.tasks.orderBy("order");

		if (isCompleted !== undefined) {
			collection = collection.filter((d) => d.completed === isCompleted);
		}

		return collection.toArray();
	},
});

export interface UseTaskCreateOptions {
	task: TaskCreate;
}

export const useTaskCreate = createMutation<UseTaskCreateOptions, Task>()({
	name: "task",
	mutationKey: ["create"],
	mutationFn: async ({ task }) => {
		const firstTask = await db.tasks.orderBy("order").first();

		const nextOrder = firstTask ? firstTask.order - consts.orderStep : consts.orderStep;

		const newTask: Task = {
			id: v7(),
			order: nextOrder,
			...task,
		};
		await db.tasks.add(newTask);
		return newTask;
	},
	onSuccess: () => {
		client.invalidateQueries({ queryKey: ["get", "tasks"] });
	},
});

export interface UseTaskUpdateOptions {
	taskId: Task["id"];
	task: TaskUpdate;
}

export const useTaskUpdate = createMutation<UseTaskUpdateOptions, any>()({
	name: "task",
	mutationKey: ["update"],
	mutationFn: async ({ taskId, task }) => {
		await db.tasks.update(taskId, task);
		return;
	},
	onSuccess: () => {
		client.invalidateQueries({ queryKey: ["get", "tasks"] });
		client.invalidateQueries({ queryKey: ["get", "task"] });
	},
});

export interface UseTaskReorderOptions {
	id: string;
	prevOrder: number | null;
	nextOrder: number | null;
}

export const useTaskReorder = createMutation<UseTaskReorderOptions, void>()({
	name: "task",
	mutationKey: ["reorder"],
	mutationFn: async ({ id, prevOrder, nextOrder }) => {
		let newOrder: number;

		if (prevOrder === null && nextOrder !== null) {
			// Бросили в самый верх
			newOrder = nextOrder - consts.orderStep;
		} else if (prevOrder !== null && nextOrder === null) {
			// Бросили в самый низ
			newOrder = prevOrder + consts.orderStep;
		} else if (prevOrder !== null && nextOrder !== null) {
			// Бросили между двумя задачами
			newOrder = (prevOrder + nextOrder) / 2;
		} else {
			newOrder = consts.orderStep;
		}

		await db.tasks.update(id, { order: newOrder });

		// Если зазор схлопнулся до опасного минимума — пересчитываем всю таблицу
		if (prevOrder !== null && nextOrder !== null && Math.abs(nextOrder - prevOrder) < 0.001) {
			await db.transaction("rw", db.tasks, async () => {
				const allTasks = await db.tasks.orderBy("order").toArray();
				await db.tasks.bulkPut(
					allTasks.map((t, index) => ({
						...t,
						order: (index + 1) * consts.orderStep,
					})),
				);
			});
		}
	},
	onSuccess: () => {
		client.invalidateQueries({ queryKey: ["get", "tasks"] });
	},
});
