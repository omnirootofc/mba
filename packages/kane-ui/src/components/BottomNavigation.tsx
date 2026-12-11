import { Box, Flex, type FlexProps, Icon } from "@kane-ui/react";
import {
	cloneElement,
	createContext,
	type ReactElement,
	type ReactNode,
	useCallback,
	useContext,
	useLayoutEffect,
	useRef,
	useState,
} from "react";

interface BottomNavContextValue {
	setActiveNode: (node: HTMLElement) => void;
	clearActiveNode: (node: HTMLElement) => void;
}

const BottomNavContext = createContext<BottomNavContextValue | null>(null);

interface BottomNavigationRootProps extends FlexProps {}

const Root = ({ children, ...rest }: BottomNavigationRootProps) => {
	const rootRef = useRef<HTMLDivElement>(null);
	const trailRef = useRef<HTMLDivElement>(null);
	const timerRef = useRef<number | null>(null);
	const prevRectRef = useRef<{ left: number; width: number } | null>(null);
	const [activeNode, setActiveNodeState] = useState<HTMLElement | null>(null);

	const [indicator, setIndicator] = useState<{
		left: number;
		width: number;
		height: number;
		visible: boolean;
		instant: boolean;
	}>({
		left: 0,
		width: 0,
		height: 0,
		visible: false,
		instant: true,
	});

	const setActiveNode = useCallback((node: HTMLElement) => {
		setActiveNodeState(node);
	}, []);

	// Сбрасываем только если уходит именно текущий активный элемент
	const clearActiveNode = useCallback((node: HTMLElement) => {
		setActiveNodeState((prev) => (prev === node ? null : prev));
	}, []);

	useLayoutEffect(() => {
		if (timerRef.current !== null) {
			window.clearTimeout(timerRef.current);
		}

		// 1. УХОД ИНДИКАТОРА (активной кнопки больше нет)
		if (!activeNode || !rootRef.current) {
			const prevRect = prevRectRef.current;
			const rootWidth = rootRef.current?.offsetWidth ?? 0;

			if (prevRect && rootWidth > 0) {
				// Выбираем ближайший край контейнера, куда уплывет капля
				const center = prevRect.left + prevRect.width / 2;
				const exitLeft = center < rootWidth / 2 ? -prevRect.width - 8 : rootWidth + 8;

				setIndicator((prev) => ({
					...prev,
					left: exitLeft,
					visible: false,
					instant: false,
				}));
			} else {
				setIndicator((prev) => ({ ...prev, visible: false, instant: true }));
			}

			if (trailRef.current) {
				trailRef.current.style.transition = "opacity 150ms ease";
				trailRef.current.style.opacity = "0";
			}

			prevRectRef.current = null;
			return;
		}

		const nextLeft = activeNode.offsetLeft;
		const nextWidth = activeNode.offsetWidth;
		const nextHeight = activeNode.offsetHeight;
		const prevRect = prevRectRef.current;
		const rootWidth = rootRef.current.offsetWidth;

		// 2. ПОЯВЛЕНИЕ ИЗ КРАЯ (раньше ничего не было выбрано)
		if (!prevRect) {
			const center = nextLeft + nextWidth / 2;
			const entryLeft = center < rootWidth / 2 ? -nextWidth - 8 : rootWidth + 8;

			// Ставим каплю за ближайший бортик без анимации
			setIndicator({
				left: entryLeft,
				width: nextWidth,
				height: nextHeight,
				visible: false,
				instant: true,
			});

			// В следующем кадре выкатываем её на кнопку
			const rafId = requestAnimationFrame(() => {
				requestAnimationFrame(() => {
					setIndicator({
						left: nextLeft,
						width: nextWidth,
						height: nextHeight,
						visible: true,
						instant: false,
					});
				});
			});

			prevRectRef.current = { left: nextLeft, width: nextWidth };
			return () => cancelAnimationFrame(rafId);
		}

		// 3. ПЕРЕХОД МЕЖДУ КНОПКАМИ (обычное движение + шлейф)
		setIndicator({
			left: nextLeft,
			width: nextWidth,
			height: nextHeight,
			visible: true,
			instant: false,
		});

		if (prevRect.left !== nextLeft && trailRef.current) {
			const trail = trailRef.current;
			const isGoingRight = nextLeft > prevRect.left;
			const ease = "cubic-bezier(0.2, 0, 0, 1)";

			trail.style.transition = "none";
			trail.style.opacity = "1";
			trail.style.height = `${nextHeight}px`;
			trail.style.left = `${prevRect.left}px`;
			trail.style.width = `${prevRect.width}px`;

			requestAnimationFrame(() => {
				requestAnimationFrame(() => {
					if (isGoingRight) {
						const fullSpan = nextLeft + nextWidth - prevRect.left;
						trail.style.transition = `width 200ms ${ease}`;
						trail.style.width = `${fullSpan}px`;

						timerRef.current = window.setTimeout(() => {
							trail.style.transition = `left 280ms ${ease}, width 280ms ${ease}`;
							trail.style.left = `${nextLeft}px`;
							trail.style.width = `${nextWidth}px`;
						}, 120);
					} else {
						const fullSpan = prevRect.left + prevRect.width - nextLeft;
						trail.style.transition = `left 200ms ${ease}, width 200ms ${ease}`;
						trail.style.left = `${nextLeft}px`;
						trail.style.width = `${fullSpan}px`;

						timerRef.current = window.setTimeout(() => {
							trail.style.transition = `width 280ms ${ease}`;
							trail.style.width = `${nextWidth}px`;
						}, 120);
					}
				});
			});
		}

		prevRectRef.current = { left: nextLeft, width: nextWidth };

		return () => {
			if (timerRef.current !== null) {
				window.clearTimeout(timerRef.current);
			}
		};
	}, [activeNode]);

	const ease = "cubic-bezier(0.2, 0, 0, 1)";

	return (
		<BottomNavContext.Provider value={{ setActiveNode, clearActiveNode }}>
			<Flex
				ref={rootRef}
				justify={"center"}
				align={"center"}
				position={"fixed"}
				bottom={"8px"}
				left={"50%"}
				transform={"translateX(-50%)"}
				bg={"bg-high"}
				borderRadius={"100px"}
				p={"8px"}
				gap={"4px"}
				overflow={"hidden"}
				{...rest}
			>
				<Box
					ref={trailRef}
					position={"absolute"}
					top={"8px"}
					left={0}
					borderRadius={"24px"}
					bg={"bg-highest"}
					pointerEvents={"none"}
					zIndex={1}
					style={{ opacity: 0 }}
				/>

				<Box
					position={"absolute"}
					top={"8px"}
					left={0}
					borderRadius={"24px"}
					bg={"primary"}
					pointerEvents={"none"}
					zIndex={2}
					style={{
						opacity: indicator.visible ? 1 : 0,
						transform: `translateX(${indicator.left}px) scale(${indicator.visible ? 1 : 0.65})`,
						width: `${indicator.width}px`,
						height: `${indicator.height}px`,
						transition: indicator.instant
							? "none"
							: `transform 280ms ${ease}, width 280ms ${ease}, opacity 200ms ease`,
					}}
				/>

				{children}
			</Flex>
		</BottomNavContext.Provider>
	);
};

