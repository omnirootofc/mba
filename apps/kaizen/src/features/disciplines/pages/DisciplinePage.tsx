import { Flex, IconButton, Section2 } from "@kane-ui/react";
import { IconEdit, IconTrash } from "@tabler/icons-react";
import { getRouteApi } from "@tanstack/react-router";
import { Fragment } from "react";
import { useDisciplineOne } from "@/features/disciplines/api/disciplines.api.ts";
import { HabitsSection } from "@/features/habits/components/HabitsSection.tsx";
import { TasksSection } from "@/features/tasks/components/TasksSection.tsx";

const route = getRouteApi("/discipline/$disciplineId");

export const DisciplinePage = () => {
	const { disciplineId } = route.useParams();
	const { data } = useDisciplineOne({ disciplineId });

	return (
		<Fragment>
			<Section2
				title={data?.name}
				actionsSlot={
					<Flex gap={"12px"}>
						<IconButton shape="pill">
							<IconTrash />
						</IconButton>

						<IconButton palette="primary" shape="pill">
							<IconEdit />
						</IconButton>
					</Flex>
				}
			/>
			<HabitsSection disciplineId={disciplineId} selector={{ disciplineId }} />
			<TasksSection options={{ disciplineId }} />
		</Fragment>
	);
};
