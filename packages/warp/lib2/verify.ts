/**
 * Негативные проверки типов: каждая строка с @ts-expect-error обязана
 * падать. Если ошибка исчезла — tsc скажет «unused @ts-expect-error».
 *
 * Ключевые контракты:
 *  - во входе клиента видны ТОЛЬКО типизированные validator-ом части
 *    (query/body): лишнего поля во входе нет — передача ловится как excess
 *    property;
 *  - warpQueryValidator заменяет ВЕСЬ body на { warpQuery: Query<Row> },
 *    пагинация $page/$PerPage типизирована внутри языка запросов;
 *  - клиент НЕ зависит от языка запросов: типы прилетают структурно;
 *  - wildcard-параметр *path попадает в params клиента;
 *  - middleware и HttpError типизированы;
 *  - статика (serveStatic), SSE (c.stream), cookies и ws-сокеты типизированы;
 *    ws-маршруты не попадают в клиент — только нативный WebSocket.
 */
import { z } from "zod";
import { createEndpoint, createRouter, warp } from "./warp.ts";
import { createClient, type RawRequestData } from "./warp.client.ts";
import { warpQueryValidator } from "./warp.query.ts";
import { cookie, cors, HttpError, logger } from "./warp.utils.ts";
import { serveStatic } from "./warp.static.ts";
import { ws } from "./warp.ws.ts";
import type { Middleware } from "./warp.types.ts";
import type { User } from "./example.ts";

declare const db: { users: User[] };

const userSchema = z.object({
	id: z.string(),
	name: z.string(),
	age: z.number(),
	sex: z.string(),
});

// path не задан → путь роутера
const listUsers = createEndpoint({
	method: "get",
	validator: { query: z.object({ minAge: z.coerce.number().optional() }) },
	handler: (c) => c.res(db.users),
});

// callback-validator возвращает ТОЛЬКО типизируемую часть (params) —
// тогда во входе клиента не появится ни query, ни body.
const oneTag: Middleware = (c, next) => {
	c.raw.setHeader("x-warp-level", "endpoint");
	return next();
};
const getUser = createEndpoint({
	path: "/:userId",
	method: "get",
	middleware: oneTag,
	validator: (raw: RawRequestData) => ({
		params: z.object({ userId: z.string() }).parse(raw.params),
	}),
	handler: (c) => {
		const user = db.users.find((u) => u.id === c.params.userId);
		if (!user) throw new HttpError(404, "User not found");
		return c.res(user);
	},
});

const createUser = createEndpoint({
	method: "post",
	validator: { body: userSchema.omit({ id: true }) },
	handler: (c) => c.res({ id: crypto.randomUUID(), ...c.body } as User),
});

const queryUsers = createEndpoint({
	path: "/query",
	method: "post",
	validator: warpQueryValidator(userSchema),
	handler: (c) => c.res(db.users),
});

// Endpoint вообще без validator-а: вход пустой, ответ типизирован.
const health = createEndpoint({
	method: "get",
	handler: (c) => c.res({ ok: true }),
});

const usersRouter = createRouter({
	path: "/users",
	endpoints: { list: listUsers, get: getUser, create: createUser, query: queryUsers },
});
const miscRouter = createRouter({ endpoints: { health } });
const v1Router = createRouter({ path: "/v1", routers: { users: usersRouter } });
const assetsRouter = createRouter({
	path: "/assets",
	endpoints: {
		file: createEndpoint({
			path: "/*path",
			method: "get",
			handler: (c) => c.res({ file: c.params.path }),
		}),
	},
});

// Cookies: установка через cookie() + set-cookie, чтение — c.cookies.
const loginEndpoint = createEndpoint({
	path: "/login",
	method: "post",
	validator: { body: z.object({ user: z.string() }) },
	handler: (c) =>
		c.res({ ok: true }, { headers: { "set-cookie": cookie("session", c.body.user, { httpOnly: true }) } }),
});
const meEndpoint = createEndpoint({
	path: "/me",
	method: "get",
	handler: (c) => c.res({ user: c.cookies.session ?? "guest" }),
});
const sessionRouter = createRouter({
	path: "/session",
	endpoints: { login: loginEndpoint, me: meEndpoint },
});

// SSE: c.stream держит ответ открытым, пока колбэк не завершится.
const eventsEndpoint = createEndpoint({
	path: "/events",
	method: "get",
	handler: (c) =>
		c.stream(async (send) => {
			send({ tick: 1 });
			send({ tick: 2 });
			// @ts-expect-error send принимает один аргумент
			send({ tick: 3 }, "лишний");
		}),
});

// WebSocket: sockets роутера; в манифест не попадает.
const chatSocket = ws("/chat", (socket) => {
	socket.send({ hello: true });
	socket.on("message", (data) => socket.send({ echo: String(data) }));
});
// @ts-expect-error путь должен быть string, не number
ws(123, (socket) => socket.send("hi"));
const realtimeRouter = createRouter({
	path: "/realtime",
	endpoints: { events: eventsEndpoint },
	sockets: { chat: chatSocket },
});

const app = warp({
	port: 3000,
	// @ts-expect-error root должен быть string, не number
	middleware: [cors(), logger(), serveStatic({ root: 123 })],
	routers: {
		users: usersRouter,
		misc: miscRouter,
		v1: v1Router,
		assets: assetsRouter,
		session: sessionRouter,
		realtime: realtimeRouter,
	},
});

