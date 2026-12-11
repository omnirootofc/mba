import { Card, IconButton, Section, Typo } from "@kane-ui/react";
import { IconPlus } from "@tabler/icons-react";
import { SystemList } from "@/features/systems/components/SystemList.tsx";
import { useModals } from "@/hooks/useModals.tsx";

interface SystemsSectionProps {}

export const SystemsSection = (_options: SystemsSectionProps) => {
	const systemsCreateModal = useModals("systems", "create");

	return (
		<Card>
			<Section.Root>
				<Section.Header>
					<Section.HeaderLeft direction={"column"} gap={"0px"}>
						<Typo variant="headline">Systems</Typo>
						<Typo variant="subtext">Organize your routine, metrics, etc.</Typo>
					</Section.HeaderLeft>
					<Section.HeaderRight>
						<IconButton onClick={() => systemsCreateModal.open()}>
							<IconPlus />
						</IconButton>
					</Section.HeaderRight>
				</Section.Header>
				<Section.Content>
					<SystemList />
					{/* <List.Root>
						{systems?.map((habit) => {
							return <SystemItem key={habit.id} habit={habit} />;
						})}
					</List.Root> */}
				</Section.Content>
			</Section.Root>
		</Card>
	);
};
