export interface Entrance {
  /** Where it starts, relative to its place, as a CSS `translate` value. */
  from: string;
  /** How visible it is at the start. Leave out to move without fading. */
  opacity?: number;
  /** Selector for an icon inside the element, which grows slightly. */
  icon?: string;
}

/** The usual entrances, so that the same kind of thing moves alike everywhere. */
export declare const entrances: {
  /** Cards and list items, which rise into place. */
  readonly card: Entrance;
  /** Cards in a row that scrolls sideways, which come in from the right. */
  readonly row: Entrance;
  /** Short introductions. Subtle, so the words can be read straight away. */
  readonly text: Entrance;
};

/**
 * Animates elements the first time they come into view. Nothing is hidden
 * beforehand, and nothing moves for visitors who prefer reduced motion.
 *
 * @param rules Selectors, and the entrance their elements make.
 * @returns Stops watching and ends any entrance still playing.
 */
export declare function observeEntrances(
  rules: Record<string, Entrance>,
): () => void;
