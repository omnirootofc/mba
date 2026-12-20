// "use client";

// /**
//  * MonthCalendar — переиспользуемый календарь на месяц с drag & drop, ресайзом,
//  * созданием элементов растягиванием и приёмом «внешних» элементов (drawer).
//  * Полностью controlled: сам он ничего не хранит и не меняет — только рисует
//  * живое превью на время перетаскивания и зовёт ваши колбэки.
//  * Элементы универсальны (CalendarItem): задачи, события, брони — что угодно.
//  *
//  * КАК ЭТО РАБОТАЕТ — 5 механизмов:
//  *
//  * 1) СЕТКА. Месяц раскладывается по ISO-неделям (пн–вс): buildWeeks() даёт
//  *    weeks: string[][] (даты "YYYY-MM-DD"). Каждая неделя — SimpleGrid columns={7}
//  *    с position="relative". Внутри неё overlay (Flex, inset 0, pointerEvents="none"),
//  *    а в нём — бары элементов. Сегмент элемента в этой неделе:
//  *      left  = i    * ((100% + GAP) / 7)         ← i — индекс колонки
//  *      width = span * ((100% + GAP) / 7) − GAP   ← span — число дней
//  *    Это обычные style-пропсы Chakra: геометрия в JS не считается,
//  *    браузер сам пересчитывает её на любом экране.
//  *
//  * 2) СЕГМЕНТЫ И ЛЕЙНЫ. Элемент, пересекающий неделю, рисуется в каждой задетой
//  *    строке (края обрезаются по неделе, шеврон = продолжение). Внутри недели
//  *    сегменты сортируются по началу и каждый кладётся в первый «лейн» (ряд),
//  *    чей конец < начала сегмента (layoutWeek). Отсюда top = GRID_TOP + lane*LANE_H,
//  *    а высота строки = база + lanes*LANE_H. Элементы без start/end на сетке
//  *    не рисуются — их удобно держать в drawer'е «нераспланированных».
//  *
//  * 3) УКАЗАТЕЛЬ — маленький автомат состояний (тип Interaction):
//  *    pointerdown по бару → "drag" (anchor — день, за который схватили),
//  *    по ручке у края бара → "resize" (edge: start | end),
//  *    по пустой клетке → "create" (a — клетка нажатия).
//  *    pointermove: день под курсором находится hit-тестом по заранее измеренным
//  *    rect'ам строк (measureRows/dateAtPoint — чистая математика, без DOM-поиска):
//  *      drag   → сдвиг start/end на (день − anchor), кламп внутрь сетки;
//  *      resize → двигаем соответствующую границу к дню под курсором (≥ противоположной);
//  *      create → b = день под курсором (превью пунктирной рамки).
//  *    pointerup: drag/resize → onItemChange(next, prev, reason), а если даты
//  *    не изменились (это был клик) → onItemClick(item) — здесь вы открываете sheet;
//  *               create → onItemCreate({start, end}), а если это был клик — onDayClick(date).
//  *    Escape отменяет любое взаимодействие (pointercancel трактуется как pointerup).
//  *    Элементы меняются только через ваши колбэки: компонент рендерит ровно то,
//  *    что пришло в props.items (effectiveItems — лишь живое превью на время драга).
//  *
//  * 4) ДАТЫ. Вся математика в UTC над строками "YYYY-MM-DD" (toMs/fromMs/addDays/diffDays):
//  *    перевод часов не может «съесть» день, ISO-строки сравниваются как обычные строки.
//  *
//  * 5) ВНЕШНИЕ ЭЛЕМЕНТЫ (drawer). Родитель может тянуть элемент извне на дату:
//  *    на pointerdown своей пиллюли вызовите apiRef.current?.startExternalDrag(item, e)
//  *    — дальше календарь сам следит за pointermove/pointerup: показывает пунктирное
//  *    превью в строке дня под курсором (длина = исходная длительность или 1 день),
//  *    а на отпускании зовёт onItemDrop(item, { start, end }). Отпустили вне сетки
//  *    или нажали Esc — просто отмена, без колбэков. Готовый drawer — CalendarPage ниже.
//  *
//  * Использование:
//  *   const apiRef = useRef<MonthCalendarApi>(null);
//  *   <MonthCalendar
//  *     items={items}                                       // задачи/события; без дат = drawer
//  *     apiRef={apiRef}
//  *     onItemClick={(item) => openSheet(item)}             // клик по элементу на сетке
//  *     onItemChange={(next) => replace(next)}              // drag/ресайз завершён
//  *     onItemCreate={({ start, end }) => add(...)}         // растянули по клеткам
//  *     onItemDrop={(item, range) => assign(item, range)}   // drop из drawer'а на дату
//  *   />
//  * Готовый пример с drawer'ом — CalendarPage в конце файла.
//  */

