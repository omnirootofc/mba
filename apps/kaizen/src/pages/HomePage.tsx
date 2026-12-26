import { Button, Sheet, Typo } from "@kane-ui/react";
import { Fragment, useState } from "react";
import { Hello } from "@/components/Hello.tsx";
import { WeekPanel } from "@/components/WeekPanel.tsx";
import { HabitsSection } from "@/features/habits/components/HabitsSection.tsx";
import { TasksSection } from "@/features/tasks/components/TasksSection.tsx";

export const HomePage = () => {
	const [deleteDbModalIsOpen, setDeleteDbModalIsOpen] = useState(false);
	return (
		<Fragment>
			<Hello />
			<WeekPanel />

			<HabitsSection selector={{}} />
			<TasksSection />
			<Button palette="primary" onClick={() => setDeleteDbModalIsOpen(true)}>
				Delete KaizenDB
			</Button>

			<Sheet
				title="Delete KaizenDB"
				isOpen={deleteDbModalIsOpen}
				onChange={setDeleteDbModalIsOpen}
				negativeSlot={<Button onClick={() => setDeleteDbModalIsOpen(false)}>Cancel</Button>}
				positiveSlot={
					<Button
						palette="primary"
						onClick={() => {
							indexedDB.deleteDatabase("KaizenDB");
							setDeleteDbModalIsOpen(false);
							navigation.reload();
						}}
					>
						Delete
					</Button>
				}
			>
				<Typo>You really want to delete all data?</Typo>
			</Sheet>
		</Fragment>
	);
};
