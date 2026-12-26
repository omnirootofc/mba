import { Flex, IconButton, SplitRow, Typo } from "@kane-ui/react";
import { Flag } from "@tabler/flags-react";
import { IconHeart, IconHeartFilled } from "@tabler/icons-react";
import type { OMLocation } from "@/shared/lib/openmeteo.ts";
import { useLocations } from "@/shared/stores/global.store";

interface CityProps {
	location: OMLocation;
}

export const LocationItem = ({ location, ...rest }: CityProps) => {
	const { isLocationExist, toggleLocation, selectedLocation, setSelectedLocation } = useLocations();

	const isAddedLocation = isLocationExist(location.id);
	const isSelectedLocation = selectedLocation?.id === location.id;

	const onAddLocationClick = () => {
		toggleLocation(location);
	};

	return (
		<SplitRow.Root
			w={"100%"}
			color={isSelectedLocation ? "primary-text !important" : "text !important"}
			bg={isSelectedLocation ? "primary !important" : "neutral !important"}
			onClick={() => setSelectedLocation(location)}
			{...rest}
		>
			<SplitRow.Item align={"center"} gap={"8px"}>
				<Flag name={location.country_code.toLocaleLowerCase() || ("unknown" as any)} />
				<Flex direction={"column"} gap={"4px"}>
					<Typo variant="headline">{location.name}</Typo>
					<Typo variant="subtext">{location.country}</Typo>
				</Flex>
			</SplitRow.Item>
			<SplitRow.Item>
				<Typo variant="subtext">
					{location.latitude} / {location.longitude}
				</Typo>
				<IconButton
					palette="neutral-high"
					color={selectedLocation ? "black" : isAddedLocation ? "primary" : "text"}
					onClick={(e) => {
						e.stopPropagation();
						onAddLocationClick();
					}}
				>
					{isAddedLocation ? <IconHeartFilled /> : <IconHeart />}
				</IconButton>
			</SplitRow.Item>
		</SplitRow.Root>
	);
};

// const getCenteredBarStyle = (temp: number, allTemps: number[]) => {
// 	if (allTemps.length === 0) return 50;

// 	const avgTemp = allTemps.reduce((sum, t) => sum + t, 0) / allTemps.length;

// 	const deviation = temp - avgTemp;

// 	const sensitivity = 10;

// 	let width = 50 + deviation * sensitivity;

// 	return Math.min(Math.max(width, 20), 85);
// };

// const getNormalizeTemperature = (temp: number, min: number, max: number) => {
// 	if (min === max) return 50;
// 	return ((temp - min) / (max - min)) * 100;
// };
