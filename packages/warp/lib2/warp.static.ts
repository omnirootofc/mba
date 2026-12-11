/**
 * warp.static.ts — раздача статических файлов.
 *
 * serveStatic({ root }) — middleware на любом уровне (обычно приложение,
 * после cors()). GET/HEAD: файл уходит стримом (createReadStream, без чтения
 * в память); каталог → index; файла нет → next() — маршруты и 404 живут.
 * Выход за пределы root отсечён. Кэш-заголовки (ETag и т.п.) — user-land.
 */

import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import type { Middleware } from "./warp.types.ts";

const MIME: Record<string, string> = {
	".html": "text/html; charset=utf-8",
	".htm": "text/html; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".mjs": "text/javascript; charset=utf-8",
	".json": "application/json; charset=utf-8",
	".txt": "text/plain; charset=utf-8",
	".xml": "application/xml",
	".svg": "image/svg+xml",
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".gif": "image/gif",
	".webp": "image/webp",
	".ico": "image/x-icon",
	".pdf": "application/pdf",
	".wasm": "application/wasm",
	".mp3": "audio/mpeg",
	".mp4": "video/mp4",
	".webm": "video/webm",
	".woff": "font/woff",
	".woff2": "font/woff2",
};

export function serveStatic(options: { root?: string; index?: string } = {}): Middleware {
	const root = path.resolve(options.root ?? "./public");
	const index = options.index ?? "index.html";

	return async (c, next) => {
		if (c.req.method !== "GET" && c.req.method !== "HEAD") return next();

		let pathname = "/";
		try {
			pathname = decodeURIComponent(new URL(c.req.url ?? "/", "http://localhost").pathname);
		} catch {
			return next();
		}

		const filePath = path.resolve(root, `.${pathname}`);
		if (filePath !== root && !filePath.startsWith(root + path.sep)) return next(); // traversal

		try {
			let target = filePath;
			let info = await stat(target);
			if (info.isDirectory()) {
				target = path.join(filePath, index);
				info = await stat(target);
			}
			c.raw.writeHead(200, {
				"content-type": MIME[path.extname(target).toLowerCase()] ?? "application/octet-stream",
				"content-length": String(info.size),
			});
			if (c.req.method === "HEAD") {
				c.raw.end();
				return;
			}
			createReadStream(target).pipe(c.raw);
		} catch {
			return next();
		}
	};
}
