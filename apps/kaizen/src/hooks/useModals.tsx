import { createModalsSystem } from "@kane-ui/utils";

interface UseModals {
	habits: {
		view: any;
		create: { system_id: string };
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
	tasks: {
		create: null as any,
	},
	habits: {
		view: null,
		create: null as any as UseModals["habits"]["create"],
	},
});
