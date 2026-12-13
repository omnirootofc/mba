import { createSystem, defaultBaseConfig, defineConfig } from "@chakra-ui/react";

// import { animationStyles } from "./animation-styles.ts";
// import { breakpoints } from "./breakpoints.ts";
// import { keyframes } from "./keyframes.ts";
// import { layerStyles } from "./layer-styles.ts";

// import { semanticTokens } from "./semantic_tokens.ts";
// import { slotRecipes } from "./slot-recipes/index.ts";
import { textStyles } from "./text-styles.ts";

// import { tokens } from "./tokens/index.ts";

const themeConfig = defineConfig({
	preflight: true,
	cssVarsPrefix: "chakra",
	cssVarsRoot: ":where(:root, :host)",
	// globalCss,
	theme: {
		semanticTokens: {
			colors: {
				text: { value: "var(--uikit-colors-text)" },
				subtext: { value: "var(--uikit-colors-subtext)" },

				border: { value: "var(--uikit-colors-border)" },
				"border-active": { value: "var(--uikit-colors-border-active)" },

				bg: { value: "var(--uikit-colors-bg)" },
				"bg-opacity": { value: "var(--uikit-colors-bg-opacity)" },
				"bg-backdrop": { value: "var(--uikit-colors-bg-backdrop)" },
				"bg-high": { value: "var(--uikit-colors-bg-high)" },
				"bg-high-opacity": { value: "var(--uikit-colors-bg-high-opacity)" },

				"bg-alt": { value: "var(--uikit-colors-bg-alt)" },
				"bg-alt-text": { value: "var(--uikit-colors-bg-alt-text)" },

				primary: { value: "var(--uikit-colors-primary)" },
				"primary-text": { value: "var(--uikit-colors-primary-text)" },
				"primary-active": { value: "var(--uikit-colors-primary-active)" },

				secondary: { value: "var(--uikit-colors-secondary)" },
				"secondary-text": { value: "var(--uikit-colors-secondary-text)" },
				"secondary-active": { value: "var(--uikit-colors-secondary-active)" },

				neutral: { value: "var(--uikit-colors-neutral)" },
				"neutral-text": { value: "var(--uikit-colors-neutral-text)" },
				"neutral-active": { value: "var(--uikit-colors-neutral-active)" },

				"neutral-high": { value: "var(--uikit-colors-neutral-high)" },
				"neutral-high-text": { value: "var(--uikit-colors-neutral-high-text)" },
				"neutral-high-active": { value: "var(--uikit-colors-neutral-high-active)" },
			},
		},
		// breakpoints,
		// keyframes,
		// tokens,
		// semanticTokens,
		// recipes,
		// slotRecipes,
		textStyles,
		// layerStyles,
		// animationStyles,
	},
});

export const kane_ui_system = createSystem(defaultBaseConfig, themeConfig);
export default kane_ui_system;
