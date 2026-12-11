/**
 * warp.query.ts — опциональный язык запросов к коллекциям, один файл.
 *
 * Типы Query/FieldFilter + исполнение applyQuery + клей для warp —
 * warpQueryValidator (endpoint-validator, заменяющий body на { warpQuery }).
 * Импортируется только сервером: клиент про язык не знает, тип Query<Row>
 * уезжает в его вход структурно через выведенный тип validator-а.
 *
 * Запрос: ключи — поля записи, значения — наборы операторов; операторы одного
 * поля и условия разных полей объединяются через «И», для «ИЛИ» — $or, для
 * отрицания — $not, для групп — $and. Пагинация после фильтрации: $perPage,
 * $page. Операторы: equal/notEqual (null совпадает и с отсутствующим полем),
 * in/notIn, greaterThan(OrEqual)/lessThan(OrEqual), between [мин, макс],
 * contains/startsWith/endsWith (строки), hasAny/hasAll (массивы).
 *
 * Проверка типов: значения операторов сверяются с типом поля, набор операторов
 * зависит от типа, у опциональных полей операторы дополнительно принимают
 * null, условие со значением undefined игнорируется (сборка запроса по частям).
 */

import type { z } from "zod";
import type { RawRequestData } from "./warp.client.ts";

/* ================================== Типы ================================== */

/** Значение оператора; у опционального поля дополнительно разрешён null. */
type FilterValue<Value> = undefined extends Value ? Value | null : Value;

/** Равенство и списки — поля любого типа. */
type EqualityFilter<Value> = {
	equal?: FilterValue<Value>;
	notEqual?: FilterValue<Value>;
	in?: readonly FilterValue<Value>[];
	notIn?: readonly FilterValue<Value>[];
};

/** Сравнения порядка — string | number | bigint | Date. */
type OrderFilter<Value> = {
	greaterThan?: FilterValue<Value>;
	greaterThanOrEqual?: FilterValue<Value>;
	lessThan?: FilterValue<Value>;
	lessThanOrEqual?: FilterValue<Value>;
	between?: readonly [FilterValue<Value>, FilterValue<Value>];
};

/** Подстроки — string. */
type SubstringFilter = {
	contains?: string;
	startsWith?: string;
	endsWith?: string;
};

/** Элементы — массивы. */
type ElementFilter<Element> = {
	hasAny?: readonly Element[];
	hasAll?: readonly Element[];
};

/** Набор операторов одного поля — по его типу. */
export type FieldFilter<Value> = [NonNullable<Value>] extends [readonly unknown[]]
	? EqualityFilter<Value> & ElementFilter<NonNullable<Value>[number]>
	: [NonNullable<Value>] extends [string]
		? EqualityFilter<Value> & OrderFilter<Value> & SubstringFilter
		: [NonNullable<Value>] extends [number | bigint | Date]
			? EqualityFilter<Value> & OrderFilter<Value>
			: EqualityFilter<Value>;

export type Query<Row> = {
	[Key in keyof Row]?: FieldFilter<Row[Key]> | undefined;
} & {
	$and?: readonly Query<Row>[] | undefined;
	$or?: readonly Query<Row>[] | undefined;
	$not?: Query<Row> | undefined;
	$perPage?: number | undefined;
	$page?: number | undefined;
};

/* =============================== Исполнение =============================== */

/** null и undefined — одно «пустое» значение; даты — по времени, массивы — поэлементно. */
function equals(actual: unknown, expected: unknown): boolean {
	if (expected === null || expected === undefined) {
		return actual === null || actual === undefined;
	}
	if (actual instanceof Date && expected instanceof Date) {
		return actual.getTime() === expected.getTime();
	}
	if (Array.isArray(expected)) {
		return (
			Array.isArray(actual) &&
			actual.length === expected.length &&
			expected.every((item, index) => equals(actual[index], item))
		);
	}
	return actual === expected;
}

function asList(expected: unknown, operator: string): readonly unknown[] {
	if (!Array.isArray(expected)) {
		throw new Error(`Оператор "${operator}" ожидает массив значений: { ${operator}: [...] }.`);
	}
	return expected;
}

/** Порядок: -1/0/1; null — пустые значения или разные семейства (число vs строка). */
function compare(actual: unknown, expected: unknown): -1 | 0 | 1 | null {
	if (actual == null || expected == null) return null;
	const sign = <T>(a: T, b: T): -1 | 0 | 1 | null => (a === b ? 0 : a < b ? -1 : a > b ? 1 : null);
	if (typeof actual === "string" && typeof expected === "string") return sign(actual, expected);
	if (typeof actual === "number" && typeof expected === "number") {
		return Number.isNaN(actual) || Number.isNaN(expected) ? null : sign(actual, expected);
	}
	if (typeof actual === "bigint" && typeof expected === "bigint") return sign(actual, expected);
	if (actual instanceof Date && expected instanceof Date) {
		return sign(actual.getTime(), expected.getTime());
	}
	return null;
}

