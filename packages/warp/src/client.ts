import { createClient } from "../lib2/warp.client.ts";
import type { AppType } from "./main.ts";

// on client
const client = createClient<AppType>({ host: "localhost", port: 5174 });

const { data: users } = await client.users.query({
	body: { warpQuery: { age: { greaterThanOrEqual: 18 } } },
});

console.log(users);
