import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { OMLocation } from "@/shared/lib/openmeteo.ts";

interface GlobalStore {
	locations: OMLocation[];
	setLocations: (nextState: OMLocation[]) => void;

	selectedLocation?: OMLocation;
	setSelectedLocation: (nextLocation: OMLocation) => void;

	// toggleFavorite: (cityId: Favorite) => void;
}

// create(persist<GlobalStore>(() => ({}), { name: "" }));

export const useStore = create(
	persist<GlobalStore>(
		(set, get) => ({
			locations: [],
			setLocations: (nextState: OMLocation[]) => {
				set({ locations: nextState });
			},
			selectedLocation: undefined,
			setSelectedLocation: (nextLocation) => set({ selectedLocation: nextLocation }),
		}),
		{ name: "wind" },
	),
);

export const useLocations = () => {
	const { locations, setLocations, selectedLocation, setSelectedLocation } = useStore();

	const isLocationExist = (locationId: OMLocation["id"]) => {
		return Boolean(locations.find((l) => l.id === locationId));
	};

	const addLocation = (newLoaction: OMLocation) => {
		setLocations([...locations, newLoaction]);
	};

	const removeLocation = (locationId: OMLocation["id"]) => {
		setLocations(locations.filter((l) => l.id !== locationId));
	};

	const toggleLocation = (location: OMLocation) => {
		if (isLocationExist(location.id)) {
			removeLocation(location.id);
		} else {
			addLocation(location);
		}
	};

	return {
		selectedLocation,
		setSelectedLocation,
		locations,
		addLocation,
		removeLocation,
		toggleLocation,
		isLocationExist,
	};
};
