export const omWeatherCodeDescription = {
	"0": "Clear sky",
	"1": "Mainly clear",
	"2": "Partly cloudy",
	"3": "Overcast",
	"45": "Fog",
	"48": "Depositing rime fog",
	"51": "Light drizzle",
	"53": "Moderate drizzle",
	"55": "Dense drizzle",
	"56": "Light freezing drizzle",
	"57": "Dense freezing drizzle",
	"61": "Slight rain",
	"63": "Moderate rain",
	"65": "Heavy rain",
	"66": "Light freezing rain",
	"67": "Heavy freezing rain",
	"71": "Slight snowfall",
	"73": "Moderate snowfall",
	"75": "Heavy snowfall",
	"77": "Snow grains",
	"80": "Slight rain showers",
	"81": "Moderate rain showers",
	"82": "Violent rain showers",
	"85": "Slight snow showers",
	"86": "Heavy snow showers",
	"95": "Thunderstorm",
	"96": "Thunderstorm with slight hail",
	"97": "Heavy thunderstorm",
	"99": "Thunderstorm with heavy hail",
};

interface OMErrorResponse {
	error: boolean;
	reason: string; // "Cannot initialize WeatherVariable from invalid String value tempeture_2m for key hourly"
}

export interface OMSearchLocationsOptions {
	/**
	 * Location name or postal code. Append a country or first-level administrative area after a comma to narrow the results. See matching rules and examples below.
	 */
	name: string;
	/**
	 * The number of search results to return. Up to 100 results can be retrieved. Country and administrative-area filters are applied before the result limit.
	 * @default count: 10
	 */
	count?: number;
	/**
	 * By default, results are returned as JSON. Alternatively, protobuf is supported for more efficient encoding and transfer. The .proto file to decode the protobuf message is available in the geocoding GitHub repository.
	 * - Protobuf not supported by this lib
	 */
	format?: "json" | "protobuf";
	/**
	 * Return translated results, if available, otherwise return english or the native location name. Lower-cased.
	 * @default language: en
	 */
	language?: string; //	en

	/**
	 * Only required to commercial use to access reserved API resources for customers. The server URL requires the prefix customer-. See pricing for more information.
	 */
	apikey?: string;
	/**
	 * ISO-3166-1 alpha2 country code, which the results will be filtered for. Use this parameter for unambiguous country-code filtering. It can be combined with a first-level administrative-area qualifier in name.
	 */
	countryCode?: string;
}

export interface OMLocation {
	id: number; // 2950159;
	name: string; // "Berlin";
	latitude: number; // 52.52437;
	longitude: number; //  13.41053;
	elevation: number; //  74.0;
	feature_code: string; // "PPLC";
	country_code: string; // "DE";
	admin1_id: number; // 2950157;
	admin2_id: number; // 0;
	admin3_id: number; // 6547383;
	admin4_id: number; // 6547539;
	timezone: string; // "Europe/Berlin";
	population: number; // 3426354;
	postcodes: string[]; // ["10967", "13347"];
	country_id: number; // 2921044;
	country: string; // "Deutschland";
	admin1: string; // "Berlin";
	admin2: string; // "";
	admin3: string; // "Berlin, Stadt";
	admin4: string; // "Berlin";
}

export interface OMSearchLocationsReponse {
	results: OMLocation[];
}

const searchLocations = async (options: OMSearchLocationsOptions) => {
	if (options.format === "protobuf") {
		throw new Error("Openemteo lib: protobuf not supported!");
	}

	const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
	url.searchParams.set("name", options.name);

	if (options.count !== undefined) {
		url.searchParams.set("count", String(options.count));
	}

	if (options.format !== undefined) {
		url.searchParams.set("format", String(options.format));
	}

	if (options.language !== undefined) {
		url.searchParams.set("language", String(options.language));
	}

	if (options.apikey !== undefined) {
		url.searchParams.set("apikey", String(options.apikey));
	}

	if (options.countryCode !== undefined) {
		url.searchParams.set("countryCode", String(options.countryCode));
	}

	const res = await fetch(url);
	const data = (await res.json()) as OMSearchLocationsReponse;
	return data;
};

const OM_WEATHER_CURRENT_VALUES = {
	time: undefined as unknown as string,
	interval: undefined as unknown as number,
	temperature_2m: undefined as unknown as number,
	relative_humidity_2m: undefined as unknown as number,
	apparent_temperature: undefined as unknown as number,
	is_day: undefined as unknown as number,
	precipitation: undefined as unknown as number,
	rain: undefined as unknown as number,
	showers: undefined as unknown as number,
	snowfall: undefined as unknown as number,
	weather_code: undefined as unknown as number,
	cloud_cover: undefined as unknown as number,
	pressure_msl: undefined as unknown as number,
	surface_pressure: undefined as unknown as number,
	wind_speed_10m: undefined as unknown as number,
	wind_direction_10m: undefined as unknown as number,
	wind_gusts_10m: undefined as unknown as number,
};

