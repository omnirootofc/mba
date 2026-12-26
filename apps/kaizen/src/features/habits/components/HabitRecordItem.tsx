import { IconButton, type IconButtonProps, Typo } from "@kane-ui/react";
import dayjs from "dayjs";
import { type MouseEvent, useEffect, useState } from "react";
import type { HabitRecord } from "@/api/dbold";
import {
	useHabitEntriesUpsert,
	// useHabitRecordCreate,
	// useHabitRecordUpdate,
} from "@/features/habits/api/habits_records.api.ts";
import { useGlobalStore } from "@/stores/global.store.ts";

interface Props extends IconButtonProps {
	record: HabitRecord;
}
export const HabitRecordItem: React.FC<Props> = ({ record, ...rest }) => {
	const { selectedDate } = useGlobalStore();
	const isSelected = selectedDate === record.date;
	const [isCompleted, setIsCompleted] = useState(record.value >= record.target);

	// const { habitMutate: habitRecordCreate } = useHabitRecordCreate();
	// const { habitMutate: habitRecordUpdate } = useHabitRecordUpdate();
	const { habit_recordsMutate: upsertHabitEntry } = useHabitEntriesUpsert();

	useEffect(() => {
		setIsCompleted(record.value >= record.target);
	}, [record]);
	// const { data: habitRecord } = useGetHabitsRecords(
	// 	{
	// 		date: record.date,
	// 		habit_id: record.habit_id,
	// 	},
	// 	{ enabled: false },
	// );
	// const { mutate: createHabitRecord } = useCreateHabitRecord();
	// const { mutate: updateHabitRecord } = useUpdateHabitRecord();

	const onHabitRecordClick = (event: MouseEvent<HTMLButtonElement>) => {
		event.stopPropagation();
		event.preventDefault();
		upsertHabitEntry({
			selector: { id: record.id },
			data: {
				value: record.value === 1 ? 0 : 1,
				target: 1,
				date: record.date,
				// kind: record.
				habitId: record.habit_id,
			},
		});
		// // CREATE RECORD
		// // if (record.id.includes("normalize")) {
		// // 	habitRecordCreate({  });
		// // 	return;
		// // }
		// // UPDATE RECORD

		// habitRecordUpdate({ id: record.id, data: { value: record.value === 1 ? 0 : 1 } });
	};

	return (
		<IconButton
			size={"md"}
			// width="50px"
			// minHeight="50px"
			// key={record.id}
			color={isCompleted ? "primary-text" : isSelected ? "text" : "subtext"}
			bg={isCompleted ? "primary" : isSelected ? "neutral" : "transparent"}
			_hover={{
				bg: isCompleted ? "primary-active" : isSelected ? "neutral-active" : "neutral",
			}}
			justifyContent={"center"}
			alignItems={"center"}
			borderRadius={"15px"}
			onClick={onHabitRecordClick}
			{...rest}
		>
			<Typo>{dayjs(record.date).date()}</Typo>
		</IconButton>
	);
};
