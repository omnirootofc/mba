/**
 * warp.client.ts — типизированный клиент и общие типы validator-а.
 *
 * Единственный импорт — type-only из zod (стирается при компиляции); здесь нет
 * node:http и серверного кода: клиентский бандл тянет только этот файл.
 * Про язык запросов клиент не знает: тип { warpQuery: Query<Row> } появляется
 * во входе структурно — через выведенный тип validator-а endpoint-а.
 */

import type { z } from "zod";

/* ===================== validator: типы и вывод ============================ */

/** Сырые данные запроса: params/query — строки из URL, body — JSON. */
export interface RawRequestData {
	params: Record<string, string>;
	query: Record<string, string>;
	body: unknown;
}

/**
 * validator-функция (callback и фабрики вроде warpQueryValidator). Возвращает
 * ТОЛЬКО типизируемые части — части, которых нет в возврате, во входе клиента
 * появляться не будут.
 */
export type ValidatorFn = (raw: RawRequestData) => {
	params?: unknown;
	query?: unknown;
	body?: unknown;
};

/** validator-объект: zod-схема на часть запроса; отсутствующая часть не проверяется. */
export type ValidatorSchemas = {
	params?: z.ZodType;
	query?: z.ZodType;
	body?: z.ZodType;
};

export type ValidatorInput = ValidatorFn | ValidatorSchemas;

/**
 * Типы query/body из validator-а — только типизированные части, и все
 * опциональные: часть можно не присылать вовсе, но присланное обязано
 * соответствовать типу. Функция → возвращённые части; объект схем → z.infer
 * заданных схем; без validator-а → {}. params на клиенте выводятся из пути.
 */
export type InferValidator<V> = V extends (raw: RawRequestData) => infer Parsed
	? (Parsed extends { query: infer Q } ? { query?: Q } : {}) &
			(Parsed extends { body: infer B } ? { body?: B } : {})
	: V extends ValidatorSchemas
		? (V["query"] extends z.ZodType ? { query?: z.infer<V["query"]> } : {}) &
				(V["body"] extends z.ZodType ? { body?: z.infer<V["body"]> } : {})
		: {};

/* ======================= помощники типов ================================== */

/** Разворачивает пересечения/алиасы для читаемого ховера в IDE. */
export type Prettier<T> = { [K in keyof T]: T[K] } & {};

/** "/users/:userId" → { userId: string }; "/*path" → { path: string }. */
export type ExtractParams<Path extends string> = Prettier<
	Path extends `/${infer Segment}/${infer Rest}`
		? (Segment extends `:${infer Name}`
				? { [key in Name]: string }
				: Segment extends `*${infer Name}`
					? { [key in Name]: string }
					: {}) &
				ExtractParams<`/${Rest}`>
		: Path extends `/${infer Segment}`
			? Segment extends `:${infer Name}`
				? { [key in Name]: string }
				: Segment extends `*${infer Name}`
					? { [key in Name]: string }
					: {}
			: {}
>;

/* =================== структура приложения (типы) ========================== */

/**
 * Структурный слепок app — только то, что клиенту нужно для ТИПОВ: ключи
 * routers/endpoints — имена вызовов, path — литералы путей. Handler-ы клиент
 * не видит: из typeof app читаются только их типы.
 */
export interface AnyEndpoint {
	method: string;
	path?: string;
	validator?: unknown;
	handler: (ctx: any) => any;
}

export interface AnyRouter {
	path?: string;
	endpoints?: Record<string, AnyEndpoint>;
	routers?: Record<string, AnyRouter>;
}

export interface AnyApp {
	routers: Record<string, AnyRouter>;
}

/** Путь роутера/endpoint-а: литерал из конфига; не задан → "/". */
type RouterPathOf<R extends AnyRouter> = R extends { path: infer P extends string } ? P : "/";
type EndpointPathOf<E> = E extends { path: infer P extends string } ? P : "/";

/** Слэши для типов не важны — важны только токены :param, которые достаёт ExtractParams. */
type JoinPaths<A extends string, B extends string> = `${A}/${TrimStartSlash<B>}`;
type TrimStartSlash<S extends string> = S extends `/${infer Rest}` ? TrimStartSlash<Rest> : S;

/* ============================ типы клиента ================================ */

/** Данные ответа: handler вернул { data, options } через c.res(...) — достаём data. */
type ClientData<R> = Awaited<R> extends { data: infer D } ? D : Awaited<R>;

/**
 * Вход клиента — зеркальное отражение контекста handler-а: params обязателен,
 * если :param есть в полном пути; query уходит в URL; body — в JSON (все
 * методы кроме get). Присутствуют только типизированные части; пустой вход
 * запечатан — любое лишнее поле ошибка.
 */
type ClientInput<FullPath extends string, V> = Prettier<
	(keyof ExtractParams<FullPath> extends never ? {} : { params: Prettier<ExtractParams<FullPath>> }) &
		InferValidator<NonNullable<V>> extends infer Input
		? keyof Input extends never
			? {} & { [excess: string]: never }
			: Input
		: never
>;

/** Endpoint на клиенте: (input) => Promise<data>; без обязательных полей аргумент не нужен. */
type ClientEndpoint<E, FullPath extends string> = E extends {
	method: string;
	validator?: infer V;
	handler: (ctx: any) => infer Ret;
}
	? {} extends ClientInput<FullPath, V>
		? (input?: ClientInput<FullPath, V>) => Promise<ClientData<Ret>>
		: (input: ClientInput<FullPath, V>) => Promise<ClientData<Ret>>
	: never;

