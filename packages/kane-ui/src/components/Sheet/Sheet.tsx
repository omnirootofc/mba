import { Flex } from "@chakra-ui/react";
import { IconX } from "@tabler/icons-react";
import { type PointerEvent, type ReactNode, type SubmitEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IconButton } from "../IconButton.tsx";
import { Typo } from "../Typo.tsx";
import styles from "./Sheet.module.css";

let openSheetsCount = 0;
const BASE_Z_INDEX = 100;
const MOBILE_BREAKPOINT = 500;

export interface SheetProps {
	isOpen: boolean;
	onChange?: (newState: boolean) => void;
	onSubmit?: (event?: SubmitEvent<HTMLFormElement>) => void;

	title?: string;
	description?: string;

	positiveSlot?: ReactNode;
	negativeSlot?: ReactNode;
	children?: ReactNode;
}

export const Sheet = ({
	isOpen,
	onChange,
	onSubmit,
	title,
	description,
	positiveSlot,
	negativeSlot,
	children,
}: SheetProps) => {
	const sheetRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);
	const previousActiveElement = useRef<HTMLElement | null>(null);

	const [zIndex, setZIndex] = useState(BASE_Z_INDEX);
	const [isMobile, setIsMobile] = useState(() =>
		typeof window !== "undefined" ? window.innerWidth <= MOBILE_BREAKPOINT : false,
	);

	// Рефы для отслеживания физики драга без лишних ререндеров
	const dragState = useRef({
		isDragging: false,
		startY: 0,
		currentY: 0,
		lastY: 0,
		lastTime: 0,
		velocity: 0,
	});

	useEffect(() => {
		const media = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
		setIsMobile(media.matches);

		const handleMediaChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
		media.addEventListener("change", handleMediaChange);
		return () => media.removeEventListener("change", handleMediaChange);
	}, []);

	// Сбрасываем инлайн-смещение при открытии/закрытии
	useEffect(() => {
		if (sheetRef.current) {
			sheetRef.current.style.setProperty("--drag-y", "0px");
			sheetRef.current.removeAttribute("data-dragging");
		}
	}, [isOpen]);

	useEffect(() => {
		if (!isOpen) return;

		openSheetsCount += 1;
		const currentZIndex = BASE_Z_INDEX + openSheetsCount;
		setZIndex(currentZIndex);

		previousActiveElement.current = document.activeElement as HTMLElement;

		const timer = setTimeout(() => {
			if (!sheetRef.current) return;
			const selector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

			const contentFocusable = contentRef.current?.querySelectorAll(selector);
			if (contentFocusable && contentFocusable.length > 0) {
				(contentFocusable[0] as HTMLElement).focus();
				return;
			}

			const focusable = sheetRef.current.querySelectorAll(selector);
			if (focusable.length > 0) {
				(focusable[0] as HTMLElement).focus();
			}
		}, 50);

		const handleGlobalKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape" && currentZIndex === BASE_Z_INDEX + openSheetsCount) {
				e.stopPropagation();
				onChange?.(false);
			}
		};

		document.addEventListener("keydown", handleGlobalKeyDown);

		return () => {
			clearTimeout(timer);
			document.removeEventListener("keydown", handleGlobalKeyDown);
			openSheetsCount = Math.max(0, openSheetsCount - 1);
			previousActiveElement.current?.focus();
		};
	}, [isOpen]);

	const handleTabKey = (e: React.KeyboardEvent) => {
		if (e.key === "Tab" && sheetRef.current) {
			const focusable = sheetRef.current.querySelectorAll(
				'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
			);
			if (focusable.length === 0) return;

			const first = focusable[0] as HTMLElement;
			const last = focusable[focusable.length - 1] as HTMLElement;

			if (e.shiftKey && document.activeElement === first) {
				last.focus();
				e.preventDefault();
			} else if (!e.shiftKey && document.activeElement === last) {
				first.focus();
				e.preventDefault();
			}
		}
	};

	const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
		if (!isMobile || !sheetRef.current) return;
		// Не перехватываем нажатие, если тапнули по кнопке закрытия внутри хедера
		if ((e.target as HTMLElement).closest("button")) return;

		e.currentTarget.setPointerCapture(e.pointerId);

		const now = performance.now();
		dragState.current = {
			isDragging: true,
			startY: e.clientY,
			currentY: 0,
			lastY: e.clientY,
			lastTime: now,
			velocity: 0,
		};

		sheetRef.current.setAttribute("data-dragging", "true");
	};

	const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
		if (!dragState.current.isDragging || !sheetRef.current) return;

		const now = performance.now();
		const dt = now - dragState.current.lastTime;
		if (dt > 0) {
			// Скорость в px/ms
			dragState.current.velocity = (e.clientY - dragState.current.lastY) / dt;
		}

		dragState.current.lastY = e.clientY;
		dragState.current.lastTime = now;

		const rawDelta = e.clientY - dragState.current.startY;
		// Если тянут вверх — добавляем резиновую инерцию (сопротивление)
		const dampedDelta = rawDelta < 0 ? rawDelta * 0.2 : rawDelta;
		dragState.current.currentY = dampedDelta;

		sheetRef.current.style.setProperty("--drag-y", `${dampedDelta}px`);
	};

	const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
		if (!dragState.current.isDragging || !sheetRef.current) return;

		e.currentTarget.releasePointerCapture(e.pointerId);
		dragState.current.isDragging = false;
		sheetRef.current.removeAttribute("data-dragging");

		const sheetHeight = sheetRef.current.offsetHeight || 300;
		const { currentY, velocity } = dragState.current;

		// Закрываем, если протащили больше 30% высоты (или 120px) ИЛИ был резкий флик вниз
		const isFastSwipe = velocity > 0.5 && currentY > 30;
		const isFarEnough = currentY > Math.min(sheetHeight * 0.3, 120);

		if (isFastSwipe || isFarEnough) {
			onChange?.(false);
		} else {
			// Пружиним обратно в исходное положение
			sheetRef.current.style.setProperty("--drag-y", "0px");
		}
	};

	const portalRoot = typeof document !== "undefined" ? document.getElementById("modals-provider") : null;
	if (!portalRoot) return null;

	return createPortal(
		<Flex
			className={styles.overlay}
			data-open={isOpen}
			data-mobile={isMobile}
			style={{ zIndex }}
			onClick={() => onChange?.(false)}
			onKeyDown={handleTabKey}
		>
			<form
				className={styles.form}
				onSubmit={(e) => {
					e.stopPropagation();
					e.preventDefault();
					onSubmit?.(e);
				}}
				onKeyDown={(e) => {
					if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
						e.preventDefault();
						onSubmit?.();
					}
				}}
			>
				<Flex
					ref={sheetRef}
					className={styles.sheet}
					direction="column"
					gap="8px"
					data-open={isOpen}
					data-mobile={isMobile}
					onClick={(e) => e.stopPropagation()}
				>
					<Flex
						className={styles.header}
						direction="column"
						gap="8px"
						data-mobile={isMobile}
						onPointerDown={handlePointerDown}
						onPointerMove={handlePointerMove}
						onPointerUp={handlePointerUp}
						onPointerCancel={handlePointerUp}
					>
						{isMobile && (
							<Flex w="100%" justify="center" pt="2px">
								<div className={styles.drag_handle} />
							</Flex>
						)}

						<Flex justify="space-between" align="center" w="100%">
							<Flex direction="column" justify={"center"}>
								{title && <Typo variant="headline">{title}</Typo>}
								{description && <Typo color="subtext">{description}</Typo>}
							</Flex>

							<Flex>
								<IconButton variant="solid" size="sm" onClick={() => onChange?.(false)}>
									<IconX />
								</IconButton>
							</Flex>
						</Flex>
					</Flex>

					<Flex ref={contentRef} className={styles.content} direction="column" gap="8px" w="100%">
						{children}
					</Flex>

					{(negativeSlot || positiveSlot) && (
						<Flex gap={"8px"} className={styles.footer} justify="space-between" mt="auto" w="100%">
							{negativeSlot}
							{positiveSlot}
						</Flex>
					)}
				</Flex>
			</form>
		</Flex>,
		portalRoot,
	);
};