// import { Button, Flex, Icon, IconButton, SimpleGrid, Text } from "@kane-ui/react";
// import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
// import dayjs from "dayjs";
// import isoWeek from "dayjs/plugin/isoWeek";
// import "dayjs/locale/ru";
// import {
// 	type ReactNode,
// 	type PointerEvent as ReactPointerEvent,
// 	type RefObject,
// 	useEffect,
// 	useMemo,
// 	useRef,
// 	useState,
// } from "react";

// dayjs.extend(isoWeek);

// // ─── Публичные типы ───

// export interface CalendarItem {
// 	id: string;
// 	name: string;
// 	/** даты "YYYY-MM-DD"; без дат элемент не рисуется на сетке (кейс drawer'а) */
// 	start?: string;
// 	/** "YYYY-MM-DD", включительно */
// 	end?: string;
// 	/** цвет бара; если не задан — берётся из палитры по hash(id) */
// 	color?: string;
// }

// /** элемент с гарантированными датами (то, что лежит на сетке) */
// export type DatedItem = CalendarItem & { start: string; end: string };

// /** API для внешних источников перетаскивания (drawer и т.п.) */
// export interface MonthCalendarApi {
// 	/** начать перенос извне; pointer — само событие pointerdown или {pointerId, clientX, clientY} */
// 	startExternalDrag: (
// 		item: CalendarItem,
// 		pointer: { pointerId: number; clientX: number; clientY: number },
// 	) => void;
// }

// export interface MonthCalendarProps {
// 	/** источник истины — ваш стейт; компонент рендерит ровно то, что передано */
// 	items: CalendarItem[];
// 	/** получить { startExternalDrag } для перетаскивания извне (drawer) */
// 	apiRef?: RefObject<MonthCalendarApi | null>;
// 	/** клик по бару без драга — открывайте здесь свой sheet/детали */
// 	onItemClick?: (item: CalendarItem) => void;
// 	/** завершён перенос или ресайз: next несёт новые start/end */
// 	onItemChange?: (next: CalendarItem, prev: CalendarItem, reason: "drag" | "resize") => void;
// 	/** растягивание по пустым клеткам; элемент добавьте сами */
// 	onItemCreate?: (range: { start: string; end: string }) => void;
// 	/** внешний элемент брошен на дату; назначьте ему даты сами */
// 	onItemDrop?: (item: CalendarItem, range: { start: string; end: string }) => void;
// 	/** клик по пустому дню */
// 	onDayClick?: (date: string) => void;
// 	/** контролируемый месяц (любой день нужного месяца); без него — внутреннее состояние */
// 	month?: dayjs.Dayjs;
// 	/** смена месяца стрелками и «Сегодня» */
// 	onMonthChange?: (month: dayjs.Dayjs) => void;
// 	/** локаль dayjs; нужен импорт `dayjs/locale/<locale>` (по умолчанию "ru") */
// 	locale?: string;
// 	className?: string;
// }

// // ─── Даты: вся математика в UTC над "YYYY-MM-DD" ───

