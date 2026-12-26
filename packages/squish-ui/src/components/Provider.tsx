import { type ReactNode } from "react";
import type { Theme } from "../core/theme.ts";

interface SquishUIProviderOptions {
	theme?: Theme;
	colorMode?: "system" | "light" | "dark";
	children?: ReactNode;
}

export const SquishUIProvider = ({ theme, colorMode = "system", children }: SquishUIProviderOptions) => {};
