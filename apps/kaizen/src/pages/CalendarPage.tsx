// import { Fragment, useRef, useState } from "react";
// import { addDays, type CalendarItem, type MonthCalendarApi, todayKey } from "@/components/Calendar.tsx";

import { Fragment } from "react/jsx-runtime";

// const makeDefaultItems = (): CalendarItem[] => {
// 	const t = todayKey();
// 	return [
// 		{ id: "seed-1", name: "Sprint planning", start: addDays(t, -2), end: addDays(t, 1) },
// 		{ id: "seed-2", name: "Code review", start: addDays(t, 1), end: addDays(t, 3) },
// 		{ id: "seed-3", name: "Release 1.0", start: addDays(t, 6), end: addDays(t, 12) },
// 		{ id: "seed-4", name: "1:1", start: addDays(t, 1), end: addDays(t, 1) },
// 		// без дат — попадут в drawer, тяните их на любую клетку
// 		{ id: "seed-5", name: "Багрепорт из бэклога" },
// 		{ id: "seed-6", name: "Идея для спринта" },
// 	];
// };

export const CalendarPage = () => {
	// const [items, setItems] = useState<CalendarItem[]>(makeDefaultItems);
	// const [drawerOpen, setDrawerOpen] = useState(true);
	// const apiRef = useRef<MonthCalendarApi | null>(null);
	// const unscheduled = items.filter((t) => !t.start || !t.end);

	return (
		<Fragment>
			123
			{/* <MonthCalendar
				items={items}
				apiRef={apiRef}
				// клик по элементу: здесь открывайте свой sheet
				onItemClick={(item) => console.log("open sheet:", item)}
				// drag/ресайз завершён — заменяем элемент в стейте
				onItemChange={(next) => setItems((prev) => prev.map((t) => (t.id === next.id ? next : t)))}
				// растянули по пустым клеткам — добавляем новый
				onItemCreate={({ start, end }) =>
					setItems((prev) => [...prev, { id: crypto.randomUUID(), name: "Новый элемент", start, end }])
				}
				// drop из drawer'а — назначаем даты существующему элементу
				onItemDrop={(item, range) =>
					setItems((prev) =>
						prev.map((t) => (t.id === item.id ? { ...t, start: range.start, end: range.end } : t)),
					)
				}
			/>

			<Flex
				position="absoulute"
				left={0}
				right={0}
				bottom={0}
				direction="column"
				bg="neutral"
				borderRadius="24px 24px 0 0"
				p="8px 12px 12px"
				boxShadow="0 -6px 24px rgba(15,23,42,.15)"
				zIndex={100}
			>
				<Flex
					justify="space-between"
					align="center"
					cursor="pointer"
					userSelect="none"
					py="4px"
					onClick={() => setDrawerOpen((v) => !v)}
				>
					<Text fontSize="sm" fontWeight="semibold">
						Нераспланированные ({unscheduled.length}) — тяните на дату
					</Text>
					<Icon as={drawerOpen ? IconChevronDown : IconChevronUp} boxSize={4} />
				</Flex>
				{drawerOpen && (
					<Flex gap="8px" wrap="wrap" maxH="18vh" overflowY="auto" pt="4px">
						{unscheduled.map((item) => (
							<Flex
								key={item.id}
								align="center"
								gap="8px"
								px="12px"
								py="8px"
								borderRadius="10px"
								bg="white"
								border="1px solid"
								borderColor="gray.200"
								boxShadow="0 1px 2px rgba(15,23,42,.12)"
								fontSize="xs"
								fontWeight="medium"
								cursor="grab"
								userSelect="none"
								touchAction="none"
								onPointerDown={(e) => apiRef.current?.startExternalDrag(item, e)}
							>
								<Flex w="8px" h="8px" borderRadius="2px" bg={colorOf(item)} flexShrink={0} />
								{item.name}
							</Flex>
						))}
					</Flex>
				)}
			</Flex> */}
		</Fragment>
	);
};
