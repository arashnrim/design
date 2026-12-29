export declare const LINK_PREVIEW_WIDTH: 1200;
export declare const LINK_PREVIEW_HEIGHT: 630;

export interface LinkPreviewText {
  text: string;
  /** Bold General Sans (the default) or extra bold, italic JetBrains Mono. */
  font?: "sans" | "mono";
}

export interface LinkPreviewMark {
  /** Drawn before the title's first line. */
  before: LinkPreviewText;
  /** Drawn after the title's last line. */
  after?: LinkPreviewText;
  /** The space between `before` and the title, relative to the font size. */
  gap?: number;
}

export interface LinkPreviews {
  /** Draws a site's name. */
  renderName(name: LinkPreviewText): Promise<Uint8Array<ArrayBuffer>>;
  /** Draws a page's title, broken into lines, with a site's mark around it. */
  renderTitle(
    title: string,
    mark: LinkPreviewMark,
  ): Promise<Uint8Array<ArrayBuffer>>;
}

/** `fontDirectory` is where General Sans is, or should be downloaded to. */
export declare function createLinkPreviews(
  fontDirectory: string,
): Promise<LinkPreviews>;
