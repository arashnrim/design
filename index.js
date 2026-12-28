import { fontProviders } from "astro/config";
import { fileURLToPath } from "node:url";
import { fetchGeneralSans } from "./general-sans.js";

/** This package's folder on disk (a symlink target when `pnpm link`ed). */
const packageRoot = fileURLToPath(new URL(".", import.meta.url));

/** Resolves a font file shipped in this package to an absolute path. */
const font = (file) =>
  fileURLToPath(new URL(`./fonts/${file}`, import.meta.url));

/**
 * Font stacks, for config that can't read CSS custom properties
 * (e.g. astro-expressive-code's `styleOverrides`). These mirror
 * `--sans` and `--mono` in `styles/tokens.css`.
 */
export const fontStacks = {
  sans: 'var(--font-general-sans), system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif',
  mono: 'var(--font-jetbrains-mono), "Courier New", Courier, monospace',
};

/**
 * Registers the shared fonts with Astro's Fonts API: General Sans, downloaded
 * from Fontshare, and JetBrains Mono, shipped in this package. Sites still need
 * to render them in <head> with
 *
 *   <Font cssVariable="--font-general-sans" />
 *   <Font cssVariable="--font-jetbrains-mono" />
 *
 * @returns {import("astro").AstroIntegration}
 */
export default function design() {
  return {
    name: "@arashnrim/design",
    hooks: {
      "astro:config:setup": async ({ command, config, updateConfig }) => {
        if (command === "dev") {
          // When this package is `pnpm link`ed from outside the site, Vite
          // refuses to serve its files to the browser. Allow it explicitly.
          // Setting `fs.allow` turns off Vite's own workspace-root detection,
          // so the site's root has to be listed too.
          updateConfig({
            vite: {
              server: {
                fs: { allow: [fileURLToPath(config.root), packageRoot] },
              },
            },
          });
        }

        // Astro has its own Fontshare provider, but when Fontshare is down it only
        // logs a warning and builds the site without the font.
        const generalSans = await fetchGeneralSans(
          fileURLToPath(new URL("./general-sans/", config.cacheDir)),
        );

        updateConfig({
          fonts: [
            {
              provider: fontProviders.local(),
              name: "General Sans",
              cssVariable: "--font-general-sans",
              options: {
                variants: [
                  {
                    src: [generalSans.normal],
                    weight: "500 700",
                    style: "normal",
                  },
                  {
                    src: [generalSans.italic],
                    weight: "500 700",
                    style: "italic",
                  },
                ],
              },
            },
            {
              provider: fontProviders.local(),
              name: "JetBrains Mono",
              cssVariable: "--font-jetbrains-mono",
              options: {
                variants: [
                  {
                    src: [font("JetBrainsMono-Variable.woff2")],
                    weight: "400 800",
                    style: "normal",
                  },
                  {
                    src: [font("JetBrainsMono-VariableItalic.woff2")],
                    weight: "400 800",
                    style: "italic",
                  },
                ],
              },
            },
          ],
        });
      },
    },
  };
}
