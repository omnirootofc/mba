import { IconX } from "@tabler/icons-react";
import { type ReactNode, type SubmitEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IconButton } from "../IconButton.tsx";
import { Typo } from "../Typo.tsx";
import styles from "./Modal.module.css";

let openModalsCount = 0;
const BASE_Z_INDEX = 100;

export interface ModalProps {
	isOpen: boolean;
	onChange?: (newState: boolean) => void;
	onSubmit?: (event?: SubmitEvent<HTMLFormElement>) => void;

	title: string;
	description?: string;
	position?: "top" | "center" | "bottom";

	positiveSlot?: ReactNode;
	negativeSlot?: ReactNode;
	children?: ReactNode;
}
export const Modal = ({
	isOpen,
	onChange,
	onSubmit,
	title,
	description,
	position = "center",
	positiveSlot,
	negativeSlot,
	children,
}: ModalProps) => {
	const modalRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);
	const previousActiveElement = useRef<HTMLElement | null>(null);

	// Храним zIndex конкретно для этой открытой модалки
	const [zIndex, setZIndex] = useState(BASE_Z_INDEX);

	useEffect(() => {
		if (!isOpen) return;

		openModalsCount += 1;
		const currentZIndex = BASE_Z_INDEX + openModalsCount;
		setZIndex(currentZIndex);

		previousActiveElement.current = document.activeElement as HTMLElement;

		const timer = setTimeout(() => {
			if (!modalRef.current) return;
			const selector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

			const contentFocusable = contentRef.current?.querySelectorAll(selector);
			if (contentFocusable && contentFocusable.length > 0) {
				(contentFocusable[0] as HTMLElement).focus();
				return;
			}

			const focusable = modalRef.current.querySelectorAll(selector);
			if (focusable.length > 0) {
				(focusable[0] as HTMLElement).focus();
			}
		}, 50);

		// Глобальный Escape, который сработает ТОЛЬКО для самой верхней модалки
		const handleGlobalKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape" && currentZIndex === BASE_Z_INDEX + openModalsCount) {
				e.stopPropagation();
				onChange?.(false);
			}
		};

		document.addEventListener("keydown", handleGlobalKeyDown);

		return () => {
			clearTimeout(timer);
			document.removeEventListener("keydown", handleGlobalKeyDown);
			openModalsCount = Math.max(0, openModalsCount - 1);
			// Возвращаем фокус только если закрылась текущая модалка
			previousActiveElement.current?.focus();
		};
	}, [isOpen]);

	const handleTabKey = (e: React.KeyboardEvent) => {
		if (e.key === "Tab" && modalRef.current) {
			const focusable = modalRef.current.querySelectorAll(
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

	return (
		<>
			{createPortal(
				<div
					className={styles.modal_container}
					data-open={isOpen}
					data-position={position}
					style={{ zIndex }}
					onClick={() => onChange?.(false)}
					onKeyDown={handleTabKey}
				>
					<form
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
						<div
							ref={modalRef}
							className={styles.modal}
							data-open={isOpen}
							onClick={(e) => e.stopPropagation()}
						>
							<div className={styles.header}>
								<div className={styles.left}>
									<Typo variant="headline">{title}</Typo>
									{description && <Typo color="subtext">{description}</Typo>}
								</div>
								<div className={styles.right}>
									<IconButton variant="solid" size="sm" onClick={() => onChange?.(false)}>
										<IconX />
									</IconButton>
								</div>
							</div>

							<div ref={contentRef} className={styles.content}>
								{children}
							</div>

							<div className={styles.footer}>
								<div className={styles.left}>{negativeSlot}</div>
								<div className={styles.right}>{positiveSlot}</div>
							</div>
						</div>
					</form>
				</div>,
				document.getElementById("modals-provider")!,
			)}
		</>
	);
};
