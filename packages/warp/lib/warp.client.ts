/**
 * warp.client.ts — клиент, манифест и общие типы validator-а.
 *
 * Файл полностью самодостаточен: единственный импорт — type-only из zod,
 * он стирается при компиляции. Здесь нет node:http, серверного кода и языка
 * запросов — клиентский бандл тянет только этот файл.
 *
 * Клиент НЕ знает про язык запросов: если endpoint использует
 * warpQueryValidator, тип Query<Row> прилетает в input.body структурно —
 * через выведенный тип validator-а (InferValidator), без единого импорта.
 */

import type { z } from "zod";

/* ==================== validator: типы и вывод ============================= */

/** Сырые данные запроса до валидации: params/query — строки из URL, body — JSON. */
export interface RawRequestData {
	params: Record<string, string>;
	query: Record<string, string>;
	body: unknown;
}

/** validator-функция: callback () => ({...}) и фабрики вроде warpQueryValidator. */
export type ValidatorFn = (raw: RawRequestData) => {
	params: unknown;
	query: unknown;
	body: unknown;
};

/** validator-объект: zod-схема на часть запроса, отсутствующая часть не проверяется. */
export type ValidatorSchemas = {
	params?: z.ZodType;
	query?: z.ZodType;
	body?: z.ZodType;
};

export type ValidatorInput = ValidatorFn | ValidatorSchemas;

/**
 * Типы {params, query, body} из validator-а:
 *   функция    → ReturnType (callback, warpQueryValidator);
 *   объект схем → z.infer каждой схемы;
 *   без validator-а → «сырые»: params/query — строки, body — unknown.
 */
export type InferValidator<V> = V extends (raw: RawRequestData) => infer Parsed
	? {
			params: Parsed extends { params: infer P } ? P : Record<string, string>;
			query: Parsed extends { query: infer Q } ? Q : Record<string, string>;
			body: Parsed extends { body: infer B } ? B : unknown;
		}
	: V extends ValidatorSchemas
		? {
				params: V["params"] extends z.ZodType ? z.infer<V["params"]> : Record<string, string>;
				query: V["query"] extends z.ZodType ? z.infer<V["query"]> : Record<string, string>;
				body: V["body"] extends z.ZodType ? z.infer<V["body"]> : unknown;
			}
		: { params: Record<string, string>; query: Record<string, string>; body: unknown };

/* ========================= помощники типов ================================ */

/** Разворачивает пересечения/алиасы для читаемого ховера в IDE. */
export type Prettier<T> = { [K in keyof T]: T[K] } & {};

/** "/users/:userId" → { userId: string } — параметры пути. */
export type ExtractParams<Path extends string> = Prettier<
	Path extends `/${infer Segment}/${infer Rest}`
		? (Segment extends `:${infer Name}` ? { [key in Name]: string } : {}) & ExtractParams<`/${Rest}`>
		: Path extends `/${infer Segment}`
			? Segment extends `:${infer Name}`
				? { [key in Name]: string }
				: {}
			: {}
>;

/* =============================== манифест ================================= */

/** Структурный слепок app: клиенту нужны только name, method и path. */
type AnyApp = {
	routers: { name: string; endpoints: { name: string; method: string; path: string }[] }[];
};

/** manifest — та же структура, что у app, но без handler-ов и validator-ов. */
export type Manifest = AnyApp;

/**
 * createManifest — plain object, безопасный для клиентского бандла: в
 * отличие от app, в котором сидят handler-ы, замкнутые на db/zod.
 * У массивов нет ключей, поэтому имена путешествуют в поле name.
 */
export function createManifest(app: AnyApp): Manifest {
	return {
		routers: app.routers.map((router) => ({
			name: router.name,
			endpoints: router.endpoints.map((e) => ({
				name: e.name,
				method: e.method,
				path: e.path,
			})),
		})),
	};
}

/* ============================= типы клиента =============================== */

/** Данные ответа: handler вернул { data, options } через c.res(...) — достаём data. */
type ClientData<R> = Awaited<R> extends { data: infer D } ? D : Awaited<R>;

/**
 * Вход клиента — зеркальное отражение контекста handler-а:
 *   params — обязателен, только если путь содержит :param;
 *   query  — уходит в URL query string (get);
 *   body   — уходит в JSON body (остальные методы).
 * Типы берутся из validator-а endpoint-а, структурно.
 */
type ClientInput<Path extends string, V> = Prettier<
	(keyof ExtractParams<Path> extends never ? {} : { params: Prettier<ExtractParams<Path>> }) & {
		query?: InferValidator<NonNullable<V>>["query"];
		body?: InferValidator<NonNullable<V>>["body"];
	}
>;

/** Один endpoint на клиенте: функция (input) => Promise<data>. */
type ClientEndpoint<E> = E extends {
	path: infer Path extends string;
	validator?: infer V;
	handler: (ctx: any) => infer Ret;
}
	? (input: ClientInput<Path, V>) => Promise<ClientData<Ret>>
	: never;

/**
 * Дерево клиента собирается из КОРТЕЖЕЙ (const-дженерики в warp/createRouter
 * сохраняют массивы как кортежи): рекурсивно проходим кортеж роутеров и
 * кортеж endpoint-ов, ключом каждой функции служит литерал поля name.
 */
type ClientEndpoints<Es extends readonly unknown[]> = Es extends readonly [infer H, ...infer Rest]
	? (H extends { name: infer N extends string } ? { [K in N]: ClientEndpoint<H> } : {}) &
			ClientEndpoints<Rest>
	: {};

type ClientRouters<Rs extends readonly unknown[]> = Rs extends readonly [infer H, ...infer Rest]
	? (H extends { name: infer N extends string; endpoints: infer Es extends readonly unknown[] }
			? { [K in N]: Prettier<ClientEndpoints<Es>> }
			: {}) &
			ClientRouters<Rest>
	: {};

/** Дерево клиента: структура повторяет routers → endpoints (api.users.list). */
export type ClientOf<App extends AnyApp> = Prettier<ClientRouters<App["routers"]>>;

/* =========================== рантайм клиента ============================== */

export type ClientOptions = {
	baseUrl?: string;
	/** Кастомный fetch — для тестов и нестандартных рантаймов. */
	fetch?: typeof fetch;
};

export function createClient<App extends AnyApp>(
	manifest: Manifest,
	opts: ClientOptions = {},
): ClientOf<App> {
	const baseUrl = opts.baseUrl ?? "";
	const doFetch = opts.fetch ?? fetch;

	const out: any = {};
	for (const router of manifest.routers) {
		out[router.name] = {};
		for (const endpoint of router.endpoints) {
			const { method, path } = endpoint;
			out[router.name][endpoint.name] = async (input: any = {}) => {
				// 1. Подставляем params в путь: /users/:userId → /users/abc
				let resolvedPath = path;
				for (const [key, value] of Object.entries(input.params ?? {})) {
					resolvedPath = resolvedPath.replace(`:${key}`, encodeURIComponent(String(value)));
				}

				// 2. get → query string, иначе → JSON body
				const url = new URL(`${baseUrl}${resolvedPath}`);
				let body: string | undefined;
				if (method === "get") {
					for (const [key, value] of Object.entries(input.query ?? {})) {
						if (value !== undefined) url.searchParams.set(key, String(value));
					}
				} else {
					body = JSON.stringify(input.body ?? {});
				}

				// 3. Запрос
				const res = await doFetch(url, {
					method: method.toUpperCase(),
					headers: body ? { "content-type": "application/json" } : undefined,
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
			};
		}
	}
	return out as ClientOf<App>;
}
