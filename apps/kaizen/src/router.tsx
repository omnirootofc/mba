import { IconCircle, IconHome, IconTorii } from "@tabler/icons-react";
import { createRootRoute, createRoute, createRouter, type LinkProps } from "@tanstack/react-router";
import { DisciplinePage } from "@/features/disciplines/pages/DisciplinePage.tsx";
import { HabitPage } from "@/features/habits/pages/HabitPage.tsx";
import { DojoPage } from "@/pages/DojoPage";
import { HomePage } from "@/pages/HomePage.tsx";
import { TasksPage } from "@/pages/TasksPage.tsx";
import { RootLayout } from "@/root.tsx";

const rootRoute = createRootRoute({
	component: () => <RootLayout />,
});

const HomeRoute = createRoute({
	path: "/",
	getParentRoute: () => rootRoute,
	staticData: {
		title: "Home",
		icon: <IconHome />,
	},
	component: () => <HomePage />,
});

const DojoRoute = createRoute({
	path: "/dojo",
	getParentRoute: () => rootRoute,
	staticData: {
		title: "Dojo",
		icon: <IconTorii />,
	},
	component: () => <DojoPage />,
});

const DisciplineRoute = createRoute({
	path: "/discipline/$disciplineId",
	getParentRoute: () => rootRoute,
	staticData: {
		title: "Discipline",
		icon: <IconCircle />,
	},
	component: () => <DisciplinePage />,
});

const HabitRoute = createRoute({
	path: "/habits/$habitId",
	getParentRoute: () => rootRoute,
	staticData: {
		title: "Habit",
	},
	component: () => <HabitPage />,
});

const TasksRoute = createRoute({
	path: "/tasks",
	getParentRoute: () => rootRoute,
	staticData: {
		title: "Tasks",
	},
	component: () => <TasksPage />,
});

const routeTree = rootRoute.addChildren([HomeRoute, DojoRoute, HabitRoute, DisciplineRoute, TasksRoute]);

export type AllPaths = LinkProps["to"];
export type AllParams = LinkProps["params"];

export function buildPath<T extends Parameters<typeof router.buildLocation>[0]["to"]>(
	to: T,
	params: Parameters<typeof router.buildLocation>[0]["params"],
) {
	const location = router.buildLocation({ to, params });
	return location.href;
}

export const router = createRouter({
	routeTree,
	defaultPreload: "intent",
	// defaultNotFoundComponent: () => <NotFoundPage />,
	defaultNotFoundComponent: () => <>not found</>,
});

declare module "@tanstack/react-router" {
	interface Register {
		router: typeof router;
	}
}
