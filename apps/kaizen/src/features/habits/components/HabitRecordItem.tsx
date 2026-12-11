import { IconButton, type IconButtonProps, Typo } from "@kane-ui/react";
import dayjs from "dayjs";
import { type MouseEvent, useEffect, useState } from "react";
import type { HabitRecord } from "@/api/db.ts";
import { useHabitRecordCreate, useHabitRecordUpdate } from "@/features/habits/api/habits_records.api.ts";
import { useGlobalStore } from "@/stores/global.store.ts";

interface Props extends IconButtonProps {
	record: HabitRecord;
}
export const HabitRecordItem: React.FC<Props> = ({ record, ...rest }) => {
	const { selectedDate } = useGlobalStore();
	const isSelected = selectedDate === record.date;
	const [isCompleted, setIsCompleted] = useState(record.value >= record.target);

	const { habitMutate: habitRecordCreate } = useHabitRecordCreate();
	const { habitMutate: habitRecordUpdate } = useHabitRecordUpdate();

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
		// CREATE RECORD
		if (record.id.includes("normalize")) {
			habitRecordCreate({ value: 1, target: 1, date: record.date, habit_id: record.habit_id });
			return;
		}
		// UPDATE RECORD

		habitRecordUpdate({ id: record.id, data: { value: record.value === 1 ? 0 : 1 } });

		// if (!record) {
		// };
		// 	const nextCompletedState = !completed;
		// 	setCompleted(nextCompletedState);
		// 	if (habitRecord?.length) {
		// 		updateHabitRecord({
		// 			id: habitRecord[0].$id,
		// 			vars: { completed: nextCompletedState },
		// 		});
		// 		// toaster.create({ title: "Record already exist" });
		// 	} else {
		// 		createHabitRecord({
		// 			date: record.date,
		// 			habit_id: record.habit_id,
		// 			completed: nextCompletedState,
		// 			// id: habitRecord[0].$id,
		// 			// vars: { completed: nextCompletedState },
		// 		});
		// 		toaster.create({ title: "Record not found" });
		// 	}
		// 	console.log({ habitRecord });
	};

	return (
		<IconButton
			size={"md"}
			// width="50px"
			// minHeight="50px"
			// key={record.id}
			color={isCompleted ? "primary-text" : isSelected ? "text" : "subtext"}
			bg={isCompleted ? "primary" : isSelected ? "neutral-high" : "transparent"}
			_hover={{
				bg: isCompleted ? "primary-active" : isSelected ? "neutral-active" : "neutral-high",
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
