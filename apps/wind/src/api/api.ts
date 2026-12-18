import { createQuery } from "@kane-ui/utils";
import { QueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";

export const client = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnReconnect: true,
			retryDelay: 20000,
			staleTime: 5 * 60 * 1000,
			refetchOnWindowFocus: false,
		},
	},
});

interface UseCitySearchOptions {
	name: string;
}

interface CitySearchResult {
	generationtime_ms: number;
	results: City[];
}

export interface City {
	admin1: string;
	admin1_id: number;
	country: string;
	country_code: string;
	country_id: number;
	elevation: number;
	feature_code: string;
	id: number;
	latitude: number;
	longitude: number;
	name: string;
	population: number;
	timezone: string;
}

export const useCitySearch = createQuery<UseCitySearchOptions, City[]>()({
	name: "city_search",
	queryKey: (params) => [params],
	queryFn: async ({ name }) => {
		// const url = new URL("https://api.open-meteo.com/v1/forecast");
		const url = new URL(
			`https://geocoding-api.open-meteo.com/v1/search?name=${name}&count=5&language=ru&format=json`,
		);
		// https://geocoding-api.open-meteo.com/v1/search?name=Berlin&count=10&language=en&format=json
		const res = await fetch(url);
		const data = (await res.json()) as CitySearchResult;
		return data.results;
		// WEATHER SEARCH QUERIES
		// url.searchParams.set("current", "temperature_2m");
		// url.searchParams.set("daily", ["temperature_2m_min", "temperature_2m_max"].join(","));
	},
});

interface UseWeatherGetOptions {
	latitude: number;
	longitude: number;
	timezone: string;
}

interface Weather {
	latitude: number;
	longitude: number;
	generationtime_ms: number;
	utc_offset_seconds: number;
	timezone: string;
	timezone_abbreviation: string;
	elevation: number;
	current_units: { time: string; interval: string; temperature_2m: string };
	current: { time: string; interval: number; temperature_2m: number };
	daily_units: { time: string; temperature_2m_max: string; temperature_2m_min: string };
	hourly: {
		time: string[];
		temperature_2m: number[];
		// temperature_2m: number[];
	};
}

export const useWeatherGet = createQuery<UseWeatherGetOptions, Weather>()({
	name: "weather",
	queryKey: (params) => [params],
	queryFn: async ({ latitude, longitude, timezone }) => {
		const url = new URL("https://api.open-meteo.com/v1/forecast");
		const currentDate = dayjs().format("YYYY-MM-DD");
		// WEATHER SEARCH QUERIES
		url.searchParams.set("latitude", String(latitude));
		url.searchParams.set("longitude", String(longitude));
		url.searchParams.set("timezone", timezone);
		url.searchParams.set("start_date", currentDate);
		url.searchParams.set("end_date", currentDate);

		url.searchParams.set("current", "temperature_2m");
		url.searchParams.set("hourly", "temperature_2m");
		const res = await fetch(url);
		const data = await res.json();
		return data;
	},
});

// const fakeBKLData = [
//
// 	{
// 		latitude: 55.06791,
// 		longitude: 38.808846,
// 		generationtime_ms: 0.2589225769042969,
// 		utc_offset_seconds: 10800,
// 		timezone: "Europe/Moscow",
// 		timezone_abbreviation: "GMT+3",
// 		elevation: 143.0,
// 		location_id: 1,
// 		current_units: { time: "iso8601", interval: "seconds", temperature_2m: "°C" },
// 		current: { time: "2026-10-16T19:45", interval: 900, temperature_2m: 11.8 },
// 		daily_units: { time: "iso8601", temperature_2m_max: "°C", temperature_2m_min: "°C" },
// 		daily: {
// 			time: ["2026-10-16"],
// 			temperature_2m_max: [17.3],
// 			temperature_2m_min: [9.8],
// 		},
// 	},
// 	{
// 		latitude: 54.976776,
// 		longitude: 38.986145,
// 		generationtime_ms: 0.05888938903808594,
// 		utc_offset_seconds: 10800,
// 		timezone: "Europe/Moscow",
// 		timezone_abbreviation: "GMT+3",
// 		elevation: 142.0,
// 		location_id: 2,
// 		current_units: { time: "iso8601", interval: "seconds", temperature_2m: "°C" },
// 		current: { time: "2026-10-16T19:45", interval: 900, temperature_2m: 11.6 },
// 		daily_units: { time: "iso8601", temperature_2m_max: "°C", temperature_2m_min: "°C" },
// 		daily: {
// 			time: ["2026-10-16"],
// 			temperature_2m_max: [16.9],
// 			temperature_2m_min: [9.8],
// 		},
// 	},
// ];
// const { data: om_temperatues } = useQuery<Weather[]>({
// 	queryKey: ["get_weathers"],
// 	queryFn: async () => {
// 		const url = new URL("https://api.open-meteo.com/v1/forecast");
// 		// MAYBE USE SOA
// 		url.searchParams.set("latitude", cities.map((c) => c.lati).join(","));
// 		url.searchParams.set("longitude", cities.map((c) => c.long).join(","));
// 		url.searchParams.set("timezone", cities.map((c) => c.timezone).join(","));
// 		url.searchParams.set("start_date", cities.map(() => currentDate).join(","));
// 		url.searchParams.set("end_date", cities.map(() => currentDate).join(","));

// 		// WEATHER QUERIES
// 		url.searchParams.set("current", "temperature_2m");

// 		url.searchParams.set(
// 			"daily",
// 			["temperature_2m_min", "temperature_2m_max"].join(","),
// 		);
// 		const res = await fetch(url);
// 		https: return res.json();
// 	},
// });

// if (!om_temperatues) return;
// const allCurrentTemps = om_temperatues.map((item) => item.current.temperature_2m);
// console.log({ data });

// if (!data) return;
