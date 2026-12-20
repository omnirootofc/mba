import { Button } from "@kane-ui/react";
import { Fragment } from "react";

export const HomePage = () => {
	return (
		<Fragment>
			<Button palette="primary" onClick={() => indexedDB.deleteDatabase("KaizenDB")}>
				Delete KaizenDB
			</Button>
			{/* <LazyIcon name="Avocado" weight="duotone" size={42} /> */}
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
