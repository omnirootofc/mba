/**
 * warp — объектный RPC для TypeScript.
 *
 * Три слоя, каждый минимально рабочий:
 *   1. Описание маршрутов: createRoute / createRouter / warp
 *   2. Серверный runtime: warp(...) возвращает объект с .listen / .handle
 *   3. Клиент: createManifest(app) → client<App>(manifest, opts) → дерево fetcher-ов
 *
 * Главная задача — тип течёт из серверного объявления в клиент без hc<AppType>,
 * без chaining, без Proxy. Структура на клиенте повторяет структуру роутеров.
 *
 * Bundling: client() принимает не сам app (там сидят handle/db/zod), а manifest —
 * plain object с {method, path}. handle в клиентский бандл физически не попадает.
 */

import { createServer, type IncomingMessage, type ServerResponse } from "node:http";

// =============================================================================
// 1. Типы маршрутов
// =============================================================================

export type HttpMethod = "get" | "post" | "put" | "delete" | "patch";

/**
 * Описание одного маршрута.
 *
 *   I — тип входных данных (то, что присылает клиент: query params или body).
 *   D — тип «данных», которые validate превращает из input для handle.
 *       Если validate нет, можно не задавать — handle получит input напрямую.
 *   R — то, что возвращает handle (тело ответа).
 *
 * Третьего слоя (res.json) нет сознательно: возвращаем через return, так тип
 * R выводится автоматически и попадает в клиент без аннотаций.
 */
export type RouteConfig<I, D = I, R = unknown> = {
	method: HttpMethod;
	path: string;
	validate?: (input: I) => D;
	handle: (ctx: { input: I; data: D }) => R | Promise<R>;
};

/**
 * Грамматический момент: `R = unknown` здесь — дефолт, а не any.
 * В createRoute дженерик R выводится из handle, поэтому default срабатывает
 * только когда handle ничего не возвращает (выведется void → R = void).
 */
export const createRoute = <I, D = I, R = unknown>(
	config: RouteConfig<I, D, R>,
): RouteConfig<I, D, R> => config;

export type Router<T extends Record<string, RouteConfig<any, any, any>>> = {
	routes: T;
};

export const createRouter = <T extends Record<string, RouteConfig<any, any, any>>>(
	routes: T,
): Router<T> => ({ routes });

// =============================================================================
// 2. Сервер: warp(...)
// =============================================================================

export type Middleware = (
	req: IncomingMessage,
	res: ServerResponse,
	next: () => void,
) => void | Promise<void>;

export type WarpApp<T extends Record<string, Router<any>>> = {
	/** Дерево роутеров — нужно типу клиента и для manifest. */
	routes: T;
	/** Запустить встроенный http-сервер. */
	listen: (port: number, cb?: () => void) => ReturnType<typeof createServer>;
	/** Ручная диспетчеризация — для тестов и для встраивания в существующий сервер. */
	handle: (req: IncomingMessage, res: ServerResponse) => Promise<void>;
};

type FlatRoute = {
	method: HttpMethod;
	path: string;
	validate?: (input: any) => any;
	handle: (ctx: { input: any; data: any }) => unknown;
};

function matchPath(routePath: string, requestPath: string) {
	const routeSegments = routePath.split("/");
	const requestSegments = requestPath.split("/");

	if (routeSegments.length !== requestSegments.length) return null;

	const params: Record<string, string> = {};
	for (let i = 0; i < routeSegments.length; i++) {
		const rSeg = routeSegments[i];
		const reqSeg = requestSegments[i];

		if (rSeg.startsWith(":")) {
			params[rSeg.slice(1)] = reqSeg;
		} else if (rSeg !== reqSeg) {
			return null;
		}
	}
	return params;
}

export const warp = <T extends Record<string, Router<any>>>(config: {
	middlewares?: Middleware[];
	routes: T;
}): WarpApp<T> => {
	// Плоский список маршрутов для быстрого матчинга.
	// Явный каст: на уровне runtime нам нужна утинка типизация, точные I/D/R здесь не нужны.
	const flat: FlatRoute[] = [];
	for (const router of Object.values(config.routes as Record<string, Router<any>>)) {
		for (const route of Object.values(router.routes) as RouteConfig<any, any, any>[]) {
			flat.push({
				method: route.method,
				path: route.path,
				validate: route.validate as FlatRoute["validate"],
				handle: route.handle as FlatRoute["handle"],
			});
		}
	}

	const middlewares = config.middlewares ?? [];

	const run = async (req: IncomingMessage, res: ServerResponse) => {
		// middleware chain — простой линейный запуск, next() двигает курсор.
		let mwIdx = 0;
		const next = () => {
			mwIdx++;
		};
		for (const mw of middlewares) {
			await mw(req, res, next);
			if (mwIdx <= middlewares.indexOf(mw)) break; // middleware не позвал next — стоп
		}
		if (res.writableEnded) return;

		const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
		const method = (req.method ?? "get").toLowerCase() as HttpMethod;

		for (const route of flat) {
			if (route.method !== method) continue;
			const params = matchPath(route.path, url.pathname);
			if (!params) continue;

			// Собираем input: path params + query (get) или body (post/put/delete/patch).
			let input: Record<string, unknown> = { ...params };
			if (method === "get") {
				for (const [k, v] of url.searchParams.entries()) input[k] = v;
			} else {
				const raw = await new Promise<string>((resolve) => {
					let data = "";
					req.on("data", (chunk) => (data += chunk));
					req.on("end", () => resolve(data));
				});
				try {
					input = { ...input, ...(raw ? JSON.parse(raw) : {}) };
				} catch {
					res.statusCode = 400;
					res.setHeader("content-type", "application/json");
					res.end(JSON.stringify({ error: "invalid json body" }));
					return;
				}
			}

			try {
				const data = route.validate ? route.validate(input) : input;
				const result = await route.handle({ input, data });
				res.setHeader("content-type", "application/json");
				res.end(JSON.stringify(result ?? null));
			} catch (err) {
				const status = err instanceof WarpError ? err.status : 500;
				const message = err instanceof Error ? err.message : "internal error";
				res.statusCode = status;
				res.setHeader("content-type", "application/json");
				res.end(JSON.stringify({ error: message }));
			}
			return;
		}

		res.statusCode = 404;
		res.setHeader("content-type", "application/json");
		res.end(JSON.stringify({ error: "not found" }));
	};

	return {
		routes: config.routes,
		listen: (port, cb) => {
			const server = createServer((req, res) => {
				run(req, res).catch((e) => {
					res.statusCode = 500;
					res.end(String(e));
				});
			});
			server.listen(port, cb);
			return server;
		},
		handle: run,
	};
};

