/**
 * warp.ws.ts — WebSocket (RFC6455) без зависимостей: HTTP-апгрейд вручную и
 * свой кодек кадров (текст/бинарные, фрагментация, ping/pong, close).
 *
 * Клиент ходит нативным WebSocket (браузер или Node 22+); ws-маршруты в
 * манифест не попадают и типизированным клиентом не вызываются:
 *
 *   sockets: { chat: ws("/chat", (socket) => {
 *     socket.on("message", (m) => socket.send({ echo: String(m) }));
 *   }) }
 */

import { createHash } from "node:crypto";
import type { Duplex } from "node:stream";
import type { IncomingMessage } from "node:http";
import type { ApplicationConfig, RouterConfig, SocketConfig, WsSocket } from "./warp.types.ts";
import { joinPath, matchPath } from "./warp.utils.ts";

const WS_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";

/** ws("/chat", handler) — фабрика конфига для sockets роутера. */
export function ws(path: string, handler: SocketConfig["handler"]): SocketConfig {
	return { path, handler };
}

export type WsRoute = { path: string; handler: SocketConfig["handler"] };

/** ws-маршруты из дерева роутеров (basePath учитывается; дубликаты — ошибка старта). */
export function getWsRoutes(app: ApplicationConfig): WsRoute[] {
	const routes: WsRoute[] = [];
	const seen = new Set<string>();
	const visit = (routers: Record<string, RouterConfig> | undefined, prefix: string) => {
		for (const router of Object.values(routers ?? {})) {
			if (!router) continue;
			const routerPath = joinPath(prefix, router.path ?? "/");
			for (const socket of Object.values(router.sockets ?? {})) {
				const fullPath = joinPath(routerPath, socket.path ?? "/");
				if (seen.has(fullPath)) throw new Error(`warp: дубликат ws-маршрута ${fullPath}`);
				seen.add(fullPath);
				routes.push({ path: fullPath, handler: socket.handler });
			}
			visit(router.routers, routerPath);
		}
	};
	visit(app?.routers, app?.basePath ?? "/");
	return routes;
}

function acceptKey(key: string): string {
	return createHash("sha1").update(key + WS_GUID).digest("base64");
}

/** Серверный кадр: FIN=1, без маски — маскировать обязан клиент. */
function encodeFrame(opcode: number, payload: Buffer): Buffer {
	const len = payload.length;
	if (len < 126) return Buffer.concat([Buffer.from([0x80 | opcode, len]), payload]);
	if (len < 65536) {
		const header = Buffer.alloc(4);
		header[0] = 0x80 | opcode;
		header[1] = 126;
		header.writeUInt16BE(len, 2);
		return Buffer.concat([header, payload]);
	}
	const header = Buffer.alloc(10);
	header[0] = 0x80 | opcode;
	header[1] = 127;
	header.writeBigUInt64BE(BigInt(len), 2);
	return Buffer.concat([header, payload]);
}

type Frame = { opcode: number; fin: boolean; payload: Buffer };

class WsSocketImpl implements WsSocket {
	private buffer = Buffer.alloc(0);
	private fragParts: Buffer[] | null = null;
	private fragOpcode = 0;
	private closed = false;
	private messageCb: ((data: string | Buffer) => void) | null = null;
	private closeCb: (() => void) | null = null;

	constructor(private socket: Duplex) {}

	on(event: "message", cb: (data: string | Buffer) => void): void;
	on(event: "close", cb: () => void): void;
	on(event: string, cb: unknown): void {
		if (event === "message") this.messageCb = cb as (data: string | Buffer) => void;
		if (event === "close") this.closeCb = cb as () => void;
	}

	send(data: unknown): void {
		if (this.closed) return;
		if (Buffer.isBuffer(data)) {
			this.socket.write(encodeFrame(0x2, data));
			return;
		}
		const text = typeof data === "string" ? data : JSON.stringify(data);
		this.socket.write(encodeFrame(0x1, Buffer.from(text, "utf8")));
	}

	close(code = 1000, reason = ""): void {
		if (this.closed) return;
		const body = Buffer.alloc(2 + Buffer.byteLength(reason));
		body.writeUInt16BE(code, 0);
		body.write(reason, 2);
		this.socket.write(encodeFrame(0x8, body));
		this.socket.end();
		this.emitClose();
	}

