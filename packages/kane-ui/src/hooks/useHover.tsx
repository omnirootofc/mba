import { useEffect, useRef, useState } from "react";

interface UseHoverOptions {
	delay?: number;
	cooldown?: number;
}

let globalLastVisibleCloseAt = 0;

export const useHover = ({ delay = 300, cooldown = 1500 }: UseHoverOptions = {}) => {
	const ref = useRef<any | null>(null);
	const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
	const [isHover, setIsHover] = useState(false);
	const wasVisible = useRef(false);

	useEffect(() => {
		const element = ref.current;
		if (!element) return;

		const onEnter = () => {
			if (timer.current) clearTimeout(timer.current);
			wasVisible.current = false;

			const elapsed = Date.now() - globalLastVisibleCloseAt;

			if (elapsed < cooldown && globalLastVisibleCloseAt > 0) {
				setIsHover(true);
				wasVisible.current = true;
			} else {
				timer.current = setTimeout(() => {
					setIsHover(true);
					wasVisible.current = true;
				}, delay);
			}
		};

		const onLeave = () => {
			if (timer.current) clearTimeout(timer.current);

			if (isHover || wasVisible.current) {
				globalLastVisibleCloseAt = Date.now();
			}

			setIsHover(false);
			wasVisible.current = false;
		};

		element.addEventListener("mouseenter", onEnter);
		element.addEventListener("mouseleave", onLeave);

		return () => {
			element.removeEventListener("mouseenter", onEnter);
			element.removeEventListener("mouseleave", onLeave);
			if (timer.current) clearTimeout(timer.current);
		};
	}, [delay, cooldown, isHover]);

	return { ref, isHover };
};
