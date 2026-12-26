import { createModalsSystem } from "@kane-ui/utils";
import type { Discipline } from "@/api/db.ts";

interface UseModals {
	habits: {
		view: any;
		create: { disciplineId: Discipline["id"] | null | undefined };
	};
	tasks: {
		view: { taskId: string };
		create: { disciplineId: Discipline["id"] | null | undefined };
	};
}

export const useModals = createModalsSystem({
	global: {
		date_select: null as any,
	},
	manage: {
		main: null as any,
	},
	systems: {
		view: null,
		create: null,
	},
	disciplines: {
		view: null,
		create: null,
	},
	tasks: {
		view: null as any as UseModals["tasks"]["view"],
		create: null as any as UseModals["tasks"]["create"],
	},
	habits: {
		view: null,
		create: null as any as UseModals["habits"]["create"],
	},
});
