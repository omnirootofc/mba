import { BottomNavigation, Flex } from "@kane-ui/react";
import { IconHome, IconInbox, IconTorii } from "@tabler/icons-react";
import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { Header } from "@/components/Header.tsx";
import { DateSelectModal } from "@/components/modals/DateSelectModal.tsx";
import { ManageMainModal } from "@/components/modals/ManageMainModal.tsx";
import { DisciplineCreateSheet } from "@/features/disciplines/components/DisciplineCreateSheet.tsx";
import { HabitsCreateModal } from "@/features/habits/components/HabitsCreateModal.tsx";
// import { SystemsCreateModal } from "@/features/systems/components/SystemsCreateModal.tsx";
import { TaskCreateModal } from "@/features/tasks/components/modals/TaskCreateModal.tsx";
import { TaskViewModal } from "@/features/tasks/components/modals/TaskViewModal.tsx";

export const RootLayout = () => {
	const path = useLocation().pathname;

	return (
		<Flex
			id="container"
			direction={"column"}
			w={{ base: "100dvw", md: "500px" }}
			h={"100dvh"}
			bg={"bg"}
			p={"0px"}
			position={"relative"}
		>
			<Header />
			<Flex as={"main"} h={"100%"}>
				<Outlet />
			</Flex>
			<BottomNavigation.Root bg={"alt"} backdropFilter={"blur(4px)"}>
				<BottomNavigation.Item
					title="Home"
					icon={<IconHome />}
					asLink={<Link to={"/"} />}
					isActive={path == "/"}
					color={path == "/" ? "alt-text" : "#e4e4e4"}
				/>
				<BottomNavigation.Item
					title="Inbox"
					icon={<IconInbox />}
					asLink={<Link to={"/inbox"} />}
					isActive={path == "/inbox"}
					color={path == "/inbox" ? "alt-text" : "#e4e4e4"}
				/>
				<BottomNavigation.Item
					title="Dojo"
					icon={<IconTorii />}
					asLink={<Link to={"/dojo"} />}
					isActive={path == "/dojo"}
					color={path == "/dojo" ? "alt-text" : "#e4e4e4"}
				/>
			</BottomNavigation.Root>

			<ManageMainModal />
			<DisciplineCreateSheet />
			<TaskViewModal />
			<DateSelectModal />
			<TaskCreateModal />
			<HabitsCreateModal />
			{/* <SystemsCreateModal /> */}
		</Flex>
	);
};
