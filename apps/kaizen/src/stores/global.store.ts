import { create } from "zustand";
import { ddate } from "@/utils/ddate.ts";

interface UseGlobalStore {
	selectedDate: string;
	setSelectedDate: (newDate: string) => void;

	isDaySelectOpen: boolean;
	setDaySelectOpen: (newState: boolean) => void;
}

export const useGlobalStore = create<UseGlobalStore>((set) => ({
	selectedDate: ddate.getDate(new Date()),
	setSelectedDate: (newDate) => set({ selectedDate: newDate }),
	isDaySelectOpen: false,
	setDaySelectOpen: (newState) => set({ isDaySelectOpen: newState }),
}));