// const DAY = 86_400_000;
// const pad = (n: number) => String(n).padStart(2, "0");
// const toMs = (key: string) => {
// 	const [y, m, d] = key.split("-").map(Number);
// 	return Date.UTC(y, m - 1, d);
// };
// export const fromMs = (ms: number) => {
// 	const t = new Date(ms);
// 	return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
// };
// export const addDays = (key: string, n: number) => fromMs(toMs(key) + n * DAY);
// export const diffDays = (a: string, b: string) => Math.round((toMs(a) - toMs(b)) / DAY);
// // ISO-даты сравниваются как обычные строки
// export const minDay = (a: string, b: string) => (a < b ? a : b);
// export const maxDay = (a: string, b: string) => (a > b ? a : b);
// export const isValidKey = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
// export const todayKey = () => dayjs().format("YYYY-MM-DD");

// // ─── Константы и формула колонок ───

// const GAP = 4; // синхронизировано с gap="4px" гридов ниже
// const BAR_H = 24;
// const LANE_H = 26; // бар + зазор
// const GRID_TOP = 30; // место под число дня
// const CELL_H = 92;
// const CREATE_ID = "__create__";
// const EXTERNAL_ID = "__external__";
// const PALETTE = ["#2563eb", "#7c3aed", "#db2777", "#d97706", "#059669", "#0891b2", "#dc2626", "#4f46e5"];

// const colLeft = (i: number) => `calc(${i} * ((100% + ${GAP}px) / 7))`;
// const spanWidth = (span: number) => `calc(${span} * ((100% + ${GAP}px) / 7) - ${GAP}px)`;

// export const colorOf = (item: CalendarItem) => item.color ?? PALETTE[hashString(item.id) % PALETTE.length];

// const hashString = (s: string) => {
// 	let h = 0;
// 	for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
// 	return Math.abs(h);
// };

// // ─── Недели и раскладка сегментов по лейнам ───

// const buildWeeks = (month: dayjs.Dayjs): string[][] => {
// 	let cursor = month.startOf("month").startOf("isoWeek");
// 	const last = month.endOf("month").endOf("isoWeek");
// 	const weeks: string[][] = [];
// 	while (!cursor.isAfter(last, "day")) {
// 		weeks.push(Array.from({ length: 7 }, (_, i) => cursor.add(i, "day").format("YYYY-MM-DD")));
// 		cursor = cursor.add(7, "day");
// 	}
// 	return weeks;
// };

// interface Segment {
// 	item: DatedItem;
// 	/** границы сегмента, обрезанные по неделе */
// 	start: string;
// 	end: string;
// 	lane: number;
// 	/** элемент начался раньше этой недели */
// 	continuesStart: boolean;
// 	/** закончится позже этой недели */
// 	continuesEnd: boolean;
// }

// const layoutWeek = (items: DatedItem[], weekStart: string, weekEnd: string): Segment[] => {
// 	const inWeek = items
// 		.filter((t) => t.start <= weekEnd && t.end >= weekStart)
// 		.map((t) => ({ item: t, start: maxDay(t.start, weekStart), end: minDay(t.end, weekEnd) }))
// 		.sort(
// 			(a, b) =>
// 				a.start.localeCompare(b.start) || a.end.localeCompare(b.end) || a.item.id.localeCompare(b.item.id),
// 		);
// 	const laneEnds: string[] = [];
// 	return inWeek.map((seg) => {
// 		let lane = laneEnds.findIndex((end) => end < seg.start);
// 		if (lane === -1) lane = laneEnds.length;
// 		laneEnds[lane] = seg.end;
// 		return {
// 			item: seg.item,
// 			start: seg.start,
// 			end: seg.end,
// 			lane,
// 			continuesStart: seg.item.start < seg.start,
// 			continuesEnd: seg.item.end > seg.end,
// 		};
// 	});
// };

// // ─── Автомат указателя ───

