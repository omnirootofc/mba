import { Flex, List, Typo } from "@kane-ui/react";
import { capitalize } from "@kane-ui/utils";
import dayjs from "dayjs";
import type { WindWeather } from "@/app/pages/HomePage.tsx";

interface WeatherDailyProps {
	weather: WindWeather;
}

export const WeatherDaily = ({ weather }: WeatherDailyProps) => {
	const daysLength = weather.daily.temperature_2m_min.length;

	return (
		<Flex w={"100%"} h={"100%"}>
			<List.Root w={"100%"} h={"100%"} overflow={"hidden"}>
				{Array.from<number>({ length: daysLength })
					.fill(0)
					.map((_, index) => {
						return (
							<List.Item key={`${_}-${index}`} justify={"space-between"}>
								<Flex direction={"column"}>
									<Typo variant="headline">
										{capitalize(
											// @ts-expect-error fix typeing in openmeteo lib
											dayjs(weather.daily.time?.[index]).toDate().toLocaleString("ru", { weekday: "long" }),
										)}
									</Typo>
									<Typo>
										{/* @ts-expect-error fix typeing in openmeteo lib */}
										{dayjs(weather.daily.time?.[index]).toDate().toLocaleString("ru", { day: "numeric" })}
									</Typo>
								</Flex>
								<Flex gap={"4px"}>
									<Typo>{weather.daily?.temperature_2m_min?.[index]}</Typo>
									<Typo>/</Typo>
									<Typo>
										{weather.daily?.temperature_2m_max?.[index]}{" "}
										{weather.daily_units?.temperature_2m_max?.[index]}
									</Typo>
								</Flex>
							</List.Item>
						);
					})}
			</List.Root>
		</Flex>
	);
};