/** Роутер = подроутеры + endpoints; Prefix копит путь родителей — :param из путей роутеров тоже в params. */
type ClientRouter<R extends AnyRouter, Prefix extends string> = Prettier<
	(R extends { routers: Record<string, AnyRouter> }
		? {
				[SK in keyof R["routers"]]: ClientRouter<R["routers"][SK], JoinPaths<Prefix, RouterPathOf<R>>>;
			}
		: {}) &
		(R extends { endpoints: Record<string, AnyEndpoint> }
			? {
					[EK in keyof R["endpoints"]]: ClientEndpoint<
						R["endpoints"][EK],
						JoinPaths<JoinPaths<Prefix, RouterPathOf<R>>, EndpointPathOf<R["endpoints"][EK]>>
					>;
				}
			: {})
>;

/** Дерево клиента повторяет routers → endpoints (api.users.list). */
export type ClientOf<App extends AnyApp> = Prettier<{
	[RK in keyof App["routers"]]: ClientRouter<App["routers"][RK], "">;
}>;

/* ========================== рантайм клиента =============================== */

export type ClientOptions = {
	host?: string;
	port?: number;
	/** Полный адрес вместо host+port: "https://api.example.com". */
	baseUrl?: string;
	/** Заголовки каждого запроса — например, authorization. */
	headers?: Record<string, string>;
	/** Кастомный fetch — для тестов и нестандартных рантаймов. */
	fetch?: typeof fetch;
};

/**
 * Дерево маршрутов, которое warp() раздаёт на GET /__warp/manifest: те же
 * ключи-имена, что в конфиге, и полные пути (со всеми префиксами роутеров).
 */
type ManifestEndpoint = { method: string; path: string };
type ManifestNode = {
	endpoints?: Record<string, ManifestEndpoint>;
	routers?: Record<string, ManifestNode>;
};
type Manifest = { routers: Record<string, ManifestNode> };

/**
 * createClient: типы — из AppType (type-only импорт), маршруты — из манифеста,
 * который сервер раздаёт сам и клиент грузит один раз при первом вызове.
 * Вызовы: client.users.list({...}) → GET /users — прокси копит цепочку имён,
 * на вызове она превращается в маршрут из манифеста.
 */
export function createClient<App extends AnyApp>(opts: ClientOptions = {}): ClientOf<App> {
	const base =
		opts.baseUrl ?? `http://${opts.host ?? "localhost"}${opts.port !== undefined ? `:${opts.port}` : ""}`;
	const doFetch = opts.fetch ?? fetch;
	const baseHeaders = opts.headers ?? {};

	let manifestPromise: Promise<Manifest> | null = null;
	const ensureManifest = () => {
		if (!manifestPromise) {
			manifestPromise = (async () => {
				const res = await doFetch(`${base}/__warp/manifest`);
				if (!res.ok) throw new Error(`warp: не удалось загрузить манифест (${res.status})`);
				return (await res.json()) as Manifest;
			})();
		}
		return manifestPromise;
	};

	async function resolveEndpoint(chain: string[]): Promise<ManifestEndpoint> {
		const manifest = await ensureManifest();
		let node: ManifestNode | undefined = { routers: manifest.routers };
		for (let i = 0; i < chain.length - 1; i++) {
			node = node?.routers?.[chain[i]];
			if (!node) throw new Error(`warp: роутер не найден: ${chain.slice(0, i + 1).join("/")}`);
		}
		const endpoint = node.endpoints?.[chain[chain.length - 1]];
		if (!endpoint) throw new Error(`warp: endpoint не найден: ${chain.join("/")}`);
		return endpoint;
	}

	async function call(chain: string[], input: any): Promise<unknown> {
		if (chain.length === 0) throw new Error("warp: корень клиента не вызывается");
		const { method, path } = await resolveEndpoint(chain);

		// params в путь: /users/:userId → /users/abc; *path — хвост целиком
		let resolvedPath = path;
		for (const [key, value] of Object.entries(input?.params ?? {})) {
			resolvedPath = resolvedPath.replace(`:${key}`, encodeURIComponent(String(value)));
			resolvedPath = resolvedPath.replace(
				`*${key}`,
				String(value).split("/").map(encodeURIComponent).join("/"),
			);
		}

		const url = new URL(`${base}${resolvedPath}`);
		for (const [key, value] of Object.entries(input?.query ?? {})) {
			if (value !== undefined) url.searchParams.set(key, String(value));
		}
		const body = method !== "get" ? JSON.stringify(input?.body ?? {}) : undefined;

		const res = await doFetch(url, {
			method: method.toUpperCase(),
			headers: { ...baseHeaders, ...(body ? { "content-type": "application/json" } : {}) },
			body,
		});

		const text = await res.text();
		let json: unknown = null;
		try {
			json = text ? JSON.parse(text) : null;
		} catch {
			json = text;
		}
		if (!res.ok) {
			const message =
				json && typeof json === "object" && "error" in json
					? String((json as { error: unknown }).error)
					: `warp: ${res.status} ${res.statusText}`;
			throw new Error(message);
		}
		return json;
	}

	/** Прокси-дерево: свойства копят цепочку имён до вызова. */
	const walk = (chain: string[]): any =>
		new Proxy((input: any) => call(chain, input), {
			get(_target, prop) {
				// "then" отдать нельзя: await на промежуточном узле сделает прокси thenable
				if (prop === "then" || typeof prop !== "string") return undefined;
				return walk([...chain, prop]);
			},
		});

	return walk([]);
}
