/**
 * warp — пример всех слоёв: пользователи (+язык запросов), cookies, realtime
 * (SSE + WebSocket), статика.
 *
 * Сервер:  npx tsx example.ts   (warp() слушает сразу при импорте)
 * Проверки: npx tsx smoke.ts (контракты типов — verify.ts, гоняется tsc-ом)
 */

import { z } from "zod";
import { createClient } from "./warp.client.ts";
import { createEndpoint, createRouter, warp } from "./warp.ts";
import { cors, cookie, HttpError, logger } from "./warp.utils.ts";
import { serveStatic } from "./warp.static.ts";
import { ws } from "./warp.ws.ts";
import { applyQuery, warpQueryValidator } from "./warp.query.ts";
import type { Middleware } from "./warp.types.ts";

const userSchema = z.object({
	id: z.string(),
	name: z.string(),
	age: z.number(),
	sex: z.string(),
});
export type User = z.infer<typeof userSchema>;

const users: User[] = [
	{ id: "01a156ee-127d-719a-ab8f-8261c671836", name: "Hiro", age: 19, sex: "male" },
	{ id: "01a156ee-127d-1263-hj71-8761hgf1234", name: "Nikita", age: 12, sex: "male" },
	{ id: "01a156ee-127d-6788-gyjj-87ewfwef12", name: "Kira", age: 21, sex: "female" },
];

// Middleware на любом уровне; next() пускает цепочку дальше.
const v1Tag: Middleware = (c, next) => {
	c.raw.setHeader("x-warp-level", "router");
	return next();
};
const oneTag: Middleware = (c, next) => {
	c.raw.setHeader("x-warp-level", "endpoint");
	return next();
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const usersRouter = createRouter({
	path: "/users",
	endpoints: {
		// path не задан — берётся путь роутера (/users)
		list: createEndpoint({
			method: "get",
			validator: { query: z.object({ minAge: z.coerce.number().optional() }) },
			handler: (c) => c.res(users.filter((u) => u.age >= (c.query.minAge ?? 0))),
		}),
		// юзера нет → HttpError → 404 { error }
		one: createEndpoint({
			path: "/:userId",
			method: "get",
			middleware: oneTag,
			handler: (c) => {
				const user = users.find((u) => u.id === c.params.userId);
				if (!user) throw new HttpError(404, "User not found");
				return c.res(user);
			},
		}),
		create: createEndpoint({
			method: "post",
			validator: { body: userSchema.omit({ id: true }) },
			handler: (c) => c.res({ id: crypto.randomUUID(), ...c.body }, { code: 201 }),
		}),
		// язык запросов: body заменён на { warpQuery: Query<User> }, пагинация внутри
		query: createEndpoint({
			path: "/query",
			method: "post",
			validator: warpQueryValidator(userSchema),
			handler: (c) => c.res(applyQuery(users, c.body.warpQuery)),
		}),
	},
});

const v1Router = createRouter({ path: "/v1", middleware: v1Tag, routers: { users: usersRouter } });

// cookies: чтение — c.cookies, установка — cookie() в заголовках ответа
const sessionRouter = createRouter({
	path: "/session",
	endpoints: {
		login: createEndpoint({
			path: "/login",
			method: "post",
			validator: { body: z.object({ user: z.string() }) },
			handler: (c) =>
				c.res({ ok: true }, {
					headers: {
						"set-cookie": cookie("session", c.body.user, { httpOnly: true, sameSite: "Lax", maxAge: 3600 }),
					},
				}),
		}),
		me: createEndpoint({
			path: "/me",
			method: "get",
			handler: (c) => c.res({ user: c.cookies.session ?? "guest" }),
		}),
	},
});

// SSE: c.stream держит ответ открытым, пока колбэк не завершится (браузер — EventSource).
// WebSocket: нативный клиент по ws://host/realtime/chat, комнаты — обычные замыкания.
const realtimeRouter = createRouter({
	path: "/realtime",
	endpoints: {
		events: createEndpoint({
			path: "/events",
			method: "get",
			handler: (c) =>
				c.stream(async (send) => {
					for (let tick = 1; tick <= 3; tick++) {
						await sleep(80);
						send({ tick });
					}
				}),
		}),
	},
	sockets: {
		chat: ws("/chat", (socket) => {
			socket.send({ hello: true });
			socket.on("message", (data) => socket.send({ echo: String(data) }));
		}),
	},
});

// serveStatic: файла нет → next(), маршруты не конфликтуют; после cors() — чтобы
// на статику уходили и CORS-заголовки
export const app = warp({
	port: 5174,
	onStart: () => console.log("Warp is started at port 5174"),
	middleware: [cors(), logger(), serveStatic({ root: "./public" })],
	routers: { users: usersRouter, v1: v1Router, session: sessionRouter, realtime: realtimeRouter },
});

export type AppType = typeof app;

// Клиент: типы — из AppType (type-only импорт), маршруты сервер раздаёт сам
// через GET /__warp/manifest. Realtime — мимо клиента: EventSource / WebSocket.
export const client = createClient<AppType>({ host: "localhost", port: 5174 });
