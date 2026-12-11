import { DatePicker, Modal } from "@kane-ui/react";
import { useModals } from "@/hooks/useModals.tsx";
import { useGlobalStore } from "@/stores/global.store.ts";

export const DateSelectModal = () => {
	const { isOpen, set } = useModals("global", "date_select");
	const { selectedDate, setSelectedDate } = useGlobalStore();
	return (
		<Modal isOpen={isOpen} onChange={set} title="Date select">
			<DatePicker value={selectedDate} onChange={setSelectedDate} />
		</Modal>
	);
};
