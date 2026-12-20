import { create } from "zustand";

type DrawerConfig = Record<string, Record<string, unknown>>;

type DrawerItem<P> = {
	isOpen: boolean;
	payload?: P;
};

type DrawersState<C extends DrawerConfig> = {
	[N in keyof C]: {
		[T in keyof C[N]]: DrawerItem<C[N][T]>;
	};
};

export function createModalsSystem<const C extends DrawerConfig>(config: C) {
	type DrawerName = keyof C;
	type DrawerType<N extends DrawerName> = keyof C[N];

	const initialDrawers = Object.fromEntries(
		Object.keys(config).map((name) => [
			name,
			Object.fromEntries(
				Object.keys(config[name as DrawerName]).map((type) => [type, { isOpen: false, payload: undefined }]),
			),
		]),
	) as DrawersState<C>;

	const useDrawersStore = create<{
		drawers: DrawersState<C>;
		setState: <N extends DrawerName, T extends DrawerType<N>>(
			name: N,
			type: T,
			state: Partial<DrawerItem<C[N][T]>>,
		) => void;
	}>((set) => ({
		drawers: initialDrawers,
		setState: (name, type, partialState) =>
			set((s) => ({
				drawers: {
					...s.drawers,
					[name]: {
						...s.drawers[name],
						[type]: {
							...s.drawers[name][type],
							...partialState,
						},
					},
				},
			})),
	}));

	function useDrawer<N extends DrawerName, T extends DrawerType<N>>(name: N, type: T) {
		const drawer = useDrawersStore((s) => s.drawers[name][type]);
		const setState = useDrawersStore((s) => s.setState);

		const open = (payload: C[N][T] | null = null) => {
			setState(name, type, { isOpen: true, payload: payload as C[N][T] });
		};

		const close = () => {
			setState(name, type, { isOpen: false });
		};

		const set = (isOpen: boolean, payload?: C[N][T]) => {
			setState(name, type, { isOpen, payload });
		};

		return {
			isOpen: drawer.isOpen,
			payload: drawer.payload,
			open,
			close,
			set,
		};
	}

	return useDrawer;
}
