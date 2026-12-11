import {
	type MutationKey,
	type QueryKey,
	type UseMutationOptions,
	type UseMutationResult,
	type UseQueryOptions,
	type UseQueryResult,
	useMutation,
	useQuery,
} from "@tanstack/react-query";

/**
 * Переименовывает ключи результата tanstack query:
 *   data      -> TName               (например "shelfs")
 *   isLoading -> `${TName}IsLoading` (например "shelfsIsLoading")
 *   refetch   -> `${TName}Refetch`   (например "shelfsRefetch")
 * и так для КАЖДОГО дефолтного поля — список выводится из
 * UseQueryResult автоматически, ничего не захардкожено.
 *
 * Mapped type гомоморфный ([K in keyof T]), поэтому дистрибутируется
 * по union'у UseQueryResult и сохраняет сужение по status/isPending и т.д.
 *

/**
 * Физически переименовывает ключи результата tanstack:
 *   data -> name, любое другое поле -> name + Capitalize(key).
 * Функции (refetch/mutate/...) копируются по ссылке — замыкания работают.
*/
const capitalize = (key: string): string => key.charAt(0).toUpperCase() + key.slice(1);

export const prefixResultKeys = (result: object, name: string): object => {
	const source = result as Record<string, unknown>;
	const renamed: Record<string, unknown> = {};

	for (const key of Object.keys(source)) {
		renamed[key === "data" ? name : name + capitalize(key)] = source[key];
	}

	return renamed;
};

type PrefixedResult<T, TName extends string> = {
	[K in keyof T as K extends string ? (K extends "data" ? TName : `${TName}${Capitalize<K>}`) : never]: T[K];
};

export type NamedQueryResult<TData, TError = Error, TName extends string = string> = PrefixedResult<
	UseQueryResult<TData, TError>,
	TName
>;

export type NamedMutationResult<
	TData,
	TError = Error,
	TName extends string = string,
	TVariables = void,
> = PrefixedResult<UseMutationResult<TData, TError, TVariables>, TName>;

/**
 * Единственное место, где нужен каст: в рантайме ключи физически
 * переименовываются, поэтому TS не может вывести это статически.
 * Даункаст от `object` легален и не требует `as unknown as`.
 */
const asQueryNamedResult = <TData, TError, TName extends string>(
	obj: object,
): NamedQueryResult<TData, TError, TName> => obj as NamedQueryResult<TData, TError, TName>;

const asMutationNamedResult = <TData, TError, TName extends string, TVariables>(
	obj: object,
): NamedMutationResult<TData, TError, TName, TVariables> =>
	obj as NamedMutationResult<TData, TError, TName, TVariables>;

type ExternalQueryOptions<TData, TError = Error> = Omit<
	UseQueryOptions<TData, TError, TData, QueryKey>,
	"queryKey" | "queryFn"
>;

type ExternalMutationOptions<TData, TError = Error, TVariables = void> = Omit<
	UseMutationOptions<TData, TError, TVariables>,
	"mutationKey" | "mutationFn"
>;

type IsOptional<T> = {} extends T ? true : false;

const useIdentityParams = <T>(params: T) => params;

export const createQuery = <TParams, TData, TError = Error>() => {
	return <TResolvedParams = TParams, TName extends string = string>(
		config: ExternalQueryOptions<TData, TError> & {
			name: TName;
			useParams?: (rawParams: TParams) => TResolvedParams;
			queryKey: (params: TResolvedParams) => QueryKey;
			queryFn: (params: TResolvedParams) => Promise<TData> | TData;
		},
	) => {
		const { queryKey, queryFn, useParams, name, ...defaultOptions } = config;

		const useCustomParams =
			useParams ?? (useIdentityParams as unknown as (params: TParams) => TResolvedParams);

		return (
			...args: IsOptional<TParams> extends true
				? [rawParams?: TParams, externalOptions?: ExternalQueryOptions<TData, TError>]
				: [rawParams: TParams, externalOptions?: ExternalQueryOptions<TData, TError>]
		): NamedQueryResult<TData, TError, TName> => {
			const [rawParams, externalOptions] = args;
			const safeRawParams = (rawParams ?? {}) as TParams;

			const resolvedParams = useCustomParams(safeRawParams);

			const queryResult = useQuery<TData, TError, TData>({
				...defaultOptions,
				queryKey: ["get", name, ...queryKey(resolvedParams)],
				queryFn: () => queryFn(resolvedParams),
				...externalOptions,
			});

			// const { data } = queryResult;

			return asQueryNamedResult<TData, TError, TName>(prefixResultKeys(queryResult, name));
		};
	};
};

export const createMutation = <TVariables, TData, TError = Error>() => {
	return <TName extends string = string>(
		config: ExternalMutationOptions<TData, TError, TVariables> & {
			name: TName;
			mutationFn: (variables: TVariables) => Promise<TData> | TData;
			/** Опциональные доп. части ключа поверх ["mutate", name] */
			mutationKey?: MutationKey;
		},
	) => {
		const { mutationFn, name, mutationKey, ...defaultOptions } = config;

		return (
			externalOptions?: ExternalMutationOptions<TData, TError, TVariables>,
		): NamedMutationResult<TData, TError, TName, TVariables> => {
			const mutationResult = useMutation<TData, TError, TVariables>({
				...defaultOptions,
				mutationKey: ["mutate", name, ...(mutationKey ?? [])],
				mutationFn: async (variables) => mutationFn(variables),
				...externalOptions,
			});

			// const { data, ...rest } = mutationResult;

			return asMutationNamedResult<TData, TError, TName, TVariables>(prefixResultKeys(mutationResult, name));
		};
	};
};
