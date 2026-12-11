import { ChakraProvider } from "@chakra-ui/react";
import { createContext, type ReactNode } from "react";
import kane_ui_system from "./theme.ts";
import "./styles/theme.css";
import { ModalsProvider } from "./components/Modal/ModalsProvider.tsx";

const uikitContext = createContext({});

interface UIKitProvderProps {
	children: ReactNode;
}

export const UIKitProvder = ({ children }: UIKitProvderProps) => {
	return (
		<uikitContext.Provider value={{}}>
			<ModalsProvider>
				<ChakraProvider value={kane_ui_system}>{children}</ChakraProvider>
			</ModalsProvider>
		</uikitContext.Provider>
	);
};
