import { type JSX } from "react";
import { type SqComponent, useSqStyle } from "../core/engine.ts";

export type BoxProps<T extends keyof JSX.IntrinsicElements = "div"> = SqComponent<T>;

export function Box<T extends keyof JSX.IntrinsicElements = "div">({
	as,
	className,
	style,
	...rest
}: BoxProps<T>) {
	const Tag = (as ?? "div") as "div";
	const sq = useSqStyle(style);
	const mergedClassName = [className, sq.className].filter(Boolean).join(" ") || undefined;

	return (
		<Tag {...(rest as any as JSX.IntrinsicElements["div"])} className={mergedClassName} data-sq={sq.dataSq} />
	);
}
