/**
 * warp.types.ts — типы ядра.
 *
 * routers/endpoints — Record: имя ключа и есть имя вызова на клиенте
 * (endpoints: { list } → api.users.list(...)). Роутер задаёт path — префикс
 * для endpoints и вложенных роутеров; путь endpoint-а необязателен (по
 * умолчанию — путь роутера). Middleware крепится на любом уровне и выполняется
 * снаружи внутрь (приложение → роутеры → endpoint → handler); каждый обязан
 * вызвать next(), либо ответить сам и next() не звать. sockets —
 * WebSocket-маршруты (warp.ws.ts): в манифест не попадают, клиент ходит
 * нативным WebSocket.
 */

import type { IncomingMessage, ServerResponse } from "node:http";
import type { ValidatorInput } from "./warp.client.ts";

export type Method = "get" | "post" | "put" | "delete" | "patch";

export type EndpointResponseOptions = {
	type?: "json";
	code?: number;
	/** Дополнительные заголовки ответа. */
	headers?: Record<string, string>;
};

/** c.res — дженерик: тип аргумента уезжает в типы клиента. */
export type EndpointResponseHandler = <T>(
	data: T,
	options?: EndpointResponseOptions,
) => { data: T; options: EndpointResponseOptions };

/**
 * c.stream — SSE: send(data) пишет событие data, ответ закрывается, когда
 * колбэк завершится или клиент отключится. Браузер вызывает через
 * EventSource/fetch; типизированным клиентом такие endpoint-ы не зовут.
 */
export type StreamFn = (open: (send: (data: unknown) => void) => unknown) => {
	data: undefined;
	options: EndpointResponseOptions;
};

export interface Context<Params = any, Query = any, Body = any> {
	params: Params;
	query: Query;
	body: Body;
	/** Cookies запроса. Ставить: cookie() + c.res(..., { headers: { "set-cookie": ... } }). */
	cookies: Record<string, string>;
	stream: StreamFn;
	res: EndpointResponseHandler;
}

/**
 * Контекст middleware: то же, что у handler-а, плюс сырые req/raw (raw —
 * ServerResponse: имя res занято c.res). Может дополнить ctx своими полями —
 * handler увидит их в том же объекте.
 */
export interface MiddlewareContext extends Context {
	req: IncomingMessage;
	raw: ServerResponse;
}

export type Middleware = (
	ctx: MiddlewareContext,
	next: () => Promise<void>,
) => Promise<void> | void;

export type HandlerFunction = (ctx: Context) => { data: any; options: EndpointResponseOptions };

export interface EndpointConfig {
	/** Путь внутри роутера ("/:userId", "/*path"); по умолчанию "/" — путь роутера. */
	path?: string;
	method: Method;
	/** объект zod-схем | callback | фабрика (warpQueryValidator) — см. warp.client.ts */
	validator?: ValidatorInput;
	middleware?: Middleware | Middleware[];
	handler: HandlerFunction;
}

/** Минимальный WebSocket-сокет сервера (реализация — warp.ws.ts, RFC6455). */
export interface WsSocket {
	on(event: "message", cb: (data: string | Buffer) => void): void;
	on(event: "close", cb: () => void): void;
	/** string — текстом как есть, остальное — JSON; Buffer — бинарным кадром. */
	send(data: unknown): void;
	close(code?: number, reason?: string): void;
}

export interface SocketConfig {
	path?: string;
	handler: (
		socket: WsSocket,
		ctx: { params: Record<string, string>; query: Record<string, string> },
	) => void | Promise<void>;
}

export interface RouterConfig {
	path?: string;
	endpoints?: Record<string, EndpointConfig>;
	routers?: Record<string, RouterConfig>;
	/** WebSocket-эндпоинты: { chat: ws("/chat", handler) } → ws://host/chat. */
	sockets?: Record<string, SocketConfig>;
	middleware?: Middleware | Middleware[];
}

export interface ApplicationConfig {
	port: number;
	/** Общий префикс всех маршрутов, например "/api". */
	basePath?: string;
	onStart?: () => void;
	/** Выполняются первыми, в т.ч. на манифесте и 404. */
	middleware?: Middleware | Middleware[];
	routers: Record<string, RouterConfig>;
}
