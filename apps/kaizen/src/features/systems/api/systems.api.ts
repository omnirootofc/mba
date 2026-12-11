import { createMutation, createQuery } from "@kane-ui/utils";
import { v7 } from "uuid";
import { client } from "@/api/api.ts";
import { db, type System, type SystemCreate } from "@/api/db.ts";

export const useSystems = createQuery<any, System[]>()({
	name: "systems",
	queryKey: (params) => [params],
	queryFn: async () => {
		const data = await db.systems.toArray();
		return data;
	},
});

export const useSystem = createQuery<Pick<System, "id">, System>()({
	name: "system",
	queryKey: (params) => [params],
	queryFn: async ({ id }) => {
		const system = await db.systems.where("id").equals(id).first();
		if (!system) throw `system ${id} not found`;
		return system;
	},
});

export const useSystemCreate = createMutation<SystemCreate, System>()({
	name: "system",
	mutationKey: ["create"],
	mutationFn: async (params) => {
		const newSystem: System = {
			id: v7(),
			...params,
		};

		await db.systems.add(newSystem);
		return newSystem;
	},
	onSuccess: () => {
		client.invalidateQueries({ queryKey: ["get", "systems"] });
	},
});

export const useSystemRemove = createMutation<Pick<System, "id">, any>()({
	name: "system",
	mutationKey: ["remove"],
	mutationFn: async ({ id }) => {
		await db.systems.where("id").equals(id).delete();
	},
	onSuccess: () => {
		client.invalidateQueries({ queryKey: ["get", "systems"] });
	},
});