// type Interaction =
// 	| {
// 			kind: "drag";
// 			pid: number;
// 			id: string;
// 			anchor: string;
// 			origStart: string;
// 			origEnd: string;
// 			start: string;
// 			end: string;
// 			moved: boolean;
// 	  }
// 	| {
// 			kind: "resize";
// 			pid: number;
// 			id: string;
// 			edge: "start" | "end";
// 			origStart: string;
// 			origEnd: string;
// 			start: string;
// 			end: string;
// 			moved: boolean;
// 	  }
// 	| { kind: "create"; pid: number; a: string; b: string; moved: boolean }
// 	| { kind: "external"; pid: number; item: CalendarItem; hover: string | null; dur: number };

// // ─── Компонент ───

// export const MonthCalendar = ({
// 	items,
// 	apiRef,
// 	onItemClick,
// 	onItemChange,
// 	onItemCreate,
// 	onItemDrop,
// 	onDayClick,
// 	month: monthProp,
// 	onMonthChange,
// 	locale = "ru",
// 	className,
// }: MonthCalendarProps) => {
// 	const [innerMonth, setInnerMonth] = useState(() => dayjs());
// 	const month = monthProp ?? innerMonth;
// 	const setMonth = (next: dayjs.Dayjs) => {
// 		if (!monthProp) setInnerMonth(next);
// 		onMonthChange?.(next);
// 	};

// 	const [interaction, setInteractionState] = useState<Interaction | null>(null);
// 	const itRef = useRef<Interaction | null>(null);
// 	const setInteraction = (next: Interaction | null) => {
// 		itRef.current = next;
// 		setInteractionState(next);
// 	};

// 	const weeks = useMemo(() => buildWeeks(month), [month]);
// 	const weeksRef = useRef(weeks);
// 	weeksRef.current = weeks;
// 	const rowRefs = useRef<Array<HTMLDivElement | null>>([]);
// 	const rowRects = useRef<DOMRect[]>([]);

// 	// зеркало пропсов для window-слушателей: колбэки могут пересоздаваться каждый рендер
// 	const cbRef = useRef({ items, onItemClick, onItemChange, onItemCreate, onItemDrop, onDayClick });
// 	cbRef.current = { items, onItemClick, onItemChange, onItemCreate, onItemDrop, onDayClick };

// 	// элементы с датами, нормализованные и защищённые от мусора снаружи
// 	const gridItems = useMemo(
// 		() =>
// 			items
// 				.filter(
// 					(t): t is DatedItem =>
// 						typeof t.start === "string" &&
// 						typeof t.end === "string" &&
// 						isValidKey(t.start) &&
// 						isValidKey(t.end),
// 				)
// 				.map((t) => ({ ...t, start: minDay(t.start, t.end), end: maxDay(t.start, t.end) })),
// 		[items],
// 	);

// 	// превью на время взаимодействия: подменяем даты / добавляем псевдоэлемент
// 	const effectiveItems = useMemo(() => {
// 		const it = interaction;
// 		if (!it) return gridItems;
// 		if (it.kind === "create") {
// 			return it.moved
// 				? [...gridItems, { id: CREATE_ID, name: "", start: minDay(it.a, it.b), end: maxDay(it.a, it.b) }]
// 				: gridItems;
// 		}
// 		if (it.kind === "external") {
// 			if (!it.hover) return gridItems;
// 			return [
// 				...gridItems,
// 				{ ...it.item, id: EXTERNAL_ID, start: it.hover, end: addDays(it.hover, it.dur - 1) },
// 			];
// 		}
// 		return gridItems.map((t) => (t.id === it.id ? { ...t, start: it.start, end: it.end } : t));
// 	}, [gridItems, interaction]);

// 	const layout = useMemo(
// 		() => weeks.map((week) => layoutWeek(effectiveItems, week[0], week[6])),
// 		[effectiveItems, weeks],
// 	);

// 	// ── hit-тест: день под курсором по rect'ам строк, измеренным на pointerdown ──

