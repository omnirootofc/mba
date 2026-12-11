/**
 * warp.utils.ts — рантайм сервера: реестр маршрутов, манифест, матчинг,
 * middleware-цепочка, диспетчеризация, встроенные cors/logger/cookies.
 */

import type { IncomingMessage, ServerResponse } from "node:http";
import type {
	ApplicationConfig,
	Context,
	EndpointResponseHandler,
	EndpointResponseOptions,
	HandlerFunction,
	Method,
	Middleware,
	MiddlewareContext,
	RouterConfig,
	StreamFn,
} from "./warp.types.ts";
import type { ValidatorFn, ValidatorInput } from "./warp.client.ts";

/* ============================ Пути и реестр =============================== */

/** Склейка частей пути: joinPath("/v1", "/users", "/:userId") → "/v1/users/:userId". */
export function joinPath(...parts: Array<string | undefined>): string {
	const segments = parts
		.filter((p): p is string => typeof p === "string" && p.length > 0)
		.flatMap((p) => p.split("/"))
		.filter(Boolean);
	return `/${segments.join("/")}`;
}

/** middleware: одна функция или массив → массив. */
export function normalizeMiddleware(m: Middleware | Middleware[] | undefined): Middleware[] {
	if (!m) return [];
	return Array.isArray(m) ? m : [m];
}

type RegistryItem = {
	method: Method;
	path: string;
	segments: string[];
	validator: ValidatorFn | null;
	/** Полная цепочка: приложение → роутеры (снаружи внутрь) → endpoint. */
	middleware: Middleware[];
	handler: HandlerFunction;
};

/** Сводит validator (объект zod-схем | функция) к единой функции. */
function toValidatorFn(v: ValidatorInput | undefined): ValidatorFn | null {
	if (!v) return null;
	if (typeof v === "function") return v;
	return (raw) => ({
		params: v.params ? v.params.parse(raw.params) : raw.params,
		query: v.query ? v.query.parse(raw.query) : raw.query,
		body: v.body ? v.body.parse(raw.body) : raw.body,
	});
}

/**
 * Плоский реестр из дерева роутеров. :param и *path могут сидеть и в путях
 * роутеров — matchPath разберёт их так же. Дубликат метода+пути — ошибка
 * старта, а не молчаливое перекрытие.
 */
export function getEndpointsRegistry(app: ApplicationConfig): RegistryItem[] {
	const registry: RegistryItem[] = [];
	const seen = new Set<string>();

	const visit = (routers: Record<string, RouterConfig> | undefined, prefix: string, mws: Middleware[]) => {
		for (const router of Object.values(routers ?? {})) {
			if (!router) continue;
			const routerPath = joinPath(prefix, router.path ?? "/");
			const routerMws = [...mws, ...normalizeMiddleware(router.middleware)];
			for (const endpoint of Object.values(router.endpoints ?? {})) {
				const fullPath = joinPath(routerPath, endpoint.path ?? "/");
				const key = `${endpoint.method} ${fullPath}`;
				if (seen.has(key)) throw new Error(`warp: дубликат маршрута ${key}`);
				seen.add(key);
				registry.push({
					method: endpoint.method,
					path: fullPath,
					segments: fullPath.split("/").filter(Boolean),
					validator: toValidatorFn(endpoint.validator),
					middleware: [...routerMws, ...normalizeMiddleware(endpoint.middleware)],
					handler: endpoint.handler,
				});
			}
			visit(router.routers, routerPath, routerMws);
		}
	};

	visit(app?.routers, app?.basePath ?? "/", normalizeMiddleware(app?.middleware));
	return registry;
}

/* ================================ Манифест ================================ */

export type ManifestEndpointInfo = { method: string; path: string };
export type ManifestNodeInfo = {
	endpoints?: Record<string, ManifestEndpointInfo>;
	routers?: Record<string, ManifestNodeInfo>;
};
export type WarpManifest = { routers: Record<string, ManifestNodeInfo> };

