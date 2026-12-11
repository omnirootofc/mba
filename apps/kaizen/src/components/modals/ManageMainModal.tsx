import { Flex, List, Modal, Typo } from "@kane-ui/react";
import { IconFolder, IconSettings2 } from "@tabler/icons-react";
import { useModals } from "@/hooks/useModals.tsx";

export const ManageMainModal = () => {
	const manageMainModal = useModals("manage", "main");
	const systemsCreateModal = useModals("systems", "create");

	return (
		<Modal isOpen={manageMainModal.isOpen} onChange={manageMainModal.set} title="Manage Actions">
			<List.Root>
				<List.Item
					gap={"8px"}
					align={"center"}
					onClick={() => {
						manageMainModal.close();
						systemsCreateModal.open();
					}}
				>
					<Flex h={"100%"} p={"8px"} borderRadius={"12px"} color={"primary-text"} bg={"primary"}>
						<IconSettings2 />
					</Flex>
					<Flex h={"100%"} direction={"column"}>
						<Typo variant="headline">Create system</Typo>
						<Typo variant="text">Systems help you organize your routine, metrics, etc.</Typo>
					</Flex>
				</List.Item>
				<List.Item gap={"8px"} align={"center"}>
					<Flex h={"100%"} p={"8px"} borderRadius={"12px"} color={"primary-text"} bg={"primary"}>
						<IconFolder />
					</Flex>
					<Flex direction={"column"}>
						<Typo variant="headline">Create project</Typo>
						<Typo variant="text">Track progress in your projects with kanban</Typo>
					</Flex>
				</List.Item>
			</List.Root>
		</Modal>
	);
};
