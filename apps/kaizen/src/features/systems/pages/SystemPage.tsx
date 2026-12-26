import { Card, IconButton, List, Section, Typo } from "@kane-ui/react";
import { IconEdit, IconPlus, IconTrash } from "@tabler/icons-react";
import { getRouteApi } from "@tanstack/react-router";
import { Fragment } from "react";
import { useHabits } from "@/features/habits/api/habits.api.ts";
import { HabitItem } from "@/features/habits/components/HabitItem.tsx";
import { useSystem, useSystemRemove } from "@/features/systems/api/systems.api.ts";
import { useModals } from "@/hooks/useModals.tsx";

// @ts-expect-error
const route = getRouteApi("/do/$systemId");

export const SystemPage = () => {
	const { systemId } = route.useParams();
	const navigate = route.useNavigate();
	const habitCreateModal = useModals("habits", "create");

	const { system } = useSystem({ id: systemId });
	const { habits } = useHabits({ disciplineId: systemId });
	const { systemMutate: removeSystem } = useSystemRemove();

	const onRemoveSystemClick = () => {
		if (!system?.id) return;
		removeSystem(
			{ id: system.id },
			{
				onSuccess: () => {
					navigate({ to: "/dojo" });
				},
			},
		);
	};

	return (
		<Fragment>
			<Card align={"center"}>
				<Section.Root>
					<Section.Header>
						<Section.Left>
							<Typo variant="title">{system?.title}</Typo>
						</Section.Left>
						<Section.Right>
							<IconButton onClick={onRemoveSystemClick}>
								<IconTrash />
							</IconButton>
							<IconButton>
								<IconEdit />
							</IconButton>
						</Section.Right>
					</Section.Header>
					{/* <Section.Content></Section.Content> */}
				</Section.Root>
			</Card>

			<Card>
				<Section.Root>
					<Section.Header>
						<Section.Left>
							<Typo variant="headline">Habits</Typo>
						</Section.Left>
						<Section.Right>
							<IconButton onClick={() => habitCreateModal.open({ disciplineId: systemId })}>
								<IconPlus />
							</IconButton>
						</Section.Right>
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
