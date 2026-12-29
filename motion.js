/*
 * Entrance animations: things ease into place the first time they're scrolled
 * to. Nothing is hidden beforehand, so a page without JavaScript (or with
 * reduced motion turned on) simply shows everything where it belongs.
 */

const EASING = "cubic-bezier(.22, .61, .36, 1)";
const DURATION = 500;
const ICON_DURATION = 560;

/** Time between siblings that enter together, and the longest any may wait. */
const STAGGER = 85;
const MAX_DELAY = 360;

/** How much of an element has to be in view before it enters. */
const THRESHOLD = 0.1;

/** The usual entrances, so that the same kind of thing moves alike everywhere. */
export const entrances = {
  /** Cards and list items, which rise into place. */
  card: { from: "0 14px", opacity: 0.58 },
  /** Cards in a row that scrolls sideways, which come in from the right. */
  row: { from: "16px 0", opacity: 0.58 },
  /** Short introductions. Subtle, so the words can be read straight away. */
  text: { from: "0 6px", opacity: 0.8 },
};

/**
 * Animates elements the first time they come into view.
 *
 * @param {Record<string, import("./motion.js").Entrance>} rules
 *   Selectors, and the entrance their elements make.
 * @returns {() => void} Stops watching and ends any entrance still playing.
 */
export function observeEntrances(rules) {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  if (
    reducedMotion.matches ||
    !("IntersectionObserver" in window) ||
    !("animate" in Element.prototype)
  ) {
    return () => {};
  }

  /** @type {WeakMap<Element, number>} */
  const nextStart = new WeakMap();
  /** @type {Map<Element, import("./motion.js").Entrance>} */
  const waiting = new Map();
  /** @type {Set<Animation>} */
  const active = new Set();

  const animate = (element, frames, delay, duration) => {
    const animation = element.animate(frames, {
      duration,
      delay,
      fill: "backwards",
      easing: EASING,
    });
    active.add(animation);
    animation.onfinish = animation.oncancel = () => active.delete(animation);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.intersectionRatio < THRESHOLD) continue;
        const element = entry.target;
        const entrance = waiting.get(element);
        if (!entrance) continue;
        observer.unobserve(element);
        waiting.delete(element);
        if (document.hidden) continue;

        // Stagger siblings across observer callbacks without queuing long delays.
        const group = element.parentElement;
        const now = performance.now();
        const wait = (nextStart.get(group) ?? now) - now;
        const delay = Math.min(MAX_DELAY, Math.max(0, wait));
        nextStart.set(group, now + delay + STAGGER);

        const { from, opacity = 1, icon } = entrance;
        const frames = { translate: [from, "0 0"] };
        if (opacity < 1) frames.opacity = [opacity, 1];
        animate(element, frames, delay, DURATION);

        const iconElement = icon && element.querySelector(icon);
        if (iconElement) {
          animate(iconElement, { scale: [0.9, 1] }, delay, ICON_DURATION);
        }
      }
    },
    { threshold: THRESHOLD },
  );

  for (const [selector, entrance] of Object.entries(rules)) {
    for (const element of document.querySelectorAll(selector)) {
      waiting.set(element, entrance);
      observer.observe(element);
    }
  }

  const stop = () => {
    reducedMotion.removeEventListener("change", stop);
    observer.disconnect();
    waiting.clear();
    active.forEach((animation) => animation.cancel());
  };
  // Someone who turns reduced motion on mid-visit shouldn't have to reload.
  reducedMotion.addEventListener("change", stop);

  return stop;
}
