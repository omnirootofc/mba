import { Badge } from "@kane-ui/react";
import type { Discipline } from "@/api/db.ts";

export interface DisciplineBadgeProps {
	discipline: Discipline;
}

export const DisciplineBadge = ({ discipline }: DisciplineBadgeProps) => {
	return <Badge>{discipline.name}</Badge>;
};
