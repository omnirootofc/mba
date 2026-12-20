import { Select } from "@kane-ui/react";
import type { Discipline } from "@/api/db.ts";
import { useDisciplinesList } from "@/features/disciplines/api/disciplines.api.ts";

interface DisciplineSelectProps {
	value?: Discipline;
	onChange: (newValue?: Discipline) => void;
}

export const DisciplineSelect = ({ value, onChange }: DisciplineSelectProps) => {
	const { data: disciplines } = useDisciplinesList();

	if (!disciplines) return;
	return (
		<Select
			value={{ value: value?.id!, label: value?.name! }}
			onChange={(v) => onChange(disciplines?.find((d) => d.id === v.value))}
			items={disciplines?.map((d) => ({ value: d.id, label: d.name }))}
			position="top"
		/>
	);
};