// 	const measureRows = () => {
// 		rowRects.current = rowRefs.current
// 			.map((el) => el?.getBoundingClientRect() ?? null)
// 			.filter((r): r is DOMRect => r !== null);
// 	};

// 	const dateAtPoint = (x: number, y: number): string | null => {
// 		for (let wi = 0; wi < rowRects.current.length; wi++) {
// 			const r = rowRects.current[wi];
// 			if (y < r.top || y > r.bottom) continue;
// 			const unit = (r.width + GAP) / 7;
// 			const col = Math.min(6, Math.max(0, Math.floor((x - r.left) / unit)));
// 			return weeksRef.current[wi]?.[col] ?? null;
// 		}
// 		return null;
// 	};

// 	// ── pointerdown: единая точка входа для drag / resize / create ──

// 	const startPointer = (
// 		e: ReactPointerEvent<HTMLDivElement>,
// 		item: DatedItem | null,
// 		edge?: "start" | "end",
// 	) => {
// 		if (e.pointerType === "mouse" && e.button !== 0) return;
// 		e.preventDefault();
// 		if (item) e.stopPropagation(); // бар — не клетка: create не начинаем
// 		measureRows();
// 		const key = dateAtPoint(e.clientX, e.clientY);
// 		try {
// 			e.currentTarget.setPointerCapture(e.pointerId);
// 		} catch {
// 			/* синтетические события */
// 		}
// 		if (!item) {
// 			if (key) setInteraction({ kind: "create", pid: e.pointerId, a: key, b: key, moved: false });
// 			return;
// 		}
// 		setInteraction(
// 			edge
// 				? {
// 						kind: "resize",
// 						pid: e.pointerId,
// 						id: item.id,
// 						edge,
// 						origStart: item.start,
// 						origEnd: item.end,
// 						start: item.start,
// 						end: item.end,
// 						moved: false,
// 					}
// 				: {
// 						kind: "drag",
// 						pid: e.pointerId,
// 						id: item.id,
// 						anchor: key ?? item.start,
// 						origStart: item.start,
// 						origEnd: item.end,
// 						start: item.start,
// 						end: item.end,
// 						moved: false,
// 					},
// 		);
// 	};

// 	// ── внешний перенос: календарь сам ведёт указатель и рисует превью ──

// 	const startExternalDrag: MonthCalendarApi["startExternalDrag"] = (item, pointer) => {
// 		measureRows();
// 		setInteraction({
// 			kind: "external",
// 			pid: pointer.pointerId,
// 			item,
// 			hover: dateAtPoint(pointer.clientX, pointer.clientY),
// 			dur: item.start && item.end ? diffDays(item.end, item.start) + 1 : 1,
// 		});
// 	};

// 	// apiRef обновляем после каждого рендера — замыкание всегда свежее
// 	useEffect(() => {
// 		if (!apiRef) return;
// 		apiRef.current = { startExternalDrag };
// 		return () => {
// 			apiRef.current = null;
// 		};
// 	});

// 	// ── pointermove / pointerup / Escape: слушатели на всё время жизни ──

