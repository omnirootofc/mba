import { Fragment } from "react";
import { DisciplinesSection } from "@/features/disciplines/components/DisciplinesSection.tsx";
// import { SystemsSection } from "@/features/systems/components/SystemsSection.tsx";

export const DojoPage = () => {
	// const { open } = useModals("manage", "main");

	return (
		<Fragment>
			<DisciplinesSection />

			{/* <Fab.Root>
				<Fab.Item palette="primary" onClick={() => open()}>
					<IconPlus />
				</Fab.Item>
			</Fab.Root> */}
		</Fragment>
	);
};
