export interface LinkDefaults {
  /** Which mark follows the link: `home`, `blog`, `garden`, `guestbook` or
   * `outbound`. */
  "data-mark"?: string;
  target?: string;
  rel?: string;
}

/**
 * Works out the attributes a link should have unless it sets its own.
 *
 * @param href Where the link goes.
 * @param text The link's text. Links without any, such as images, get no mark,
 *   nor do those that already say the mark's name.
 * @param currentHost The site the link is on, which doesn't mark its own links.
 * @param tab The link's `data-tab`: `same` or `new`. Anything else leaves it to
 *   where the link goes.
 */
export declare function getLinkDefaults(
  href: string,
  text: string,
  currentHost?: string,
  tab?: string,
): LinkDefaults;

/** Adds the defaults above to every link in some HTML. */
export declare function markLinks(html: string, currentHost?: string): string;
