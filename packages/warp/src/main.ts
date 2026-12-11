import z from "zod";
import { applyQuery, warpQueryValidator } from "../lib2/warp.query.ts";
import { createEndpoint, createRouter, warp } from "../lib2/warp.ts";

type User = {
	id: string;
	name: string;
	age: number;
	sex: string;
};

const userSchema = z.object({
	id: z.string(),
	name: z.string(),
	age: z.number(),
	sex: z.string(),
});

const users: User[] = [
	{
		id: "01a156ee-127d-719a-ab8f-8261c671836",
		name: "Hiro",
		age: 19,
		sex: "male",
	},
	{
		id: "01a156ee-127d-1263-hj71-8761hgf1234",
		name: "Nikita",
		age: 12,
		sex: "male",
	},
	{
		id: "01a156ee-127d-6788-gyjj-87ewfwef12",
		name: "Kira",
		age: 21,
		sex: "female",
	},
];

const listUsersEnpoint = createEndpoint({
	validator: {
		query: z.object({
			isAdult: z.coerce.boolean().optional().default(false),
		}),
	},
	method: "get",
	handler: (c) => {
		console.log(c.query);

		let data = users;
		if (c.query.isAdult) {
			data = data.filter((u) => u.age >= 18);
		}

		const res = {
			success: true,
			data,
		};

		return c.res(res);
	},
});

const oneUserEnpoint = createEndpoint({
	path: "/:userId",
	method: "get",
	handler: (c) => {
		console.log("One User");
		const res = {
			success: true,
			data: users.find((u) => u.id === c.params.userId),
		};

		return c.res(res);
	},
});

const usersRouter = createRouter({
	path: "/users",
	endpoints: {
		list: listUsersEnpoint,
		one: oneUserEnpoint,
		query: createEndpoint({
			method: "post",
			path: "/query",
			validator: warpQueryValidator(userSchema),
			handler: (c) => {
				// console.log(c.query);

				const data = applyQuery(users, c.body.warpQuery);

				const res = {
					success: true,
					data,
				};
				return c.res(res);
			},
		}),
	},
});

export const app = warp({
	port: 5174,
	onStart: () => {
		console.log("Warp is started at port 5174");
	},
	routers: { users: usersRouter },
});

export type AppType = typeof app;

// client.users.list({});

// app.listen(5174, () => );

// type UserCreate = Omit<User, "id">;

// const listQuery = z.object({
// 	isAdult: z.boolean().optional(),
// });

// const usersRouter = defineRouter({
// 	endpoints: {
// 		list: defineEndpoint({
// 			method: "get",
// 			path: "/users",
// 			validator: {
// 				query: listQuery,
// 			},
// 			handler: (c) => {
// 				const data = {
// 					success: true,
// 					data: users,
// 				};

// 				// c.query.isAdult === true - this work
// 				// but this doesnt work, it work in anyway, if i pass isAdult: false in query it also works, maybe it check field exist
// 				console.log("@@", c.query, typeof c.query.isAdult);

// 				if (c.query.isAdult) {
// 					data.data = users.filter((u) => u.age >= 18);
// 				}

// 				return c.res(data);
// 			},
// 		}),
// 		one: defineEndpoint({
// 			method: "get",
// 			path: "/users/:user_id",
// 			handler: (c) => {
// 				console.log({ c });
// 				const findedUser = users.find((u) => u.id === c.params.user_id);
// 				if (!findedUser) {
// 					return c.res({ success: false }, { code: 400 });
// 				}

// 				return c.res({ success: true, data: findedUser });
// 			},
// 		}),
// 		create: defineEndpoint({
// 			method: "post",
// 			path: "/users",
// 			handler: (c) => {
// 				console.log({ c });

// 				const newUser: User = {
// 					id: crypto.randomUUID(),
// 					...c.body,
// 				};
// 				users.push(newUser);
// 				console.log("New user crated: ", newUser);
// 				return c.res(newUser);
// 			},
// 		}),
// 	},

// one: createRoute<{ userId: string }>({
// 	method: "get",
// 	path: "/users/:userId",
// 	handle: (req) => {
// 		console.log({ req });
// 		console.log("get user");
// 		return users.find((u) => u.id === req.params.userId);

// 		// if (req.params.isAdult) {
// 		// 	console.log("Get users with age >= 18");
// 		// 	return users.filter((u) => u.age >= 18);
// 		// } else {
// 		// 	console.log("Get all users");
// 		// 	return users;
// 		// }
// 	},
// }),
// });
