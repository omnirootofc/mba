import { Fragment } from "react/jsx-runtime";
import { TasksSection } from "@/features/tasks/components/TasksSection.tsx";

export const InboxPage = () => {
	return (
		<Fragment>
			<TasksSection options={{ disciplineId: null }} />
		</Fragment>
	);
};
