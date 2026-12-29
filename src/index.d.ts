import type { AstroIntegration } from "astro";

/** For config that can't read CSS variables, like astro-expressive-code's. */
export declare const fontStacks: {
  readonly sans: string;
  readonly mono: string;
};

/** Registers the shared fonts, which sites still have to render with `<Font>`. */
export default function design(): AstroIntegration;
