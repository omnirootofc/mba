import { Flex, List, Sheet, Typo } from "@kane-ui/react";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { LocationItem } from "@/components/LocationItem.tsx";
import { useSheets } from "@/shared/hooks/useSheets.tsx";
import { openmeteo } from "@/shared/lib/openmeteo.ts";

const useDebouncedValue = (value: any, delay: number) => {
	const [debounced, setDebounced] = useState(value);
	const timerRef = useRef<ReturnType<typeof setTimeout>>(null);

	useEffect(() => {
		if (timerRef.current) {
			clearTimeout(timerRef.current);
		}
		timerRef.current = setTimeout(() => {}, delay);
		return () => clearTimeout(timerRef.current as number);
	}, [value]);

	return [debounced];
};

export const LocationsSearchSheet = () => {
	const { isOpen, set } = useSheets("locations", "search");

	const [searchValue, setSearchValue] = useState("");
	const [debouncedSearchValue] = useDebouncedValue(searchValue, 800);

	const {
		data: searchedLocations,
		isFetching,
		refetch,
	} = useQuery({
		queryKey: ["search", "locations", debouncedSearchValue],
		queryFn: async () => {
			const data = await openmeteo.searchLocations({
				name: debouncedSearchValue,
				count: 10,
				language: "ru",
				format: "json",
			});
			return data.results;
		},
		enabled: false,
	});

	useEffect(() => {
		if (!(debouncedSearchValue.length >= 2)) return;
		refetch();
	}, [debouncedSearchValue]);

	return (
		<Sheet isOpen={isOpen} onChange={set} title="Add Location" onSubmit={() => console.log("hi")}>
			<Flex
				w={"100%"}
				bg={"bg-high"}
				borderRadius={"12px"}
				p={"8px"}
				color={"text"}
				// border={"2px solid {colors.primary}"}
				_focus={{
					outline: "2px solid {colors.primary}",
					// border: "2px solid {colors.primary}",
				}}
				_placeholder={{ color: "subtext" }}
				asChild
			>
				<input
					placeholder="City name"
					type="search"
					value={searchValue}
					onChange={(e) => setSearchValue(e.target.value)}
				/>
			</Flex>
			{isFetching && <Typo color={"subtext"}>Loading...</Typo>}
			{!isFetching && (
				<List.Root overflowY={"scroll"} maxH={"450px"}>
					{searchedLocations?.map((location) => {
						return (
							<List.Item key={location.id} asChild>
								<LocationItem location={location} />
							</List.Item>
						);
					})}
				</List.Root>
			)}
		</Sheet>
	);
};