// 	useEffect(() => {
// 		const onMove = (e: PointerEvent) => {
// 			const it = itRef.current;
// 			if (!it || e.pointerId !== it.pid) return;
// 			if (it.kind === "external") {
// 				// вне сетки hover = null — drop мимо календаря просто отменяется
// 				const key = dateAtPoint(e.clientX, e.clientY);
// 				if (key !== it.hover) setInteraction({ ...it, hover: key });
// 				return;
// 			}
// 			const key = dateAtPoint(e.clientX, e.clientY);
// 			if (!key) return;
// 			if (it.kind === "create") {
// 				if (key !== it.b) setInteraction({ kind: "create", pid: it.pid, a: it.a, b: key, moved: true });
// 				return;
// 			}
// 			const g0 = weeksRef.current[0][0];
// 			const g1 = weeksRef.current[weeksRef.current.length - 1][6];
// 			let start = it.origStart;
// 			let end = it.origEnd;
// 			if (it.kind === "drag") {
// 				const delta = diffDays(key, it.anchor);
// 				start = addDays(it.origStart, delta);
// 				end = addDays(it.origEnd, delta);
// 				// держим элемент в видимой сетке
// 				if (start < g0) {
// 					const sh = diffDays(g0, it.origStart);
// 					start = g0;
// 					end = addDays(it.origEnd, sh);
// 				}
// 				if (end > g1) {
// 					const sh = diffDays(g1, it.origEnd);
// 					end = g1;
// 					start = addDays(it.origStart, sh);
// 				}
// 				start = maxDay(start, g0);
// 				end = minDay(end, g1);
// 			} else if (it.edge === "end") {
// 				end = maxDay(key, it.origStart);
// 			} else {
// 				start = minDay(key, it.origEnd);
// 			}
// 			const moved = it.moved || start !== it.origStart || end !== it.origEnd;
// 			if (start === it.start && end === it.end && moved === it.moved) return;
// 			setInteraction({ ...it, start, end, moved });
// 		};

// 		const onUp = () => {
// 			const it = itRef.current;
// 			if (!it) return;
// 			setInteraction(null);
// 			const cb = cbRef.current;
// 			if (it.kind === "external") {
// 				// бросили вне сетки (hover === null) — просто отмена
// 				if (it.hover) cb.onItemDrop?.(it.item, { start: it.hover, end: addDays(it.hover, it.dur - 1) });
// 				return;
// 			}
// 			if (it.kind === "create") {
// 				if (it.moved) cb.onItemCreate?.({ start: minDay(it.a, it.b), end: maxDay(it.a, it.b) });
// 				else cb.onDayClick?.(it.a);
// 				return;
// 			}
// 			const prev = cb.items.find((t) => t.id === it.id);
// 			if (!prev) return;
// 			const changed = it.start !== it.origStart || it.end !== it.origEnd;
// 			if (it.moved && changed) cb.onItemChange?.({ ...prev, start: it.start, end: it.end }, prev, it.kind);
// 			else cb.onItemClick?.(prev);
// 		};

// 		const onKey = (e: KeyboardEvent) => {
// 			if (e.key === "Escape" && itRef.current) {
// 				e.preventDefault();
// 				setInteraction(null);
// 			}
// 		};
// 		const onWinResize = () => {
// 			if (itRef.current) measureRows();
// 		};

// 		window.addEventListener("pointermove", onMove);
// 		window.addEventListener("pointerup", onUp);
// 		window.addEventListener("pointercancel", onUp);
// 		window.addEventListener("keydown", onKey);
// 		window.addEventListener("resize", onWinResize);
// 		return () => {
// 			window.removeEventListener("pointermove", onMove);
// 			window.removeEventListener("pointerup", onUp);
// 			window.removeEventListener("pointercancel", onUp);
// 			window.removeEventListener("keydown", onKey);
// 			window.removeEventListener("resize", onWinResize);
// 		};
// 	}, []);

// 	// ── рендер ──

// 	const monthKey = month.format("YYYY-MM");
// 	const title = month.locale(locale).format("MMMM YYYY");
// 	const fmtDay = (key: string) => dayjs(key).locale(locale).format("D MMMM YYYY");
// 	const weekdayLabels = useMemo(() => {
// 		const base = dayjs().locale(locale);
// 		return [1, 2, 3, 4, 5, 6, 0].map((d) => base.day(d).format("dd"));
// 	}, [locale]);
// 	const today = todayKey();

// 	const rowMinH = (lanes: number) => Math.max(CELL_H, GRID_TOP + lanes * LANE_H + 10);

