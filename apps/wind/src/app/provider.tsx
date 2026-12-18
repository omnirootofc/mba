import { BottomNavigation, Flex, useMediaQuery } from "@kane-ui/react";
import { IconHome, IconMap } from "@tabler/icons-react";
import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { Sheets } from "@/app/sheets.tsx";
import { Header } from "@/components/Header.tsx";

const classes = {} as any;

export const GlobalProvider = () => {
	const path = useLocation().pathname;
	const [isBig] = useMediaQuery(["(min-width: 500px)"]);

	return (
		<Flex id="container" direction={"column"} w={"100dvw"} h={"100dvh"} pos={"relative"}>
			<Header />
			<BottomNavigation.Root
				position={"absolute"}
				bg={"bg-alt"}
				backdropFilter={"blur(4px)"}
				top={isBig ? 50 : "unset"}
				bottom={isBig ? "unset" : 20}
			>
				<BottomNavigation.Item
					title="Home"
					icon={<IconHome />}
					asLink={<Link to={"/"} />}
					isActive={path == "/"}
					color={"bg-alt-text"}
				/>
				<BottomNavigation.Item
					title="Locations"
					icon={<IconMap />}
					asLink={<Link to={"/locations"} />}
					isActive={path == "/locations"}
					color={"bg-alt-text"}
				/>
			</BottomNavigation.Root>
			<Flex as={"main"} overflow={"hidden"} overflowY={"scroll"}>
				<Outlet />
			</Flex>
			<Sheets />
		</Flex>
	);
};

// export const RootLayout = () => {

// 	return (
// 		<Flex
// 			id="container"
// 			direction={"column"}
// 			w={{ base: "100dvw", md: "500px" }}
// 			h={"100dvh"}
// 			bg={"bg"}
// 			p={"0px"}
// 			position={"relative"}
// 		>
// 			<Header />
// 			<Flex as={"main"} h={"100%"}>
// 				<Outlet />
// 			</Flex>

// 			{/* <Flex
// 				direction={"column"}
// 				gap={"8px"}
// 				w={"calc((100dvw - 500px) / 2)"}
// 				p={"4px"}
// 				pos={"fixed"}
// 				left={0}
// 				top={"50%"}
// 				translate={"0 -50%"}
// 				visibility={isBig ? "visible" : "hidden"}
// 			>
// 				<Typo>I know how to make websites responsive :)</Typo>

// 				<Typo>The site not adopted for desktop because design not ready.</Typo>

// 				<Typo>(min-width: 500px): true</Typo>
// 			</Flex> */}
// 		</Flex>
// 	);
// };
