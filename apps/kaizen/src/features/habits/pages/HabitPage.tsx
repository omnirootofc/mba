import { Button, Flex, List, Typo } from "@kane-ui/react";
import { IconEdit, IconTrash } from "@tabler/icons-react";
import { getRouteApi } from "@tanstack/react-router";
import { Fragment } from "react";
import { ActivityCalendar } from "@/components/ActivityCalendar.tsx";
import { useHabit, useHabitRemove } from "@/features/habits/api/habits.api.ts";
import { useHabitRecords, useHabitRecordUpsert } from "@/features/habits/api/habits_records.api.ts";
import { useSystem } from "@/features/systems/api/systems.api.ts";
import { SystemItem } from "@/features/systems/components/SystemItem.tsx";

const route = getRouteApi("/habits/$habitId");

export const HabitPage = () => {
	const { habitId } = route.useParams();
	// const navigate = route.useNavigate();

	const { habit } = useHabit({ id: habitId });
	const { habit_records } = useHabitRecords({ habit_id: habitId });
	// const { habitMutate: habitRecordCreate } = useHabitRecordCreate();
	const { habit_recordMutate: habitRecordUpsert } = useHabitRecordUpsert();

	const { system } = useSystem({ id: habit?.system_id! });
	const { habitMutate: removeHabit } = useHabitRemove();
	// const normalizedHabitRecords = normalizeHabitRecords(habit_records, 30, new Date(), habitId);
	const completedRecordDates = habit_records?.map((hr) => {
		if (hr.value >= hr.target) return hr.date;
		return undefined;
	});

	const onHabitRecordClick = (date: string) => {
		// if (!record) return;
		const isAlreadyChecked = completedRecordDates?.find((d) => d === date) ? true : false;
		const nextValue = isAlreadyChecked ? 0 : 1;

		habitRecordUpsert({ date, habit_id: habit?.id || "", data: { value: nextValue } });
	};

	const onDeleteHabitClick = () => {
		if (!habit) return;
		// const systemId = habit.system_id;
		removeHabit(
			{ id: habit?.id },
			{
				onSuccess: () => {
					// navigate({ to: "/systems/$systemId", params: { systemId } });
				},
			},
		);
	};

	return (
		<Fragment>
			{/* <Card> */}
			<Typo variant="title">{habit?.title}</Typo>
			<List.Root>
				{/* <List.Item></List.Item> */}
				<List.Item>
					<Typo>Target: {habit?.target}</Typo>
				</List.Item>
				<List.Item>
					<Typo>Kind: {habit?.kind}</Typo>
				</List.Item>
				{system && (
					<List.Item>
						<Typo>System:</Typo>
						<SystemItem system={system} />
					</List.Item>
				)}
				<List.Item>
					<Typo>Status: {habit?.status}</Typo>
				</List.Item>
			</List.Root>
			{/* </Card> */}
			{/* <Flex direction={"column"} gap={"4px"}>
			</Flex> */}
			<Flex w={"100%"} justify={"space-between"} gap={"8px"}>
				<Button w={"100%"} palette="neutral">
					<IconEdit />
					Edit
				</Button>
				<Button w={"100%"} palette="primary" onClick={onDeleteHabitClick}>
					<IconTrash />
					Delete
				</Button>
			</Flex>

			<Flex w={"100%"} h={"3px"} bg={"neutral"} borderRadius={"12px"}></Flex>
			<ActivityCalendar
				// @ts-expect-error fix type error
				markedDates={completedRecordDates || [""]}
				onDateClick={(date) => onHabitRecordClick(date)}
			/>
			{/* <Card>
				<Section.Root>
					<Section.Header>
						<Typo variant="headline">Activity</Typo>
					</Section.Header>
					<Section.Content>
						<SimpleGrid columns={7} gap={"4px"}>
							{normalizedHabitRecords.reverse()?.map((habitRecord) => {
								return <HabitRecordItem key={habitRecord.id} record={habitRecord} size="lg" />;
							})}
						</SimpleGrid>
						<Flex w={"100%"} gap={"4px"} flexWrap={"wrap"}>
						</Flex>
					</Section.Content>
				</Section.Root>
			</Card> */}
		</Fragment>
	);
};
