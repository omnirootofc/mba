import { Fragment } from "react";
import { Hello } from "@/components/Hello.tsx";
import { WeekPanel } from "@/components/WeekPanel.tsx";
import { HabitsSection } from "@/features/habits/components/HabitsSection.tsx";

export const HomePage = () => {
	return (
		<Fragment>
			<Hello />
			<WeekPanel />
			<HabitsSection />
		</Fragment>
	);
};
