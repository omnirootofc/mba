// // =============================================================================
// // Usage examples — every line here is type-checked.
// // =============================================================================

// async function example() {
// 	// list: Query<User> flows from `q<User>()` -> App -> api.users.list input
// 	const adults = await api.users.list({ query: { age: { greaterThan: 18 } } });
// 	//    ^? { id: string; name: string; age: number; sex: string }[]

// 	// empty query is a valid Query<User> (all fields optional)
// 	const all = await api.users.list({ query: {} });

// 	// get by id — params inferred from "/users/:id"
// 	const one = await api.users.get({ params: { id: "abc" } });
// 	//    ^? { id: string; name: string; age: number; sex: string } | null

// 	// create with typed body (zod schema -> inferred type)
// 	const created = await api.users.create({
// 		body: { name: "Nikita", age: 30, sex: "male" },
// 	});
// 	//    ^? { id: string; name: string; age: number; sex: string }

// 	// hook usage — same Query<User> type on the client as on the server
// 	const hook = useGetUsers({ sex: { equal: "male" } });
// 	const males = await hook.trigger();
// }

// =============================================================================
// 3. client.ts
// =============================================================================

// export const api = createClient<App>("http://localhost:3000");

// // --- useGetUsers hook (signature only; SWR/React-Query plumbing omitted) ---

// export function useGetUsers(query: Query<User>) {
// 	// under the hood: api.users.list({ query })
// 	return {
// 		trigger: () => api.users.list({ query }),
// 	};
// }