type BottomNavigationItemProps = FlexProps & {
	icon?: ReactNode;
	title?: string;
	asLink: ReactElement;
	isActive?: boolean;
};

const Item = ({ icon, asLink, isActive = false, ...rest }: BottomNavigationItemProps) => {
	const ctx = useContext(BottomNavContext);
	const itemRef = useRef<HTMLElement>(null);

	useLayoutEffect(() => {
		const node = itemRef.current;
		if (!node || !ctx) return;

		if (isActive) {
			ctx.setActiveNode(node);
		} else {
			ctx.clearActiveNode(node);
		}
	}, [isActive, ctx]);

	const linkElement = asLink || <a />;

	return (
		<Flex
			ref={itemRef as any}
			position={"relative"}
			zIndex={3}
			justify={"center"}
			align={"center"}
			borderRadius={"12px"}
			color={isActive ? "primary-text" : "subtext"}
			bg={"transparent"}
			transition={"color 180ms ease-out"}
			px={"12px"}
			py={"12px"}
			gap={"4px"}
			asChild
			{...rest}
		>
			{cloneElement(
				linkElement,
				{},
				<Icon w={"24px"} h={"24px"}>
					{icon}
				</Icon>,
			)}
		</Flex>
	);
};

export const BottomNavigation = {
	Root,
	Item,
};
