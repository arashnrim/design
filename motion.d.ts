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
  readonly card: Entrance;
  readonly row: Entrance;
  readonly text: Entrance;
};

/**
 * Animates elements the first time they come into view. Does nothing when the
 * visitor prefers reduced motion.
 *
 * @param rules Selectors, and the entrance their elements make.
 * @returns Stops watching and ends any entrance still playing.
 */
export declare function observeEntrances(
  rules: Record<string, Entrance>,
): () => void;
