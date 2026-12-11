import { UIKitProvder } from "@kane-ui/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/main.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { RouterProvider } from "@tanstack/react-router";
import { client } from "@/api/api.ts";
import { router } from "@/router.tsx";

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<QueryClientProvider client={client}>
			<UIKitProvder>
				<RouterProvider router={router} />
				<ReactQueryDevtools buttonPosition="bottom-left" />
			</UIKitProvder>
		</QueryClientProvider>
	</StrictMode>,
);
