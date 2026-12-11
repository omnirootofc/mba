/**
 * warp.ts — точка входа сервера: warp/createRouter/createEndpoint.
 *
 * Клиентский код импортирует ТОЛЬКО warp.client.ts; всё остальное (статика,
 * ws, язык запросов, cors/HttpError) — серверные файлы.
 */

import { createServer } from "node:http";
import type { ApplicationConfig, EndpointConfig, RouterConfig } from "./warp.types.ts";
import { buildManifest, getEndpointsRegistry, handleRequest, normalizeMiddleware } from "./warp.utils.ts";
import { getWsRoutes, handleUpgrade } from "./warp.ws.ts";

/**
 * Запускает приложение. const T сохраняет литералы всего дерева (ключи,
 * пути, методы, validator-ы, типы ответов) — `typeof app` становится
 * источником типов для клиента:
 *
 *   export type AppType = typeof app;
 *
 * Типы в рантайме не существуют, поэтому маршруты клиенту отдаёт сам сервер:
 * warp() поднимает GET /__warp/manifest (plain {method, path} без handler-ов).
 * Дубликат маршрута (endpoint-а или ws с одинаковым путём) — ошибка старта.
 * WebSocket живёт вне middleware-цепочки: upgrade обрабатывается отдельно.
 */
export function warp<const T extends ApplicationConfig>(app: T): T {
	const registry = getEndpointsRegistry(app);
	const manifest = buildManifest(app);
	const appMiddleware = normalizeMiddleware(app.middleware);
	const wsRoutes = getWsRoutes(app);

	const server = createServer((req, res) => {
		handleRequest({ app, registry, manifest, appMiddleware, req, res }).catch((err) => {
			console.error(err);
			if (!res.writableEnded) {
				res.statusCode = 500;
				res.setHeader("Content-Type", "application/json");
				res.end(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }));
			}
		});
	});

	server.on("upgrade", (req, socket, head) => {
		try {
			handleUpgrade({ routes: wsRoutes, req, socket, head });
		} catch (err) {
			console.error(err);
			socket.destroy();
		}
	});

	server.listen({ port: app.port }, app.onStart);
	return app;
}

/**
 * Группирует endpoints и роутеры; возвращает конфиг как есть: ключи Record —
 * имена вызовов на клиенте, path — префикс содержимого, middleware — цепочка.
 */
export function createRouter<const T extends RouterConfig>(router: T): T {
	return router;
}

/** Возвращает конфиг как есть; const T сохраняет литералы и типы для клиента. */
export function createEndpoint<const T extends EndpointConfig>(endpoint: T): T {
	return endpoint;
}