type AppType = typeof app;
const api = createClient<AppType>({ baseUrl: "" });

async function checks() {
	// --- params: обязательны, если :param есть в пути (включая пути роутеров) ---
	// @ts-expect-error params отсутствует, а путь /users/:userId требует userId
	await api.users.get({});

	// @ts-expect-error userId должен быть string, не number
	await api.users.get({ params: { userId: 42 } });

	// --- query: тип из zod-схемы ---
	// @ts-expect-error minAge — number (coerce), не string
	await api.users.list({ query: { minAge: "18" } });

	// @ts-expect-error лишнего поля нет в схеме
	await api.users.list({ query: { unknown: true } });

	// --- body: тип из zod-схемы ---
	// @ts-expect-error age — number, не string
	await api.users.create({ body: { name: "N", age: "30", sex: "male" } });

	// @ts-expect-error пропущено обязательное поле sex
	await api.users.create({ body: { name: "N", age: 30 } });

	// --- язык запросов: body = { warpQuery: Query<User> } целиком ---
	// @ts-expect-error greaterThan — number (age: number), не string
	await api.users.query({ body: { warpQuery: { age: { greaterThan: "18" } } } });

	// @ts-expect-error оператор contains неприменим к числовому полю age
	await api.users.query({ body: { warpQuery: { age: { contains: "1" } } } });

	// @ts-expect-error поле nonexistent отсутствует в Row
	await api.users.query({ body: { warpQuery: { nonexistent: { equal: 1 } } } });

	// @ts-expect-error warpQuery обязателен: body без него не проходит
	await api.users.query({ body: {} });

	// --- пагинация внутри языка запросов ---
	// @ts-expect-error $perPage ждёт number, не string
	await api.users.query({ body: { warpQuery: { $perPage: "10" } } });

	// @ts-expect-error $page ждёт number, не boolean
	await api.users.query({ body: { warpQuery: { $page: true } } });

	// @ts-expect-error неизвестная системная команда
	await api.users.query({ body: { warpQuery: { $bogus: 1 } } });

	// --- вход содержит только типизированные части ---
	// @ts-expect-error у health нет validator-а: поля query во входе нет вовсе
	await api.misc.health({ query: { x: "1" } });

	// @ts-expect-error у get типизирован только params: поля query во входе нет
	await api.users.get({ params: { userId: "abc" }, query: { x: "1" } });

	// --- именованное дерево: несуществующие ключи ---
	// @ts-expect-error роутера nope нет
	await api.nope.get({ params: { userId: "abc" } });

	// @ts-expect-error endpoint-а nope в users нет
	await api.users.nope({});

	// --- endpoint без validator-а и без :param: input пустой ---
	// @ts-expect-error у health нет параметров в пути
	await api.misc.health({ params: { x: "1" } });

	// --- вложенные роуты: путь родителей /v1 + /users + /:userId ---
	// @ts-expect-error userId должен быть string, не number
	await api.v1.users.get({ params: { userId: 1 } });

	// @ts-expect-error у /v1/users/:userId параметр userId, не id
	await api.v1.users.get({ params: { id: "abc" } });

	// --- wildcard: параметр *path ---
	// @ts-expect-error у /assets/*path параметр path, не file
	await api.assets.file({ params: { file: "x.js" } });

	// --- cookies: /me читает c.cookies, login ставит Set-Cookie ---
	const me = await api.session.me();
	// @ts-expect-error me — { user: string }, не number
	const _badMe: number = me;

	// @ts-expect-error user должен быть string, не number
	await api.session.login({ body: { user: 42 } });
	await api.session.login({ body: { user: "Kira" } });

	// --- SSE: ответ стрима — undefined (клиентом такие endpoint-ы не вызывают) ---
	const ev = await api.realtime.events();
	// @ts-expect-error ev — undefined, не string
	const _badEv: string = ev;

	// --- ws: конфиг типизирован, но в клиенте ws-маршрутов нет ---
	// @ts-expect-error ws-маршрутов в клиентском дереве нет
	void api.realtime.chat;

	// --- конфиг endpoint-а: middleware типизирован ---
	createEndpoint({
		method: "get",
		handler: (c) => c.res(null),
		// @ts-expect-error строка — не Middleware
		middleware: "nope",
	});

	// --- типы ответа ---
	const ok = await api.misc.health({});
	// @ts-expect-error ok — boolean, не string
	const _badOk: string = ok;

	const list = await api.users.list({});
	// @ts-expect-error list — User[], не string
	const _badList: string = list;

	// get бросает HttpError(404) при отсутствии — тип ответа User, не User | null
	const one = await api.users.get({ params: { userId: "abc" } });
	// @ts-expect-error one — User, не number
	const _badOne: number = one;

	// --- корректные вызовы компилируются ---
	await api.users.get({ params: { userId: "abc" } });
	await api.users.list();
	await api.users.list({ query: { minAge: 18 } });
	await api.users.create({ body: { name: "N", age: 30, sex: "male" } });
	await api.users.query({
		body: {
			warpQuery: {
				age: { greaterThan: 18 },
				$not: { sex: { equal: "x" } },
				$perPage: 2,
				$page: 3,
			},
		},
	});
	await api.misc.health({});
	await api.v1.users.get({ params: { userId: "abc" } });
	await api.v1.users.list({ query: { minAge: 18 } });
	await api.assets.file({ params: { path: "js/app.js" } });
}
