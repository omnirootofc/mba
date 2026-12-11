import { type ReactNode, useEffect } from "react";
import "./ModalsProvider.css";
export const ModalsProvider = ({ children }: { children: ReactNode }) => {
	useEffect(() => {
		const element = document.createElement("div");
		element.id = "modals-provider";
		document.body.append(element);

		return () => {
			document.body.removeChild(element);
		};
	}, []);

	return <>{children}</>;
};