function matchOperator(value: unknown, operator: string, expected: unknown): boolean {
	switch (operator) {
		case "equal":
			return equals(value, expected);
		case "notEqual":
			return !equals(value, expected);
		case "in":
			return asList(expected, operator).some((item) => equals(value, item));
		case "notIn":
			return !asList(expected, operator).some((item) => equals(value, item));
		case "greaterThan":
		case "greaterThanOrEqual":
		case "lessThan":
		case "lessThanOrEqual": {
			const diff = compare(value, expected);
			if (diff === null) return false;
			return operator === "greaterThan" ? diff > 0
				: operator === "greaterThanOrEqual" ? diff >= 0
				: operator === "lessThan" ? diff < 0
				: diff <= 0;
		}
		case "between": {
			const [min, max] = asList(expected, operator);
			const from = compare(value, min);
			const to = compare(value, max);
			return from !== null && to !== null && from >= 0 && to <= 0;
		}
		case "contains":
			return typeof value === "string" && value.includes(expected as string);
		case "startsWith":
			return typeof value === "string" && value.startsWith(expected as string);
		case "endsWith":
			return typeof value === "string" && value.endsWith(expected as string);
		case "hasAny":
			return (
				Array.isArray(value) &&
				asList(expected, operator).some((item) => value.some((element) => equals(element, item)))
			);
		case "hasAll":
			return (
				Array.isArray(value) &&
				asList(expected, operator).every((item) => value.some((element) => equals(element, item)))
			);
		default:
			throw new Error(`Неизвестный оператор "${operator}".`);
	}
}

function matchRow<Row>(row: Row, query: Query<Row>): boolean {
	for (const [key, condition] of Object.entries(query)) {
		if (key === "$page" || key === "$perPage") continue; // пагинация — в applyQuery
		if (key === "$and" || key === "$or") {
			if (condition == null) continue;
			const conditions = asList(condition, key) as readonly Query<Row>[];
			const matched =
				key === "$and"
					? conditions.every((sub) => matchRow(row, sub))
					: conditions.some((sub) => matchRow(row, sub));
			if (!matched) return false;
		} else if (key === "$not") {
			if (condition == null) continue;
			if (matchRow(row, condition as Query<Row>)) return false;
		} else {
			if (key.startsWith("$")) throw new Error(`Неизвестная системная команда "${key}".`);
			if (condition == null) continue; // undefined-условие считается отсутствующим
			const filter = condition as Record<string, unknown>;
			for (const operator of Object.keys(filter)) {
				if (!matchOperator(row[key as keyof Row], operator, filter[operator])) return false;
			}
		}
	}
	return true;
}

/**
 * Фильтрует записи по запросу, затем применяет пагинацию $page/$perPage.
 * Возвращает новый массив, порядок сохраняется; пустой запрос — копия всего.
 */
export function applyQuery<Row>(rows: readonly Row[], query: Query<Row> = {}): Row[] {
	const matched = rows.filter((row) => matchRow(row, query));

	const perPage = query.$perPage;
	if (perPage == null) return matched;
	if (typeof perPage !== "number" || !Number.isInteger(perPage) || perPage < 1) {
		throw new Error(`Оператор "$perPage" ожидает целое число ≥ 1, получено: ${perPage}.`);
	}
	const page = query.$page ?? 1;
	if (typeof page !== "number" || !Number.isInteger(page) || page < 1) {
		throw new Error(`Оператор "$page" ожидает целое число ≥ 1, получено: ${page}.`);
	}
	return matched.slice((page - 1) * perPage, page * perPage);
}

/* ============================= Клей для warp ============================== */

/**
 * Фабрика validator-а для endpoint-а с языком запросов. rowSchema описывает
 * одну запись коллекции и служит источником типа Row — в рантайме схема не
 * применяется (строгая проверка запроса живёт в типах, на неизвестных
 * операторах applyQuery бросает ошибку). body заменяется ЦЕЛИКОМ на
 * { warpQuery: Query<Row> } — пагинация внутри него.
 *
 *   createEndpoint({
 *     path: "/users/query",
 *     method: "post",
 *     validator: warpQueryValidator(userSchema),
 *     handler: (c) => c.res(applyQuery(users, c.body.warpQuery)),
 *   });
 */
export function warpQueryValidator<S extends z.ZodObject<any>>(rowSchema: S) {
	type Row = z.infer<S>;
	return (raw: RawRequestData): { body: { warpQuery: Query<Row> } } => {
		const body = (raw.body ?? {}) as Record<string, unknown>;
		return { body: { warpQuery: (body.warpQuery ?? {}) as Query<Row> } };
	};
}
