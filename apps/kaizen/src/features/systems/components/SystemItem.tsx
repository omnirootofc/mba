import { SplitRow } from "@kane-ui/react";
import { Link } from "@tanstack/react-router";
import type { System } from "@/api/db.ts";

interface SystemItemProps {
	system: System;
}
export const SystemItem = ({ system, ...rest }: SystemItemProps) => {
	return (
		<SplitRow.Root w={"100%"} asChild {...rest}>
			<Link to="/systems/$systemId" params={{ systemId: system.id }}>
				<SplitRow.Item>{system.title}</SplitRow.Item>
				<SplitRow.Item></SplitRow.Item>
			</Link>
		</SplitRow.Root>
	);
};

// export const SystemListItem = ({ system }: SystemItemProps) => {
// 	return (
// 		<List.Item asChild>
// 			<SystemItem system={system} />
// 		</List.Item>
// 	);
// };
