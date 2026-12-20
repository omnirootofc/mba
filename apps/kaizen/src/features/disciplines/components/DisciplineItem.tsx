import { Badge, Flex, IconPreview, List, SplitRow, Typo } from "@kane-ui/react";
import { IconListCheck } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import type { Discipline } from "@/api/db.ts";
import { useTasksList } from "@/features/tasks/api/tasks.api.ts";

export interface DisciplineItemProps {
	discipline: Discipline;
}

export const DisciplineItem = ({ discipline }: DisciplineItemProps) => {
	const { data: tasks } = useTasksList({ disciplineId: discipline.id });

	return (
		<List.Item asChild>
			<SplitRow.Root asChild>
				<Link to="/discipline/$disciplineId" params={{ disciplineId: discipline.id }}>
					<SplitRow.Item gap={"8px"}>
						<Flex p={"8px"} bg={"neutral"} borderRadius={"12px"}>
							<IconPreview name={discipline.icon} weight="bold" size={20} />
						</Flex>
						<Flex direction={"column"} gap={"4px"}>
							<Typo variant="headline">{discipline.name}</Typo>
							<Flex>
								<Badge>
									<IconListCheck />
									<Typo variant="subtext">{tasks?.length} tasks</Typo>
								</Badge>
							</Flex>
						</Flex>
					</SplitRow.Item>
					<SplitRow.Item></SplitRow.Item>
				</Link>
			</SplitRow.Root>
		</List.Item>
	);
};
