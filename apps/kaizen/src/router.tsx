import { createRootRoute, createRoute, createRouter, type LinkProps } from "@tanstack/react-router";
import { HabitPage } from "@/features/habits/pages/HabitPage.tsx";
import { SystemPage } from "@/features/systems/pages/SystemPage.tsx";
import { HomePage } from "@/pages/HomePage.tsx";
import { ManagePage } from "@/pages/ManagePage.tsx";
import { TasksPage } from "@/pages/TasksPage.tsx";
import { RootLayout } from "@/root.tsx";

export const rootRoute = createRootRoute({
	component: () => <RootLayout />,
});

export const HomeRoute = createRoute({
	path: "/",
	getParentRoute: () => rootRoute,
	staticData: {
		title: "Home",
	},
	component: () => <HomePage />,
});

export const ManageRoute = createRoute({
	path: "/manage",
	getParentRoute: () => rootRoute,
	staticData: {
		title: "Manage",
	},
	component: () => <ManagePage />,
});

export const SystemRoute = createRoute({
	path: "/systems/$systemId",
	getParentRoute: () => rootRoute,
	staticData: {
		title: "System",
	},
	component: () => <SystemPage />,
});

export const HabitRoute = createRoute({
	path: "/habits/$habitId",
	getParentRoute: () => rootRoute,
	staticData: {
		title: "Habit",
	},
	component: () => <HabitPage />,
});

export const TasksRoute = createRoute({
	path: "/tasks",
	getParentRoute: () => rootRoute,
	staticData: {
		title: "Tasks",
	},
	component: () => <TasksPage />,
});

const routeTree = rootRoute.addChildren([HomeRoute, ManageRoute, SystemRoute, HabitRoute, TasksRoute]);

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
