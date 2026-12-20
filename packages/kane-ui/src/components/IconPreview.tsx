import type { IconProps } from "@phosphor-icons/react";
import { Suspense } from "react";
import { resolveIconComponent } from "../assets/icons.ts";

type IconPropsWithName = IconProps & { name: string };

export function IconPreview({ name, ...props }: IconPropsWithName) {
	const Component = resolveIconComponent(name || "Question");

	return (
		<Suspense
			fallback={
				<span style={{ width: props.size ?? 20, height: props.size ?? 20, display: "inline-block" }} />
			}
		>
			<Component {...props} />
		</Suspense>
	);
}