export type OMWeatherCurrent = typeof OM_WEATHER_CURRENT_VALUES;
export type OMWeatherCurrentKeys = keyof OMWeatherCurrent;

const OM_WEATHER_DAILY_VALUES = {
	time: undefined as unknown as string[],
	weather_code: undefined as unknown as number[],
	temperature_2m_max: undefined as unknown as number[],
	temperature_2m_min: undefined as unknown as number[],
	apparent_temperature_max: undefined as unknown as number[],
	apparent_temperature_min: undefined as unknown as number[],
	uv_index_max: undefined as unknown as number[],
	uv_index_clear_sky_max: undefined as unknown as number[],
	moon_phase: undefined as unknown as number[],
	moonset: undefined as unknown as string[],
	moonrise: undefined as unknown as string[],
	sunshine_duration: undefined as unknown as number[],
	daylight_duration: undefined as unknown as number[],
	sunrise: undefined as unknown as string[],
	sunset: undefined as unknown as string[],
	rain_sum: undefined as unknown as number[],
	showers_sum: undefined as unknown as number[],
	snowfall_sum: undefined as unknown as number[],
	precipitation_sum: undefined as unknown as number[],
	precipitation_hours: undefined as unknown as number[],
	precipitation_probability_max: undefined as unknown as number[],
	et0_fao_evapotranspiration: undefined as unknown as number[],
	shortwave_radiation_sum: undefined as unknown as number[],
	wind_direction_10m_dominant: undefined as unknown as number[],
	wind_gusts_10m_max: undefined as unknown as number[],
	wind_speed_10m_max: undefined as unknown as number[],
};

export type OMWeatherDaily = typeof OM_WEATHER_DAILY_VALUES;
export type OMWeatherDailyKeys = keyof OMWeatherDaily;

type OMWeatherCurrentSelected<TOptions> = TOptions extends { current: infer TCurrent }
	? TCurrent extends "all"
		? OMWeatherCurrent
		: TCurrent extends object
			? Pick<OMWeatherCurrent, Extract<keyof TCurrent, OMWeatherCurrentKeys>>
			: OMWeatherCurrent
	: OMWeatherCurrent;

type OMWeatherDailySelected<TOptions> = TOptions extends { daily: infer TDaily }
	? TDaily extends "all"
		? OMWeatherDaily
		: TDaily extends object
			? Pick<OMWeatherDaily, Extract<keyof TDaily, OMWeatherDailyKeys>>
			: OMWeatherDaily
	: OMWeatherDaily;

export type OMWeatherResponseSelected<TOptions> = Omit<
	OMWeatherResponse,
	"current" | "current_units" | "daily" | "daily_units"
> & {
	current: OMWeatherCurrentSelected<TOptions>;
	current_units: Record<keyof OMWeatherCurrentSelected<TOptions>, string>;
	daily: OMWeatherDailySelected<TOptions>;
	daily_units: Record<keyof OMWeatherDailySelected<TOptions>, string>;
};

export interface OMWeather {
	current: OMWeatherCurrent;
	current_units: Record<OMWeatherCurrentKeys, string>;
	daily: OMWeatherDaily;
	daily_units: Record<OMWeatherDailyKeys, string>;
}

export type OMWeatherResponse = {
	latitude: OMLocation["latitude"];
	longitude: OMLocation["longitude"];
	generationtime_ms: number;
	utc_offset_seconds: number;
	timezone: string;
	timezone_abbreviation: string;
	elevation: number;
} & OMWeather;

export type OMGetWeatherOptions = Pick<OMLocation, "latitude" | "longitude" | "timezone"> & {
	current?: "all" | Partial<Record<OMWeatherCurrentKeys, true>>;
	daily?: "all" | Partial<Record<OMWeatherDailyKeys, true>>;
};

const getWeather = async <const TOptions extends OMGetWeatherOptions>(
	options: TOptions,
): Promise<OMWeatherResponseSelected<TOptions>> => {
	const url = new URL("https://api.open-meteo.com/v1/forecast");

	url.searchParams.set("latitude", String(options.latitude));
	url.searchParams.set("longitude", String(options.longitude));

	if (options.current !== undefined) {
		const current =
			options.current === "all"
				? Object.keys(OM_WEATHER_CURRENT_VALUES).filter((k) => k !== "time" && k !== "interval")
				: Object.keys(options.current);

		url.searchParams.set("current", current.join(","));
	}

	if (options.daily !== undefined) {
		const daily =
			options.daily === "all"
				? Object.keys(OM_WEATHER_CURRENT_VALUES).filter((k) => k !== "time")
				: Object.keys(options.daily);

		url.searchParams.set("daily", daily.join(","));
	}

	const res = await fetch(url);
	const data = (await res.json()) as OMWeatherResponse;

	return data as OMWeatherResponseSelected<TOptions>;
};

export const openmeteo = {
	searchLocations,
	getWeather,
};
