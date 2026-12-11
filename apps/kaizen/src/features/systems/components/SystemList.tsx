import { Flex, List } from "@kane-ui/react";
import { useSystems } from "@/features/systems/api/systems.api.ts";
import { SystemItem } from "@/features/systems/components/SystemItem.tsx";

interface SystemListProps {}

export const SystemList = (options: SystemListProps) => {
	const { systems } = useSystems(options);
	return (
		<Flex w={"100%"}>
			<List.Root>
				{systems?.map((system) => {
					return (
						<List.Item key={system.id} asChild>
							<SystemItem system={system} />
						</List.Item>
					);
				})}
			</List.Root>
		</Flex>
	);
};
