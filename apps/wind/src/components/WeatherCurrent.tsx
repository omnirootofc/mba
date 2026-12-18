import type { WindWeather } from "@/app/pages/HomePage.tsx";
import { Flex, Typo } from "@kane-ui/react";

interface WeatherCurrentProps {
	weather: WindWeather;
}

export const WeatherCurrent = ({ weather }: WeatherCurrentProps) => {
	if (!weather.current) return;
	return (
		<Flex w={"100%"} direction={"column"}>
			<Flex w={"100%"} justify={"space-between"} align={"center"}>
				<Flex w={"100%"} direction={"column"} gap={"4px"} bg={"bg-high"} p={"12px"} borderRadius={"12px"}>
					<Typo variant="title">
						{weather.current.temperature_2m} {weather.current_units.temperature_2m}
					</Typo>
					<Typo>
						Feels like {weather.current.apparent_temperature} {weather.current_units.apparent_temperature}
					</Typo>
				</Flex>
				{/* <Flex></Flex> */}
			</Flex>
		</Flex>
	);
};
