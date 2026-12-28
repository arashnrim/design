import { Renderer } from "@takumi-rs/core";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fetchGeneralSans } from "./general-sans.js";

/*
 * Draws the images shown when a link to one of the sites is shared. Everything
 * stays above the bottom of the image because X lays the page's title over it,
 * and the text is large because previews are often shown at about a quarter of
 * this size.
 *
 * Images can't read CSS, so the colours repeat `--color-bg`, `--color-text` and
 * `--color-surface-strong` from `styles/tokens.css`.
 */

export const LINK_PREVIEW_WIDTH = 1200;
export const LINK_PREVIEW_HEIGHT = 630;

const LEFT = 96;
const TOP = 106;
const TEXT_WIDTH = LINK_PREVIEW_WIDTH - 2 * LEFT;
const TEXT_HEIGHT = 382;
const LINE_HEIGHT = 1.04;
const MAX_LINES = 4;
// The largest size, roughly, that leaves room for `MAX_LINES` lines.
const FONT_SIZE = 88;

// Widths are measured at this size and scaled, as text scales linearly.
const MEASURE_SIZE = 100;

const FONTS = {
  sans: { fontFamily: "General Sans", fontWeight: 700 },
  mono: { fontFamily: "JetBrains Mono", fontWeight: 800, fontStyle: "italic" },
};

const textNode = ({ text, font = "sans" }, fontSize) => ({
  type: "text",
  text,
  style: { ...FONTS[font], fontSize, lineHeight: 1, whiteSpace: "nowrap" },
});

/** Every way to split words into the given number of lines. */
function splitIntoLines(words, count) {
  if (count === 1) return [[words.join(" ")]];

  const splits = [];
  for (let i = 1; i <= words.length - count + 1; i++) {
    for (const rest of splitIntoLines(words.slice(i), count - 1)) {
      splits.push([words.slice(0, i).join(" "), ...rest]);
    }
  }
  return splits;
}

/**
 * Loads the fonts and returns the functions that draw link previews as PNGs.
 *
 * @param {string} fontDirectory Where General Sans is, or should be downloaded to.
 */
export async function createLinkPreviews(fontDirectory) {
  // Resolved from the site, because Astro bundles this file into its build and
  // relative paths stop working.
  const require = createRequire(join(process.cwd(), "package.json"));
  const { normal } = await fetchGeneralSans(fontDirectory);
  const [generalSans, jetBrainsMono] = await Promise.all([
    readFile(normal),
    readFile(
      require.resolve("@arashnrim/design/fonts/JetBrainsMono-VariableItalic.woff2"),
    ),
  ]);

  const renderer = new Renderer();
  await renderer.registerFont({ name: "General Sans", data: generalSans });
  await renderer.registerFont({
    name: "JetBrains Mono",
    data: jetBrainsMono,
    style: "italic",
  });

  /** Measures some text's width at `MEASURE_SIZE`. */
  async function measure(segment) {
    const { children } = await renderer.measure({
      type: "container",
      style: { display: "flex", width: 10000 },
      children: [
        {
          type: "container",
          style: { display: "flex", flexShrink: 0 },
          children: [textNode(segment, MEASURE_SIZE)],
        },
      ],
    });
    return children[0].width;
  }

  /**
   * Breaks a title into as few lines as it needs, with room for `before` at the
   * start of every line and `after` at the end of the last. Only titles that
   * are too long for `MAX_LINES` get a smaller font size.
   */
  async function fitTitle(title, before, after) {
    const words = title.trim().split(/\s+/);
    const widths = new Map();
    const widthOf = async (text) => {
      if (!widths.has(text)) widths.set(text, await measure({ text }));
      return widths.get(text);
    };

    let best = { fontSize: 0, lines: [title] };
    for (let count = 1; count <= Math.min(MAX_LINES, words.length); count++) {
      let narrowest = { widest: Infinity };
      for (const lines of splitIntoLines(words, count)) {
        const lineWidths = await Promise.all(lines.map(widthOf));
        lineWidths[count - 1] += after;
        const widest = Math.max(...lineWidths);
        // Between equally wide options, prefer lines of similar lengths.
        const unevenness = lineWidths.reduce((sum, w) => sum + w * w, 0);
        if (
          widest < narrowest.widest ||
          (widest === narrowest.widest && unevenness < narrowest.unevenness)
        ) {
          narrowest = { widest, unevenness, lines };
        }
      }

      const fontSize = Math.floor(
        Math.min(
          FONT_SIZE,
          (TEXT_WIDTH / (before + narrowest.widest)) * MEASURE_SIZE,
          TEXT_HEIGHT / (count * LINE_HEIGHT),
        ),
      );
      if (fontSize > best.fontSize) best = { fontSize, lines: narrowest.lines };
      if (fontSize === FONT_SIZE) break;
    }
    return best;
  }

  async function render(content) {
    const image = await renderer.render(
      {
        type: "container",
        style: {
          display: "flex",
          width: LINK_PREVIEW_WIDTH,
          height: LINK_PREVIEW_HEIGHT,
          color: "#ffffff",
          backgroundColor: "#0a0a0a",
          backgroundImage:
            "radial-gradient(circle at center, #2a2a2a 4px, transparent 4.5px)",
          backgroundSize: "55px 55px",
          backgroundPosition: "22.5px 10px",
        },
        children: [
          {
            type: "container",
            style: {
              position: "absolute",
              left: LEFT,
              top: TOP,
              height: TEXT_HEIGHT,
              display: "flex",
              alignItems: "center",
            },
            children: [content],
          },
        ],
      },
      {
        width: LINK_PREVIEW_WIDTH,
        height: LINK_PREVIEW_HEIGHT,
        format: "png",
      },
    );
    return new Uint8Array(image);
  }

  return {
    /** Draws a site's name. */
    renderName: (name) => render(textNode(name, FONT_SIZE)),

    /** Draws a page's title, broken into lines, with a site's mark around it. */
    async renderTitle(title, { before, after, gap = 0 }) {
      const { fontSize, lines } = await fitTitle(
        title,
        (await measure(before)) + gap * MEASURE_SIZE,
        after ? await measure(after) : 0,
      );

      return render({
        type: "container",
        style: {
          display: "flex",
          alignItems: "flex-start",
          gap: gap * fontSize,
        },
        children: [
          textNode(before, fontSize),
          {
            type: "container",
            style: {
              display: "flex",
              flexDirection: "column",
              gap: fontSize * (LINE_HEIGHT - 1),
            },
            children: lines.map((text, i) => ({
              type: "container",
              style: { display: "flex", alignItems: "baseline" },
              children:
                after && i === lines.length - 1
                  ? [textNode({ text }, fontSize), textNode(after, fontSize)]
                  : [textNode({ text }, fontSize)],
            })),
          },
        ],
      });
    },
  };
}