/** Слепок дерева для клиента: ключи-имена + {method, path}, без handler-ов. */
export function buildManifest(app: ApplicationConfig): WarpManifest {
	const visit = (
		routers: Record<string, RouterConfig> | undefined,
		prefix: string,
	): Record<string, ManifestNodeInfo> => {
		const out: Record<string, ManifestNodeInfo> = {};
		for (const [key, router] of Object.entries(routers ?? {})) {
			if (!router) continue;
			const routerPath = joinPath(prefix, router.path ?? "/");
			const node: ManifestNodeInfo = {};

			const endpoints: Record<string, ManifestEndpointInfo> = {};
			for (const [name, endpoint] of Object.entries(router.endpoints ?? {})) {
				endpoints[name] = { method: endpoint.method, path: joinPath(routerPath, endpoint.path ?? "/") };
			}
			if (Object.keys(endpoints).length > 0) node.endpoints = endpoints;

			const sub = visit(router.routers, routerPath);
			if (Object.keys(sub).length > 0) node.routers = sub;

			out[key] = node;
		}
		return out;
	};

	return { routers: visit(app?.routers, app?.basePath ?? "/") };
}

/* ============================ Матчинг путей =============================== */

export function matchPath(pattern: string, pathname: string): Record<string, string> | null {
	const pp = pattern.split("/").filter(Boolean);
	const up = pathname.split("/").filter(Boolean);
	const hasWildcard = pp.some((s) => s.startsWith("*"));
	if (hasWildcard ? up.length < pp.length - 1 : pp.length !== up.length) return null;

	const params: Record<string, string> = {};
	for (let i = 0; i < pp.length; i++) {
		const seg = pp[i] || "";
		if (seg.startsWith(":")) {
			params[seg.slice(1)] = decodeURIComponent(up[i] || "");
		} else if (seg.startsWith("*")) {
			// *path — хвост пути целиком (может быть пустым)
			params[seg.slice(1)] = up.slice(i).map(decodeURIComponent).join("/");
			return params;
		} else if (seg !== up[i]) {
			return null;
		}
	}
	return params;
}

function getMatchingRoute(
	registry: RegistryItem[],
	method: Method,
	pathname: string,
): { route: RegistryItem; params: Record<string, string> } | null {
	for (const entry of registry) {
		if (entry.method !== method) continue;
		const params = matchPath(entry.path, pathname);
		if (params) return { route: entry, params };
	}
	return null;
}

/* ========================== Middleware и куки ============================= */

/**
 * Цепочка middleware, затем final(). Без next() — нормально, только если
 * middleware сам ответил (в т.ч. начал стримить — headersSent); иначе это
 * ошибка и цепочка остановлена.
 */
function runChain(
	ctx: MiddlewareContext,
	mws: Middleware[],
	final: () => Promise<void> | void,
): Promise<void> {
	const dispatch = async (i: number): Promise<void> => {
		if (ctx.raw.writableEnded) return;
		const mw = mws[i];
		if (!mw) {
			await final();
			return;
		}
		let nextCalled = false;
		await mw(ctx, () => {
			if (nextCalled) return Promise.resolve();
			nextCalled = true;
			return dispatch(i + 1);
		});
		if (!nextCalled && !ctx.raw.writableEnded && !ctx.raw.headersSent) {
			console.error(`warp: middleware #${i} (${mw.name || "anonymous"}) не вызвал next() и не ответил — цепочка остановлена`);
		}
	};
	return dispatch(0);
}

/** Встроенный CORS: заголовки на каждый ответ + сам отвечает на OPTIONS-префлайт (204). */
export function cors(
	options: { origin?: string; methods?: string; headers?: string; credentials?: boolean } = {},
): Middleware {
	return async (c, next) => {
		c.raw.setHeader("Access-Control-Allow-Origin", options.origin ?? "*");
		c.raw.setHeader(
			"Access-Control-Allow-Methods",
			options.methods ?? "GET, POST, PUT, DELETE, PATCH, OPTIONS",
		);
		c.raw.setHeader("Access-Control-Allow-Headers", options.headers ?? "Content-Type, Authorization");
		if (options.credentials) c.raw.setHeader("Access-Control-Allow-Credentials", "true");
		if (c.req.method === "OPTIONS") {
			c.raw.writeHead(204);
			c.raw.end();
			return;
		}
		await next();
	};
}

