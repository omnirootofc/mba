// import dayjs from "dayjs";
// import type { HabitEntries } from "~/server/schema/habit.schema.ts";

import dayjs from "dayjs";
import type { HabitEntry } from "@/api/db.ts";
import { ddate } from "@/utils/ddate.ts";
import { generateUniqueId } from "@/utils/generateRandomId.tsx";

export const normalizeHabitRecords = (
	records: HabitEntry[] | undefined,
	length = 10,
	fromDate: null | string | Date = null,
	habitId: null | string = null,
) => {
	const map = new Map<string, HabitEntry>();
	const result: HabitEntry[] = [];

	records?.forEach((r) => {
		const key = dayjs(r.date).format("YYYY-MM-DD");
		map.set(key, r);
	});

	for (let i = 0; i < length; i++) {
		const date = fromDate ? dayjs(fromDate).subtract(i, "day") : dayjs().subtract(i, "day");
		const key = date.format("YYYY-MM-DD");

		const record = map.get(key);

		result.push(
			record ?? {
				id: `normalize-${generateUniqueId()}`,
				date: ddate.getDate(date),
				value: 0,
				target: 1,
				kind: "toggle",
				status: "active",
				habitId: habitId || "",
			},
		);
	}
	return result;
};

// export const normalizeEntries = (
//   records: HabitEntries,
//   length = 10,
//   fromDate: null | string = null,
// ): HabitEntries => {

//   // кладём все записи в map по дате (YYYY-MM-DD)

//   // чтобы слева старые, справа новые
//   return result.reverse();
// };
