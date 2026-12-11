/**
 * Рантайм-смоук — минимальный (по договорённости: один файл, 4 важных
 * проверки; всё остальное ловит tsc на исходниках — verify.ts + strict).
 * Импортирует example (warp() слушает при импорте):
 *   1. типизированный клиент: list/create + HttpError на клиенте;
 *   2. статика: serveStatic отдаёт index.html и вложенный файл;
 *   3. SSE: c.stream пишет события и закрывает поток;
 *   4. WebSocket: нативный клиент, handshake + echo.
 */
import { client } from "./example.ts";

const BASE = "http://localhost:5174";
const results: Array<[string, boolean]> = [];

function check(name: string, pass: boolean) {
	results.push([name, pass]);
	console.log(`${pass ? "✓" : "✗"} ${name}`);
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
	return Promise.race([p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);
}

async function main() {
	await new Promise((r) => setTimeout(r, 300));

	// 1. Клиент: CRUD + HttpError
	try {
		const created = await client.users.create({ body: { name: "Maria", age: 17, sex: "female" } });
		const all = await client.users.list({ query: { minAge: 18 } });
		let threw = false;
		try {
			await client.users.one({ params: { userId: "нет такого" } });
		} catch (e) {
			threw = e instanceof Error && e.message === "User not found";
		}
		check("клиент: create/list + HttpError(404)", created?.name === "Maria" && all.length === 2 && threw);
	} catch (e) {
		console.error(e);
		check("клиент: create/list + HttpError(404)", false);
	}

	// 2. Статика
	try {
		const index = await fetch(`${BASE}/`);
		const js = await fetch(`${BASE}/js/app.js`);
		const text = await index.text();
		check(
			"статика: / → text/html, /js/app.js → 200",
			index.headers.get("content-type")?.includes("text/html") === true &&
				text.includes("warp serveStatic") &&
				js.status === 200 &&
				js.headers.get("content-type")?.includes("javascript") === true,
		);
	} catch (e) {
		console.error(e);
		check("статика: / → text/html, /js/app.js → 200", false);
	}

	// 3. SSE: 3 события data: и конец потока
	try {
		await withTimeout(
			(async () => {
				const res = await fetch(`${BASE}/realtime/events`);
				const reader = res.body!.getReader();
				const decoder = new TextDecoder();
				let text = "";
				for (;;) {
					const { done, value } = await reader.read();
					if (done) break;
					text += decoder.decode(value);
				}
				const ticks = [...text.matchAll(/data: (\{[^}]*\})/g)].map((m) => JSON.parse(m[1]));
				check(
					"SSE: 3 события и закрытие",
					res.headers.get("content-type")?.includes("text/event-stream") === true &&
						JSON.stringify(ticks) === JSON.stringify([{ tick: 1 }, { tick: 2 }, { tick: 3 }]),
				);
			})(),
			5000,
		);
	} catch (e) {
		console.error(e);
		check("SSE: 3 события и закрытие", false);
	}

	// 4. WebSocket: нативный клиент (Node 22+)
	try {
		await withTimeout(
			new Promise<void>((resolve, reject) => {
				const ws = new WebSocket(`ws://localhost:5174/realtime/chat`);
				const messages: unknown[] = [];
				ws.onmessage = (event) => {
					messages.push(JSON.parse(String(event.data)));
					if (messages.length === 1) ws.send("ping-текст");
					if (messages.length >= 2) {
						ws.close();
						check(
							"WebSocket: hello + echo",
							JSON.stringify(messages) === JSON.stringify([{ hello: true }, { echo: "ping-текст" }]),
						);
						resolve();
					}
				};
				ws.onerror = () => reject(new Error("ws error"));
			}),
			5000,
		);
	} catch (e) {
		console.error(e);
		check("WebSocket: hello + echo", false);
	}

	const failed = results.filter(([, pass]) => !pass).length;
	console.log(`\n${results.length - failed}/${results.length} проверок пройдено`);
	process.exit(failed ? 1 : 0);
}

main().catch((e) => {
	console.error(e);
	process.exit(1);
});
