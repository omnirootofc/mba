import { Card, IconButton, List, Section, Typo } from "@kane-ui/react";
import { IconEdit, IconPlus, IconTrash } from "@tabler/icons-react";
import { getRouteApi } from "@tanstack/react-router";
import { Fragment } from "react";
import { useHabits } from "@/features/habits/api/habits.api.ts";
import { HabitItem } from "@/features/habits/components/HabitItem.tsx";
import { useSystem, useSystemRemove } from "@/features/systems/api/systems.api.ts";
import { useModals } from "@/hooks/useModals.tsx";

const route = getRouteApi("/systems/$systemId");

export const SystemPage = () => {
	const { systemId } = route.useParams();
	const navigate = route.useNavigate();
	const habitCreateModal = useModals("habits", "create");

	const { system } = useSystem({ id: systemId });
	const { habits } = useHabits({ system_id: systemId });
	const { systemMutate: removeSystem } = useSystemRemove();

	const onRemoveSystemClick = () => {
		if (!system?.id) return;
		removeSystem(
			{ id: system.id },
			{
				onSuccess: () => {
					navigate({ to: "/manage" });
				},
			},
		);
	};

	return (
		<Fragment>
			<Card align={"center"}>
				<Section.Root>
					<Section.Header>
						<Section.HeaderLeft>
							<Typo variant="title">{system?.title}</Typo>
						</Section.HeaderLeft>
						<Section.HeaderRight>
							<IconButton onClick={onRemoveSystemClick}>
								<IconTrash />
							</IconButton>
							<IconButton>
								<IconEdit />
							</IconButton>
						</Section.HeaderRight>
					</Section.Header>
					{/* <Section.Content></Section.Content> */}
				</Section.Root>
			</Card>

			<Card>
				<Section.Root>
					<Section.Header>
						<Section.HeaderLeft>
							<Typo variant="headline">Habits</Typo>
						</Section.HeaderLeft>
						<Section.HeaderRight>
							<IconButton onClick={() => habitCreateModal.open({ system_id: systemId })}>
								<IconPlus />
							</IconButton>
						</Section.HeaderRight>
					</Section.Header>
					<Section.Content>
						<List.Root>
							{habits?.map((habit) => {
								return <HabitItem key={habit.id} habit={habit} />;
							})}
						</List.Root>
					</Section.Content>
				</Section.Root>
			</Card>
		</Fragment>
	);
};
