import { Button, Flex, IconButton, Typo } from "@kane-ui/react";
import { IconRefresh } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Fragment } from "react";
import { LocationItem } from "@/components/LocationItem.tsx";
import { WeatherCurrent } from "@/components/WeatherCurrent.tsx";
import { WeatherDaily } from "@/components/WeatherDaily.tsx";
import { type OMWeatherResponseSelected, openmeteo } from "@/shared/lib/openmeteo.ts";
import { useLocations } from "@/shared/stores/global.store";

export type WindWeather = OMWeatherResponseSelected<{
	current: {
		temperature_2m: true;
		apparent_temperature: true;
		wind_speed_10m: true;
	};
	daily: {
		temperature_2m_min: true;
		temperature_2m_max: true;
	};
}>;

export const HomePage = () => {
	const { selectedLocation } = useLocations();
	const {
		data: weather,
		isFetched,
		isFetching,
		refetch,
	} = useQuery({
		queryKey: ["get", "weather", selectedLocation?.id],
		queryFn: async () => {
			const data = await openmeteo.getWeather({
				latitude: selectedLocation?.latitude!,
				longitude: selectedLocation?.longitude!,
				timezone: selectedLocation?.timezone!,
				current: {
					temperature_2m: true,
					apparent_temperature: true,
					wind_speed_10m: true,
				},
				daily: {
					temperature_2m_min: true,
					temperature_2m_max: true,
				},
			});
			return data;
		},
		enabled: !!selectedLocation,
	});

	console.log(weather);

	return (
		<Fragment>
			{selectedLocation && (
				<Flex w={"100%"} justify={"space-between"} align={"center"} gap={"8px"}>
					<Flex
						borderRadius={"24px"}
						p={"8px 12px"}
						color={"text !important"}
						bg={"neutral !important"}
						asChild
					>
						<LocationItem location={selectedLocation} />
					</Flex>
					<Flex>
						<IconButton size="lg" onClick={() => refetch()}>
							<IconRefresh />
						</IconButton>
					</Flex>
				</Flex>
			)}

			{!selectedLocation && (
				<Button palette="primary" asChild>
					<Link to="/locations">Add location</Link>
				</Button>
			)}

			{isFetching && <Typo>Loading...</Typo>}

			{weather?.current && <WeatherCurrent weather={weather} />}
			{weather?.daily && <WeatherDaily weather={weather} />}
		</Fragment>
	);
};
