import { IncomingMessage, ServerResponse } from "node:http";
import type {
	ApplicationConfig,
	EndpointsRegistry,
	EndpointsRegistryItem,
	HandlerFunction,
	Method,
} from "./warp.types.ts";

interface HandleRequest {
	app: ApplicationConfig;
	registry: EndpointsRegistry;
	req: IncomingMessage;
	res: ServerResponse<IncomingMessage> & {
		req: IncomingMessage;
	};
}

interface WarpRequestContext extends HandleRequest {
	method: Method;
	url: URL;
	data: any;
}

type RadixNode = {
	part: string;
	isParam: boolean;
	paramName?: string;
	children: RadixNode[];
	handlers: Partial<Record<Method, HandlerFunction>>;
	path?: string;
};

export function handleRequest(hr: HandleRequest) {
	if (!hr.req.method) {
		throw `Method not found in request: ${hr.req.url}`;
	}
	if (!hr.req.url) {
		console.log(hr.req);
		throw `URL not found in request`;
	}

	const url = new URL(`http://localhost:${hr.app.port}${hr.req.url}`);
	const method = hr.req.method.toLowerCase() as Method;
	const routeRaw = getMatchingRoute(hr.registry, method, url.pathname);
	if (!routeRaw) {
		console.log(url.pathname, hr.registry);
		throw `Route not found`;
	}

	const wrc: WarpRequestContext = {
		...hr,
		method,
		url,
		data: null,
	};
	setCorsHeaders(wrc);

	const { params, route } = routeRaw;
	const routeResponse = route.handler({
		params,
		query: null,
		body: null,
		res: (data, options) => {
			return { data, options: { code: 200, type: "json", ...options } };
		},
	});

	// TODO: every functoin use (ParsedRequestInfo, routeResponse)
	// So, need to separate in to 2 independed context

	sendJson(hr.res, routeResponse.options.code || 200, routeResponse.data);
}

function sendJson(res: ServerResponse, statusCode: number, data: any) {
	if (res.writableEnded) return;
	res.statusCode = statusCode;
	res.setHeader("Content-Type", "application/json");
	res.end(JSON.stringify(data));
}

export function setCorsHeaders(wrc: WarpRequestContext) {
	wrc.res.setHeader("Access-Control-Allow-Origin", "*");
	wrc.res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS");
	wrc.res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

	if (wrc.req.method === "OPTIONS") {
		wrc.res.writeHead(204);
		wrc.res.end();
		return;
	}
}

export function getEndpointsRegistry(app: ApplicationConfig): EndpointsRegistry {
	const registry: EndpointsRegistry = [];

	if (!app?.routers) return registry;

	for (const router of Object.values(app.routers)) {
		if (!router?.endpoints) continue;
		for (const route of Object.values(router.endpoints)) {
			registry.push({
				method: route.method,
				// validator: route.validator,
				handler: route.handler,
				path: route.path,
				segments: route.path.split("/").filter(Boolean),
			});
		}
	}

	return registry;
}

function getMatchingRoute(
	registry: EndpointsRegistry,
	method: Method,
	pathname: string,
): { route: EndpointsRegistryItem; params: Record<string, string> } | null {
	for (const entry of registry) {
		if (entry.method !== method) continue;
		const params = matchPath(entry.path, pathname);
		if (params) {
			return { route: entry, params };
		}
	}
	return null;
}

function matchPath(pattern: string, pathname: string): Record<string, string> | null {
	const pp = pattern.split("/").filter(Boolean);
	const up = pathname.split("/").filter(Boolean);

	if (pp.length !== up.length) return null;

	const params: Record<string, string> = {};
	for (let i = 0; i < pp.length; i++) {
		const seg = pp[i] || "";
		if (seg.startsWith(":")) {
			params[seg.slice(1)] = decodeURIComponent(up[i] || "");
		} else if (seg !== up[i]) {
			return null;
		}
	}
	return params;
}
