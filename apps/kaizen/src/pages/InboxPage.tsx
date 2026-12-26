import { Fragment } from "react/jsx-runtime";
import { TasksSection } from "@/features/tasks/components/TasksSection.tsx";

export const InboxPage = () => {
	return (
		<Fragment>
			<TasksSection
				sectionProps={{ description: "This page show tasks only without discipline" }}
				options={{ disciplineId: null }}
			/>
		</Fragment>
	);
};
