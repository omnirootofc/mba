import react from "@vitejs/plugin-react";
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
	build: {
		rolldownOptions: {
			output: {
				manualChunks: (name) => {
					console.log(name);

					if (
						name.includes("@tanstack/react-form") ||
						name.includes("@tanstack/react-query") ||
						name.includes("@tanstack/react-router")
					) {
						return "tanstack-form-query-router";
					}
					if (name.includes("kane-ui")) {
						return "kane-ui";
					}

					if (name.includes("recharts")) {
						return "recharts";
					}

					if (name.includes("@tabler/flags-react")) {
						return "@tabler/flags-react";
					}
				},
			},
		},
	},
	plugins: [react()],
});
