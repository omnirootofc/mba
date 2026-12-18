import { Fab, Flex, List } from "@kane-ui/react";
import { IconPlus } from "@tabler/icons-react";
import { AnimatePresence } from "motion/react";
import { Fragment } from "react";
import { LocationItem } from "@/components/LocationItem.tsx";
import { useSheets } from "@/shared/hooks/useSheets.tsx";
import { useLocations } from "@/shared/stores/global.store";

export const LocationsPage = () => {
	// const [isSearch, setIsSearch] = useState(false);

	const { locations } = useLocations();
	const locationsSearchSheet = useSheets("locations", "search");

	return (
		<Fragment>
			<Flex w={"100%"} align={"center"} gap={"4px"}>
				{/* <form
					style={{ width: "100%" }}
					onSubmit={(e) => {
						e.preventDefault();
						e.stopPropagation();
						search();
					}}
				> */}
				{/* <Select
						placeholder="Search city"
						// value={searchValue}
						searchValue={searchValue}
						onSearchChange={(v) => setSearchValue(v)}
						onSubmit={() => debouncedSearch()}
						variant="default"
						data={[
							{ value: "left", label: "Left" },
							{ value: "center", label: "Center" },
							{ value: "right", label: "Right" },
							{ value: "justify", label: "Justify" },
						]}
						// onChange={(v) => ""}
						renderOption={renderSelectOption}
						searchable
					/> */}
				{/* </form> */}
				{/* <Button h={"38px"} onClick={() => search()}>
					<IconSearch /> Search
				</Button> */}
			</Flex>
			{/* {!!searchValue.length && city_search?.length && (
				<List.Root>
					{city_search.map((city) => {
						return (
							<List.Item key={city.id} asChild>
								<CityItem city={city} />
							</List.Item>
						);
					})}
				</List.Root>
			)} */}
			<AnimatePresence>
				<List.Root>
					{locations.map((location, index) => {
						return (
							<List.Item key={location.id} asChild>
								<LocationItem location={location} />
							</List.Item>
						);
					})}
				</List.Root>
			</AnimatePresence>
			<Fab.Root>
				<Fab.Item palette="primary" onClick={() => locationsSearchSheet.open()}>
					<IconPlus />
				</Fab.Item>
			</Fab.Root>
		</Fragment>
	);
};