	/** Докормили входной поток — разобрали все целые кадры (кадры приходят кусками). */
	feed(chunk: Buffer): void {
		this.buffer = Buffer.concat([this.buffer, chunk]);
		for (;;) {
			const frame = this.tryParse();
			if (!frame) return;
			this.onFrame(frame);
		}
	}

	/** Один целый кадр или null, если данных пока мало. */
	private tryParse(): Frame | null {
		const buf = this.buffer;
		if (buf.length < 2) return null;
		const fin = (buf[0] & 0x80) !== 0;
		const opcode = buf[0] & 0x0f;
		const masked = (buf[1] & 0x80) !== 0;
		let len = buf[1] & 0x7f;
		let offset = 2;
		if (len === 126) {
			if (buf.length < 4) return null;
			len = buf.readUInt16BE(2);
			offset = 4;
		} else if (len === 127) {
			if (buf.length < 10) return null;
			len = Number(buf.readBigUInt64BE(2));
			offset = 10;
		}
		const maskLen = masked ? 4 : 0;
		if (buf.length < offset + maskLen + len) return null;
		// Копия payload: unmask мутирует его, а хвост буфера разделяет память.
		let payload = Buffer.from(buf.subarray(offset + maskLen, offset + maskLen + len));
		if (masked) {
			const mask = buf.subarray(offset, offset + 4);
			for (let i = 0; i < len; i++) payload[i] ^= mask[i % 4];
		}
		this.buffer = buf.subarray(offset + maskLen + len);
		return { opcode, fin, payload };
	}

	private onFrame({ opcode, fin, payload }: Frame): void {
		if (opcode === 0x8) {
			// close: подтверждаем своим close-кадром и закрываемся
			this.socket.end();
			this.emitClose();
			return;
		}
		if (opcode === 0x9) {
			this.socket.write(encodeFrame(0xa, payload)); // ping → pong
			return;
		}
		if (opcode === 0xa) return; // pong
		if (opcode === 0x0) {
			// continuation: копим фрагменты до fin
			if (this.fragParts) {
				this.fragParts.push(payload);
				if (fin) {
					const full = Buffer.concat(this.fragParts);
					const op = this.fragOpcode;
					this.fragParts = null;
					this.deliver(op, full);
				}
			}
			return;
		}
		if (!fin) {
			this.fragParts = [payload];
			this.fragOpcode = opcode;
			return;
		}
		this.deliver(opcode, payload);
	}

	private deliver(opcode: number, payload: Buffer): void {
		this.messageCb?.(opcode === 0x2 ? payload : payload.toString("utf8"));
	}

	/** Соединение закрылось на уровне TCP. */
	handleDisconnect(): void {
		this.emitClose();
	}

	private emitClose(): void {
		if (this.closed) return;
		this.closed = true;
		this.closeCb?.();
	}
}

/** Апгрейд HTTP до WebSocket: handshake → обёртка сокета → handler. */
export function handleUpgrade(options: {
	routes: WsRoute[];
	req: IncomingMessage;
	socket: Duplex;
	head: Buffer;
}): void {
	const { routes, req, socket, head } = options;
	const key = req.headers["sec-websocket-key"];
	const upgrade = String(req.headers.upgrade ?? "").toLowerCase();
	if (upgrade !== "websocket" || typeof key !== "string") {
		socket.write("HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n");
		socket.destroy();
		return;
	}

	const url = new URL(req.url ?? "/", "http://localhost");
	let matched: { route: WsRoute; params: Record<string, string> } | null = null;
	for (const route of routes) {
		const params = matchPath(route.path, url.pathname);
		if (params) {
			matched = { route, params };
			break;
		}
	}
	if (!matched) {
		socket.write("HTTP/1.1 404 Not Found\r\nConnection: close\r\n\r\n");
		socket.destroy();
		return;
	}

	socket.write(
		"HTTP/1.1 101 Switching Protocols\r\n" +
			"Upgrade: websocket\r\n" +
			"Connection: Upgrade\r\n" +
			`Sec-WebSocket-Accept: ${acceptKey(key)}\r\n\r\n`,
	);

	const ws = new WsSocketImpl(socket);
	if (head.length > 0) ws.feed(head);
	socket.on("data", (chunk: Buffer) => ws.feed(chunk));
	socket.on("close", () => ws.handleDisconnect());
	socket.on("error", () => ws.handleDisconnect());
	void matched.route.handler(ws, {
		params: matched.params,
		query: Object.fromEntries(url.searchParams.entries()),
	});
}
