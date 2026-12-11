import babel from "@rolldown/plugin-babel";

import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
	resolve: {
		alias: {
			"@": path.resolve(import.meta.dirname, "src"),
			"~": path.resolve(import.meta.dirname),
		},
		dedupe: ["react", "react-dom", "@tanstack/react-query"],
	},
	// build: { rolldownOptions: { external: "@kane-ui/utils" } },
	plugins: [
		react(),

		babel({ presets: [reactCompilerPreset()] }),
	],
});