/** Стандартный класс ошибок — middleware/runtime смотрит на status. */
export class WarpError extends Error {
	constructor(
		public status: number,
		message: string,
	) {
		super(message);
	}
}

// =============================================================================
// 3. Manifest — мост между сервером и клиентом
// =============================================================================

/**
 * Дерево {method, path} без handle/validate. Это plain object, его безопасно
 * импортировать в клиентский бандл — серверной логики тут нет.
 *
 * Тип Manifest<T> выводится из App, поэтому ручная синхронизация не нужна:
 * изменил path на сервере — на клиенте тип и runtime подхватят автоматически.
 */
export type Manifest<T extends WarpApp<any>> = {
	[RouterKey in keyof T["routes"]]: {
		[RouteKey in keyof T["routes"][RouterKey]["routes"]]: {
			method: T["routes"][RouterKey]["routes"][RouteKey]["method"];
			path: T["routes"][RouterKey]["routes"][RouteKey]["path"];
		};
	};
};

export const createManifest = <T extends WarpApp<any>>(app: T): Manifest<T> => {
	const out: any = {};
	for (const [routerName, router] of Object.entries(
		app.routes as Record<string, Router<any>>,
	)) {
		out[routerName] = {};
		for (const [routeName, route] of Object.entries(router.routes)) {
			out[routerName][routeName] = {
				method: (route as RouteConfig<any, any, any>).method,
				path: (route as RouteConfig<any, any, any>).path,
			};
		}
	}
	return out as Manifest<T>;
};

// =============================================================================
// 4. Клиент — дерево fetcher-ов по структуре App
// =============================================================================

/**
 * Один маршрут на клиенте: (input) => Promise<R>.
 * Awaited<R> разворачивает Promise, который мог вернуть handle.
 */
export type ClientRoute<C> =
	C extends RouteConfig<infer I, any, infer R>
		? (input: I) => Promise<Awaited<R>>
		: never;

export type ClientTree<T extends WarpApp<any>> = {
	[RouterKey in keyof T["routes"]]: {
		[RouteKey in keyof T["routes"][RouterKey]["routes"]]: ClientRoute<
			T["routes"][RouterKey]["routes"][RouteKey]
		>;
	};
};

export type ClientOptions = {
	baseUrl?: string;
	/** Кастомный fetch — для тестов/edge runtime. */
	fetch?: typeof fetch;
};

export const client = <T extends WarpApp<any>>(
	manifest: Manifest<T>,
	opts: ClientOptions = {},
): ClientTree<T> => {
	const baseUrl = opts.baseUrl ?? "";
	const doFetch = opts.fetch ?? fetch;

	const out: any = {};
	for (const [routerName, router] of Object.entries(manifest)) {
		out[routerName] = {};
		for (const [routeName, route] of Object.entries(
			router as Record<string, { method: HttpMethod; path: string }>,
		)) {
			const { method, path } = route;
			out[routerName][routeName] = async (input: Record<string, unknown>) => {
				// Подставляем path-параметры в URL (/users/:id → /users/abc).
				let resolvedPath = path;
				const query: Record<string, string> = {};
				for (const [k, v] of Object.entries(input ?? {})) {
					if (path.includes(`:${k}`)) {
						resolvedPath = resolvedPath.replace(`:${k}`, encodeURIComponent(String(v)));
					} else if (method === "get") {
						query[k] = String(v);
					}
				}

				const url =
					method === "get"
						? `${baseUrl}${resolvedPath}?${new URLSearchParams(query)}`
						: `${baseUrl}${resolvedPath}`;

				const res = await doFetch(url, {
					method: method.toUpperCase(),
					headers: method === "get" ? undefined : { "content-type": "application/json" },
					body: method === "get" ? undefined : JSON.stringify(input ?? {}),
				});

				const text = await res.text();
				if (!res.ok) {
					let message = `warp: ${res.status}`;
					try {
						const json = JSON.parse(text);
						if (json?.error) message = json.error;
					} catch {
						// не json — оставляем статус
					}
					throw new WarpError(res.status, message);
				}
				return text ? JSON.parse(text) : null;
			};
		}
	}
	return out as ClientTree<T>;
};
