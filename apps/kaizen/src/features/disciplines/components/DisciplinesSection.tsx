import { IconButton, Section2 } from "@kane-ui/react";
import { PlusIcon } from "@phosphor-icons/react";
import { useDisciplinesList } from "@/features/disciplines/api/disciplines.api.ts";
import { DisciplineItem } from "@/features/disciplines/components/DisciplineItem.tsx";
import { useModals } from "@/hooks/useModals.tsx";

export const DisciplinesSection = () => {
	const disciplinesCreateModal = useModals("disciplines", "create");
	const { data } = useDisciplinesList();
	return (
		<Section2
			title="Disciplines"
			description="Organize routines, tasks and metrics in one place"
			actionsSlot={
				<>
					<IconButton palette="primary" shape="pill" onClick={() => disciplinesCreateModal.open()}>
						<PlusIcon strokeWidth={5} weight="bold" />
					</IconButton>
				</>
			}
		>
			{data?.map((discilpine) => {
				return <DisciplineItem key={discilpine.id} discipline={discilpine} />;
			})}
		</Section2>
	);
};
