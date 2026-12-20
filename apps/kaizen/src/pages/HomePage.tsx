import { IconPicker } from "@kane-ui/react";
import { useQuery } from "@tanstack/react-query";
import { Fragment, useState } from "react";
import { db } from "@/api/db.ts";

export const HomePage = () => {
	const [a, setA] = useState("");
	const { data } = useQuery({
		queryKey: ["tasks"],
		queryFn: () => {
			return db.tasks.find({}).fetch();
		},
	});

	return (
		<Fragment>
			{/* <LazyIcon name="Avocado" weight="duotone" size={42} /> */}
			<IconPicker value={a} onChange={setA} />
			{/* <Flex>
				<form
					onSubmit={(e) => {
						e.preventDefault();
						console.log("opa");

						db.tasks.insert({ title: a, done: false });
					}}
				>
					<input value={a} onChange={(e) => setA(e.target.value)} />
				</form>
			</Flex>
			{data?.map((task) => {
				return <Flex key={task.id}>{task.title}</Flex>;
			})} */}
			{/* <Hello />
			<WeekPanel />
			<HabitsSection /> */}
		</Fragment>
	);
};
