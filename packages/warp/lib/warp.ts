import { createServer } from "http";
import type { ApplicationConfig, EndpointConfig, RouterConfig } from "./warp.types.ts";
import { getEndpointsRegistry, handleRequest } from "./warp.utils.ts";

export function warp(app: ApplicationConfig) {
	const registry = getEndpointsRegistry(app);

	const server = createServer((req, res) => {
		handleRequest({ app, registry, req, res });
	});

	server.listen({ port: app.port }, app.onStart);
	return app;
}

export function createRouter(router: RouterConfig) {
	return router;
}

export function createEndpoint(endpoint: EndpointConfig) {
	return endpoint;
}