// 	const renderSegment = (seg: Segment, wi: number) => {
// 		const { item } = seg;
// 		const i = weeks[wi].indexOf(seg.start);
// 		const span = diffDays(seg.end, seg.start) + 1;
// 		const positioner = (zIndex: number, children: ReactNode) => (
// 			<Flex
// 				position="absolute"
// 				left={colLeft(i)}
// 				top={`${GRID_TOP + seg.lane * LANE_H}px`}
// 				w={spanWidth(span)}
// 				h={`${BAR_H}px`}
// 				zIndex={zIndex}
// 				pointerEvents={item.id === CREATE_ID || item.id === EXTERNAL_ID ? "none" : "auto"}
// 			>
// 				{children}
// 			</Flex>
// 		);

// 		// превью создания и превью внешнего drop'а
// 		if (item.id === CREATE_ID || item.id === EXTERNAL_ID) {
// 			const isExternal = item.id === EXTERNAL_ID;
// 			const accent = isExternal ? colorOf(item) : "#2563eb";
// 			return positioner(
// 				50,
// 				<Flex
// 					w="100%"
// 					align="center"
// 					justify="center"
// 					px="4px"
// 					borderRadius="8px"
// 					border="1.5px dashed"
// 					borderColor={accent}
// 					bg={isExternal ? "rgba(255,255,255,.65)" : "rgba(37,99,235,.12)"}
// 				>
// 					<Text
// 						flex="1"
// 						minW={0}
// 						isTruncated
// 						textAlign="center"
// 						fontSize="xs"
// 						fontWeight="semibold"
// 						color={accent}
// 					>
// 						{isExternal ? item.name : `${span} дн.`}
// 					</Text>
// 				</Flex>,
// 			);
// 		}

// 		const active =
// 			interaction !== null &&
// 			interaction.kind !== "create" &&
// 			interaction.kind !== "external" &&
// 			interaction.id === item.id;
// 		const radius = `${seg.continuesStart ? 0 : 8}px ${seg.continuesEnd ? 0 : 8}px ${seg.continuesEnd ? 0 : 8}px ${seg.continuesStart ? 0 : 8}px`;
// 		return positioner(
// 			active ? 50 : 10 + seg.lane,
// 			<Flex
// 				data-item-id={item.id}
// 				role="button"
// 				tabIndex={0}
// 				aria-label={`${item.name}: ${fmtDay(item.start)} — ${fmtDay(item.end)}`}
// 				w="100%"
// 				h="100%"
// 				align="center"
// 				bg={colorOf(item)}
// 				color="white"
// 				borderRadius={radius}
// 				overflow="hidden"
// 				cursor={active ? "grabbing" : "grab"}
// 				userSelect="none"
// 				touchAction="none"
// 				boxShadow={active ? "0 4px 14px rgba(15,23,42,.35)" : undefined}
// 				onPointerDown={(e) => startPointer(e, item)}
// 			>
// 				{seg.continuesStart && <Icon as={IconChevronLeft} boxSize={3} flexShrink={0} opacity={0.85} />}
// 				<Text fontSize="xs" fontWeight="medium" flex="1" minW={0} px="1" isTruncated>
// 					{item.name}
// 				</Text>
// 				{seg.continuesEnd && <Icon as={IconChevronRight} boxSize={3} flexShrink={0} opacity={0.85} />}
// 				{/* невидимые ручки ресайза: 10px у обоих краёв бара */}
// 				<Flex
// 					position="absolute"
// 					left={0}
// 					top={0}
// 					bottom={0}
// 					w="10px"
// 					zIndex={2}
// 					cursor="ew-resize"
// 					touchAction="none"
// 					onPointerDown={(e) => startPointer(e, item, "start")}
// 				/>
// 				<Flex
// 					position="absolute"
// 					right={0}
// 					top={0}
// 					bottom={0}
// 					w="10px"
// 					zIndex={2}
// 					cursor="ew-resize"
// 					touchAction="none"
// 					onPointerDown={(e) => startPointer(e, item, "end")}
// 				/>
// 			</Flex>,
// 		);
// 	};

