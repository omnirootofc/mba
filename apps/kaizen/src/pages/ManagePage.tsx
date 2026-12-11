import { Fab } from "@kane-ui/react";
import { IconPlus } from "@tabler/icons-react";
import { Fragment } from "react";
import { SystemsSection } from "@/features/systems/components/SystemsSection.tsx";
import { useModals } from "@/hooks/useModals.tsx";

export const ManagePage = () => {
	const { open } = useModals("manage", "main");

	return (
		<Fragment>
			<SystemsSection />

			<Fab.Root>
				<Fab.Item palette="primary" onClick={() => open()}>
					<IconPlus />
				</Fab.Item>
			</Fab.Root>
		</Fragment>
	);
};
