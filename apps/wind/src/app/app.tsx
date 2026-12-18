import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/app/styles/app.css";
import { UIKitProvder } from "@kane-ui/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { client } from "@/api/api.ts";
import { router } from "@/app/router";

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<QueryClientProvider client={client}>
			<UIKitProvder>
				<RouterProvider router={router} />
			</UIKitProvder>
		</QueryClientProvider>
	</StrictMode>,
);