/** Логгер запросов: метод, путь, статус, время (по событию finish). */
export function logger(): Middleware {
	return (c, next) => {
		const start = Date.now();
		c.raw.on("finish", () => {
			console.log(`${c.req.method} ${c.req.url} → ${c.raw.statusCode} (${Date.now() - start}ms)`);
		});
		return next();
	};
}

/** Разбирает заголовок Cookie → { имя: значение }. */
export function parseCookies(header: string | undefined): Record<string, string> {
	const out: Record<string, string> = {};
	if (!header) return out;
	for (const part of header.split(";")) {
		const i = part.indexOf("=");
		if (i < 0) continue;
		const name = part.slice(0, i).trim();
		if (!name) continue;
		try {
			out[name] = decodeURIComponent(part.slice(i + 1).trim());
		} catch {
			out[name] = part.slice(i + 1).trim();
		}
	}
	return out;
}

/**
 * Сериализует cookie для заголовка Set-Cookie; читать присланные — c.cookies.
 *   c.res({ ok: true }, { headers: { "set-cookie": cookie("session", user, { httpOnly: true }) } })
 */
export function cookie(
	name: string,
	value: string,
	options: {
		maxAge?: number;
		expires?: Date;
		path?: string;
		domain?: string;
		secure?: boolean;
		httpOnly?: boolean;
		sameSite?: "Strict" | "Lax" | "None";
	} = {},
): string {
	let out = `${name}=${encodeURIComponent(value)}`;
	if (options.maxAge !== undefined) out += `; Max-Age=${options.maxAge}`;
	if (options.expires) out += `; Expires=${options.expires.toUTCString()}`;
	out += `; Path=${options.path ?? "/"}`;
	if (options.domain) out += `; Domain=${options.domain}`;
	if (options.secure) out += "; Secure";
	if (options.httpOnly) out += "; HttpOnly";
	if (options.sameSite) out += `; SameSite=${options.sameSite}`;
	return out;
}

/* ================================= Ошибки ================================= */

/** Ошибка с HTTP-статусом: throw new HttpError(404, "Not found") → 404 { error }. */
export class HttpError extends Error {
	constructor(
		public status: number,
		message: string,
	) {
		super(message);
		this.name = "HttpError";
	}
}

/** Единый текст ошибки: zod → «path: message» по issues, остальное — как есть. */
function errorMessage(err: unknown): string {
	if (err instanceof Error) {
		const issues = (err as { issues?: Array<{ path: Array<string | number | symbol>; message: string }> })
			.issues;
		if (Array.isArray(issues) && issues.length > 0) {
			return issues.map((i) => `${i.path.map(String).join(".")}: ${i.message}`).join("; ");
		}
		return err.message;
	}
	return String(err);
}

/* =============================== Диспетчер ================================ */

interface HandleRequest {
	app: ApplicationConfig;
	registry: RegistryItem[];
	manifest: WarpManifest;
	/** Middleware приложения — выполняются на манифесте и на 404. */
	appMiddleware: Middleware[];
	req: IncomingMessage;
	res: ServerResponse;
}

/** Читает и парсит JSON-тело; пустое тело → {}. */
async function readBody(req: IncomingMessage): Promise<unknown> {
	const chunks: Buffer[] = [];
	for await (const chunk of req) chunks.push(chunk as Buffer);
	if (chunks.length === 0) return {};
	const raw = Buffer.concat(chunks).toString("utf8");
	try {
		return JSON.parse(raw);
	} catch {
		throw new Error(`Invalid JSON body: ${raw.slice(0, 100)}`);
	}
}

