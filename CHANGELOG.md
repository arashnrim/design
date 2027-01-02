# Changelog

## 0.7.1

### Patch Changes

- Text styles are now inherited from the page instead of being set on every element, so bold text looks bold again and nested text matches what it sits in.

## 0.7.0

### Minor Changes

- Added `.button`, a shared button for links and real buttons alike, with hovered,
  focused, pressed and disabled looks. `.button--glass` is a see-through version for
  buttons on top of pictures, and `--button-radius` holds the corners they share.

## 0.6.0

### Minor Changes

- Links to other sites now end with a mark (~, fn(), Δ and ✍️ for Arash's own, ↗ for
  the rest), and outbound ones open in a new tab. The integration does this for every
  link; `data-mark="none"` and `data-divider="none"` turn the mark or its line off, and
  `data-tab="same"` or `data-tab="new"` picks the tab.

## 0.5.0

### Minor Changes

- Moved the code into `src/` and renamed `@arashnrim/design/general-sans` to
  `@arashnrim/design/fonts`. `fetchGeneralSans` itself is unchanged.

## 0.4.0

### Minor Changes

- Added `@arashnrim/design/motion`, which eases things into place the first time
  they're scrolled to. The base styles also stop scrolling smoothly for visitors
  who prefer reduced motion.

## 0.3.0

### Minor Changes

- Added `@arashnrim/design/link-preview`, which draws the images shown when a
  link to a site is shared. It needs `@takumi-rs/core`, an optional peer
  dependency.

## 0.2.0

### Minor Changes

- General Sans is now downloaded from Fontshare when a site builds, instead of
  being kept in this package. `fonts/GeneralSans-*.woff2` are gone; sites that
  used them directly can run `design-fonts <directory>` or call
  `fetchGeneralSans(directory)`.

## 0.1.1

### Patch Changes

- Installed and configured Changesets for release management
- Cleaned up code implementation with comments

## 0.1.0

First release, extracted from `arashnrim/website` and `arashnrim/blog`.

- Tokens: neutral and accent colours, type scale, font stacks, radii,
  section padding, `--measure` and `--badge-bg`.
- Base styles and utilities (`.container`, `.title`, `.subtitle`, `.badge`)
  shared by both sites.
- Astro integration that registers General Sans and JetBrains Mono, plus
  `fontStacks` for config that can't read CSS variables.
- Components: `Footer` and `UnstyledAnchor`.
