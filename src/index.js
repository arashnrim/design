import { fontProviders } from "astro/config";
import { fileURLToPath } from "node:url";
import { fetchGeneralSans } from "./fonts.js";

const packageRoot = fileURLToPath(new URL("..", import.meta.url));

const font = (file) =>
  fileURLToPath(new URL(`../fonts/${file}`, import.meta.url));

// Keep these in step with `--sans` and `--mono` in `styles/tokens.css`.
export const fontStacks = {
  sans: 'var(--font-general-sans), system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif',
  mono: 'var(--font-jetbrains-mono), "Courier New", Courier, monospace',
};

/** @type {typeof import("./index.js").default} */
export default function design() {
  return {
    name: "@arashnrim/design",
    hooks: {
      "astro:config:setup": async ({
        addMiddleware,
        command,
        config,
        updateConfig,
      }) => {
        addMiddleware({
          order: "post",
          entrypoint: "@arashnrim/design/links-middleware",
        });

        if (command === "dev") {
          // Vite won't serve a `pnpm link`ed package unless it's allowed here.
          // Setting this turns off Vite's own detection of the site's root, so
          // that has to be listed too.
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
