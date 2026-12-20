import { type UseQueryOptions, useMutation, useQuery } from "@tanstack/react-query";
import { v7 } from "uuid";
import { client } from "@/api/api.ts";
import { type Discipline, type DisciplineCreate, db } from "@/api/db.ts";

export const useDisciplinesList = () => {
	return useQuery<Discipline[]>({
		queryKey: ["list", "discipline"],
		queryFn: async () => {
			return await db.disciplines.find().fetch();
		},
	});
};

interface UseDisciplineOneOptions {
	disciplineId: Discipline["id"];
}

export const useDisciplineOne = (
	options: UseDisciplineOneOptions,
	override?: Omit<UseQueryOptions<Discipline | undefined>, "queryKey" | "queryFn">,
) => {
	return useQuery<Discipline | undefined>({
		queryKey: ["one", "discipline", options],
		queryFn: async () => {
			return db.disciplines.findOne({ id: options.disciplineId });
		},
		...override,
	});
};

export const useDisciplineCreate = () => {
	return useMutation<Discipline, null, DisciplineCreate>({
		mutationFn: async (data) => {
			const newDiscipline: Discipline = {
				id: v7(),
				...data,
			};
			db.disciplines.insert(newDiscipline);
			return newDiscipline;
		},
		onSuccess: () => {
			client.invalidateQueries({ queryKey: ["list", "discipline"] });
		},
	});
};
