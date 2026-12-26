import { type JSX, type Ref, useEffect, useId, useLayoutEffect, useRef } from "react";

export type StylePrimitive = string | number | null | undefined;

export type StyleSelectors = {
	"&"?: StyleObject;
	[selector: `:${string}`]: StyleObject | StylePrimitive;
	[selector: `&:${string}`]: StyleObject | StylePrimitive;
	[selector: `& ${string}`]: StyleObject | StylePrimitive;
	[selector: `@${string}`]: StyleObject;
};

export type StyleObject = {
	[K: string]: StylePrimitive | StyleObject;
} & StyleSelectors;

export type SqElementProps<T extends keyof JSX.IntrinsicElements> = Omit<
	JSX.IntrinsicElements[T],
	"style" | "className"
> & {
	className?: string;
	style?: StyleObject;
};

export type SqComponent<T extends keyof JSX.IntrinsicElements, OwnProps = {}> = SqElementProps<T> &
	OwnProps & {
		as?: T;
		ref?: Ref<unknown>;
	};

type StyleEntry = {
	el: HTMLStyleElement;
	refs: number;
	css: string;
};

const registry = new Map<string, StyleEntry>();
let observerStarted = false;

function toKebab(prop: string): string {
	if (prop.startsWith("--")) return prop;
	return prop.replace(/[A-Z]/g, (ch) => `-${ch.toLowerCase()}`);
}

function sanitizeValue(val: string | number): string {
	return String(val).replace(/<\/style/gi, "<\\/style");
}

function compileRules(selector: string, obj: StyleObject): string {
	let decls = "";
	let blocks = "";

	for (const [key, rawVal] of Object.entries(obj)) {
		if (rawVal == null) continue;

		if (typeof rawVal === "object") {
			if (key.startsWith("@")) {
				const inner = compileRules(selector, rawVal as StyleObject);
				if (inner) blocks += `${key}{${inner}}`;
				continue;
			}

			const nextSelector = key.includes("&")
				? key.replaceAll("&", selector)
				: key.startsWith(":")
					? `${selector}${key}`
					: `${selector} ${key}`;

			blocks += compileRules(nextSelector, rawVal as StyleObject);
			continue;
		}

		decls += `${toKebab(key)}:${sanitizeValue(rawVal)};`;
	}

	const own = decls ? `${selector}{${decls}}` : "";
	return own + blocks;
}

function cleanupUnused(): void {
	if (typeof document === "undefined") return;
	for (const [id, entry] of registry) {
		if (entry.refs <= 0 && !document.querySelector(`[data-sq="${id}"]`)) {
			entry.el.remove();
			registry.delete(id);
		}
	}
}

function ensureObserver(): void {
	if (observerStarted || typeof document === "undefined" || !document.body) return;
	observerStarted = true;

	const observer = new MutationObserver(() => {
		cleanupUnused();
	});

	observer.observe(document.body, { childList: true, subtree: true });
}

function mountStyle(id: string, css: string): void {
	if (typeof document === "undefined") return;
	ensureObserver();

	const existing = registry.get(id);
	if (existing) {
		existing.refs += 1;
		if (existing.css !== css) {
			existing.css = css;
			existing.el.textContent = css;
		}
		return;
	}

	const el = document.createElement("style");
	el.setAttribute("data-sq-style", id);
	el.textContent = css;
	document.head.appendChild(el);
	registry.set(id, { el, refs: 1, css });
}

function releaseStyle(id: string): void {
	const entry = registry.get(id);
	if (!entry) return;
	entry.refs -= 1;
	if (entry.refs <= 0) {
		queueMicrotask(cleanupUnused);
	}
}

export function mergeStyles(...styles: Array<StyleObject | undefined>): StyleObject | undefined {
	const defined = styles.filter(Boolean) as StyleObject[];
	if (defined.length === 0) return undefined;
	if (defined.length === 1) return defined[0];

	const out: Record<string, unknown> = {};
	for (const layer of defined) {
		for (const [key, val] of Object.entries(layer)) {
			if (val === undefined) continue;
			const prev = out[key];
			if (prev && typeof prev === "object" && val && typeof val === "object") {
				out[key] = mergeStyles(prev as StyleObject, val as StyleObject);
			} else {
				out[key] = val;
			}
		}
	}
	return out as StyleObject;
}

export function useSqStyle(style?: StyleObject) {
	const uid = useId().replace(/:/g, "");
	const className = `sq-${uid}`;
	const activeIdRef = useRef<string | null>(null);
	const serialized = style ? JSON.stringify(style) : "";

	useLayoutEffect(() => {
		if (!style || !serialized) {
			if (activeIdRef.current) {
				releaseStyle(activeIdRef.current);
				activeIdRef.current = null;
			}
			return;
		}

		const css = compileRules(`.${className}`, style);
		if (!css) return;

		mountStyle(uid, css);
		activeIdRef.current = uid;

		return () => {
			releaseStyle(uid);
			activeIdRef.current = null;
		};
	}, [uid, serialized, className, style]);

	useEffect(() => cleanupUnused, []);

	return {
		className: style ? className : undefined,
		dataSq: style ? uid : undefined,
	};
}
