import type { IconProps } from "@phosphor-icons/react";
import { type ComponentType, type LazyExoticComponent, lazy } from "react";

type IconModule = Record<string, ComponentType<IconProps> | undefined>;
type LazyIconComponent = LazyExoticComponent<ComponentType<IconProps>>;

const modules = import.meta.glob<IconModule>("/node_modules/@phosphor-icons/react/dist/csr/*.es.js");

const loaders = new Map<string, () => Promise<{ default: ComponentType<IconProps> }>>();
const componentCache = new Map<string, LazyIconComponent>();

for (const [path, loadModule] of Object.entries(modules)) {
	const key = path.split("/").pop()?.replace(".es.js", "");
	if (!key) continue;

	loaders.set(key, async () => {
		const mod = await loadModule();
		const Icon = mod[`${key}Icon`] ?? mod[key] ?? mod.default;
		if (!Icon) {
			throw new Error(`Icon export not found for ${key}`);
		}
		return { default: Icon };
	});
}

export const iconNames: readonly string[] = Array.from(loaders.keys()).sort();

export function resolveIconComponent(name: string): LazyIconComponent {
	const normalized = name.endsWith("Icon") ? name.slice(0, -4) : name;
	const cached = componentCache.get(normalized);
	if (cached) return cached;

	const loader = loaders.get(normalized);
	if (!loader) {
		throw new Error(`Unknown icon: ${name}`);
	}

	const component = lazy(loader);
	componentCache.set(normalized, component);
	return component;
}
