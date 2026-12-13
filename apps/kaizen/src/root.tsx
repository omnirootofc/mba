import { BottomNavigation, Flex } from "@kane-ui/react";
import { IconHome, IconLayoutGrid, IconListCheck } from "@tabler/icons-react";
import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { Header } from "@/components/Header.tsx";
import { DateSelectModal } from "@/components/modals/DateSelectModal.tsx";
import { ManageMainModal } from "@/components/modals/ManageMainModal.tsx";
import { HabitsCreateModal } from "@/features/habits/components/HabitsCreateModal.tsx";
import { SystemsCreateModal } from "@/features/systems/components/SystemsCreateModal.tsx";
import { TaskCreateModal } from "@/features/tasks/components/modals/TaskCreateModal.tsx";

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
			<BottomNavigation.Root bg={"bg-alt"} backdropFilter={"blur(4px)"}>
				<BottomNavigation.Item
					title="Home"
					icon={<IconHome />}
					asLink={<Link to={"/"} />}
					isActive={path == "/"}
					color={"bg-alt-text"}
				/>
				<BottomNavigation.Item
					title="Tasks"
					icon={<IconListCheck />}
					asLink={<Link to={"/tasks"} />}
					isActive={path == "/tasks"}
					color={"bg-alt-text"}
				/>
				<BottomNavigation.Item
					title="Manage"
					icon={<IconLayoutGrid />}
					asLink={<Link to={"/manage"} />}
					isActive={path == "/manage"}
					color={"bg-alt-text"}
				/>
				{/* <BottomNavigation.Item
					title="Test"
					icon={<IconTool />}
					asLink={<Link to={"/dev"} />}
					isActive={path == "/dev"}
				/> */}
			</BottomNavigation.Root>

			{/* <Flex
				direction={"column"}
				gap={"8px"}
				w={"calc((100dvw - 500px) / 2)"}
				p={"4px"}
				pos={"fixed"}
				left={0}
				top={"50%"}
				translate={"0 -50%"}
				visibility={isBig ? "visible" : "hidden"}
			>
				<Typo>I know how to make websites responsive :)</Typo>

				<Typo>The site not adopted for desktop because design not ready.</Typo>

				<Typo>(min-width: 500px): true</Typo>
			</Flex> */}

			<ManageMainModal />
			<DateSelectModal />
			<TaskCreateModal />
			{/* <DaySelectModalOld /> */}
			<HabitsCreateModal />
			<SystemsCreateModal />
		</Flex>
	);
};
