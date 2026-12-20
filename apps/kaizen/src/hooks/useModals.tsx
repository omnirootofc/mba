import { createModalsSystem } from "@kane-ui/utils";
import type { Discipline } from "@/api/db.ts";

interface UseModals {
	habits: {
		view: any;
		create: { system_id: string };
	};
	tasks: {
		create: { disciplineId?: Discipline["id"] };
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
		create: null as any as UseModals["tasks"]["create"],
	},
	habits: {
		view: null,
		create: null as any as UseModals["habits"]["create"],
	},
});