export async function handleRequest(hr: HandleRequest): Promise<void> {
	if (!hr.req.method) throw `Method not found in request: ${hr.req.url}`;
	if (!hr.req.url) throw `URL not found in request`;

	const url = new URL(`http://localhost:${hr.app.port}${hr.req.url}`);
	const method = hr.req.method.toLowerCase() as Method;

	// c.res(...) отвечает сразу и возвращает { data, options }; вернувшие
	// { data, options } без c.res отправит final() в конце цепочки.
	const respond: EndpointResponseHandler = (data, options) => {
		sendJson(hr.res, options?.code ?? 200, data, options);
		return { data, options: { code: 200, type: "json", ...options } };
	};

	// SSE: заголовки → события data: → конец, когда open завершится или
	// клиент отключится. Ошибка колбэка — лог и end.
	const stream: StreamFn = (open) => {
		if (!hr.res.headersSent && !hr.res.writableEnded) {
			let closed = false;
			hr.res.writeHead(200, {
				"content-type": "text/event-stream",
				"cache-control": "no-cache",
				connection: "keep-alive",
			});
			hr.res.on("close", () => {
				closed = true;
			});
			const send = (data: unknown) => {
				if (!closed && !hr.res.writableEnded) hr.res.write(`data: ${JSON.stringify(data)}\n\n`);
			};
			void Promise.resolve()
				.then(() => open(send))
				.then(() => {
					if (!hr.res.writableEnded) hr.res.end();
				})
				.catch((err) => {
					console.error(err);
					if (!hr.res.writableEnded) hr.res.end();
				});
		}
		return { data: undefined, options: { type: "json" } };
	};

	const baseCtx: MiddlewareContext = {
		params: {},
		query: {},
		body: {},
		cookies: parseCookies(hr.req.headers.cookie),
		stream,
		res: respond,
		req: hr.req,
		raw: hr.res,
	};

	try {
		// Системный маршрут: дерево маршрутов для клиента (через middleware
		// приложения — CORS работает и на манифесте).
		if (method === "get" && url.pathname === "/__warp/manifest") {
			await runChain(baseCtx, hr.appMiddleware, () => sendJson(hr.res, 200, hr.manifest));
			return;
		}

		const matched = getMatchingRoute(hr.registry, method, url.pathname);
		if (!matched) {
			await runChain(baseCtx, hr.appMiddleware, () =>
				sendJson(hr.res, 404, { error: `Route not found: ${method.toUpperCase()} ${url.pathname}` }),
			);
			return;
		}
		const { params, route } = matched;

		const query: Record<string, string> = Object.fromEntries(url.searchParams.entries());
		const body = await readBody(hr.req);

		// validator → { params, query, body } для handler-а; ошибка схемы → 400.
		let parsed: { params?: unknown; query?: unknown; body?: unknown } = { params, query, body };
		if (route.validator) {
			try {
				parsed = route.validator({ params, query, body });
			} catch (err) {
				sendJson(hr.res, 400, { error: errorMessage(err) });
				return;
			}
		}

		const ctx: MiddlewareContext = {
			...baseCtx,
			params: parsed.params,
			query: parsed.query,
			body: parsed.body,
		};

		await runChain(ctx, route.middleware, async () => {
			const out = await route.handler({
				params: parsed.params,
				query: parsed.query,
				body: parsed.body,
				cookies: baseCtx.cookies,
				stream,
				res: respond,
			} as Context);
			// Ответ уже начат (c.res / c.stream / статика) — не дублируем.
			if (!hr.res.writableEnded && !hr.res.headersSent) {
				sendJson(hr.res, out?.options?.code ?? 200, out?.data, out?.options);
			}
		});
	} catch (err) {
		// HttpError → его статус, остальное → 500 с логом.
		if (err instanceof HttpError) {
			sendJson(hr.res, err.status, { error: errorMessage(err) });
		} else {
			console.error(err);
			sendJson(hr.res, 500, { error: errorMessage(err) });
		}
	}
}

function sendJson(res: ServerResponse, statusCode: number, data: unknown, options?: EndpointResponseOptions) {
	// Не писать в ответ, который уже начат (стрим, статика, повторный c.res).
	if (res.writableEnded || res.headersSent) return;
	res.statusCode = statusCode;
	res.setHeader("Content-Type", "application/json");
	for (const [key, value] of Object.entries(options?.headers ?? {})) {
		res.setHeader(key, String(value));
	}
	res.end(JSON.stringify(data ?? null));
}
