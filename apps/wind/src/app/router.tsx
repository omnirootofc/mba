import { createRootRoute, createRoute, createRouter, type LinkProps } from "@tanstack/react-router";
import { GlobalProvider } from "@/app/provider.tsx";
import { HomePage } from "./pages/HomePage.tsx";
import { LocationsPage } from "./pages/LocationsPage.tsx";

export const rootRoute = createRootRoute({
	component: () => <GlobalProvider />,
});

export const HomeRoute = createRoute({
	path: "/",
	getParentRoute: () => rootRoute,
	staticData: {
		title: "Home",
	},
	component: () => <HomePage />,
});

export const LocationsRoute = createRoute({
	path: "/locations",
	getParentRoute: () => rootRoute,
	staticData: {
		title: "Locations",
	},
	component: () => <LocationsPage />,
});

const routeTree = rootRoute.addChildren([HomeRoute, LocationsRoute]);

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