// 	const renderDay = (key: string, dayIndex: number) => {
// 		const isToday = key === today;
// 		const isDim = !key.startsWith(monthKey);
// 		return (
// 			<Flex
// 				key={key}
// 				data-date={key}
// 				align="flex-start"
// 				borderRadius="10px"
// 				p="6px"
// 				bg={isToday ? "rgba(37,99,235,.12)" : dayIndex >= 5 ? "rgba(127,127,127,.07)" : undefined}
// 			>
// 				<Flex
// 					align="center"
// 					justify="center"
// 					minW="22px"
// 					h="22px"
// 					px="5px"
// 					borderRadius="full"
// 					fontSize="xs"
// 					fontWeight={dayIndex >= 5 ? "medium" : "semibold"}
// 					bg={isToday ? "blue.500" : undefined}
// 					color={isToday ? "white" : undefined}
// 					opacity={isDim ? 0.4 : undefined}
// 				>
// 					{Number(key.slice(8, 10))}
// 				</Flex>
// 			</Flex>
// 		);
// 	};

// 	return (
// 		<Flex direction="column" gap="12px" w="100%" className={className}>
// 			<Flex w="100%" justify="space-between" align="center" bg="neutral" borderRadius="24px" p="8px">
// 				<IconButton
// 					variant="ghost"
// 					aria-label="Предыдущий месяц"
// 					icon={<IconChevronLeft />}
// 					onClick={() => setMonth(month.subtract(1, "month"))}
// 				/>
// 				<Flex align="center" gap="12px">
// 					<Text fontSize="md" fontWeight="semibold" textTransform="capitalize" userSelect="none">
// 						{title}
// 					</Text>
// 					<Button size="xs" colorScheme="blue" borderRadius="full" onClick={() => setMonth(dayjs())}>
// 						Сегодня
// 					</Button>
// 				</Flex>
// 				<IconButton
// 					variant="ghost"
// 					aria-label="Следующий месяц"
// 					icon={<IconChevronRight />}
// 					onClick={() => setMonth(month.add(1, "month"))}
// 				/>
// 			</Flex>

// 			<SimpleGrid columns={7} gap="4px" bg="neutral" borderRadius="24px" p="8px 8px 0">
// 				{weekdayLabels.map((label) => (
// 					<Flex
// 						key={label}
// 						px="8px"
// 						py="6px"
// 						fontSize="11px"
// 						fontWeight="bold"
// 						textTransform="uppercase"
// 						letterSpacing="wider"
// 						opacity={0.6}
// 						userSelect="none"
// 					>
// 						{label}
// 					</Flex>
// 				))}
// 			</SimpleGrid>

// 			<SimpleGrid columns={1} gap="4px" bg="neutral" borderRadius="24px" p="8px" overflow="hidden">
// 				{weeks.map((week, wi) => {
// 					const lanes = layout[wi].reduce((max, seg) => Math.max(max, seg.lane + 1), 0);
// 					return (
// 						<SimpleGrid
// 							key={week[0]}
// 							ref={(el) => {
// 								rowRefs.current[wi] = el;
// 							}}
// 							columns={7}
// 							gap="4px"
// 							position="relative"
// 							minH={rowMinH(lanes)}
// 							touchAction="none"
// 							onPointerDown={(e) => {
// 								// клик по пустому месту строки — начало create; бар отсюда уже ушёл по stopPropagation
// 								if (!(e.target as HTMLElement).closest?.("[data-item-id]")) startPointer(e, null);
// 							}}
// 						>
// 							{week.map(renderDay)}
// 							<Flex position="absolute" inset="0" pointerEvents="none" zIndex={10}>
// 								{layout[wi].map((seg) => renderSegment(seg, wi))}
// 							</Flex>
// 						</SimpleGrid>
// 					);
// 				})}
// 			</SimpleGrid>
// 		</Flex>
// 	);
// };

// // ─── Пример: состояние снаружи + drawer нераспланированных элементов ───
// // Пиллюли из drawer'а перетаскиваются на любую дату через apiRef.startExternalDrag.

// // export const CalendarPage = () => {

// // };
