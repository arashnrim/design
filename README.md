# @arashnrim/design

The shared design language for [arash.codes](https://arash.codes) and
[blog.arash.codes](https://blog.arash.codes): design tokens, base styles,
fonts and a couple of shared Astro components.

It's deliberately small. Anything only one site uses stays in that site.

## What's inside

```
design/
├── index.js / index.d.ts   Astro integration that registers the fonts, plus `fontStacks`
├── styles/
│   ├── index.css           imports the three files below, in order
│   ├── tokens.css          custom properties: colour, type, shape, layout
│   ├── base.css            element defaults (body, links, headings, code…)
│   └── utilities.css       .container, .title, .subtitle, .badge
├── components/
│   ├── Footer.astro        the terminal-style footer
│   └── UnstyledAnchor.astro  an <a> without the global link styling
└── fonts/                  General Sans + JetBrains Mono (variable, woff2)
```

### Tokens

| Group      | Tokens                                                                                   |
| ---------- | ---------------------------------------------------------------------------------------- |
| Neutrals   | `--color-bg`, `--color-bg-translucent`, `--color-surface`, `--color-surface-strong`, `--color-selection`, `--color-text`, `--color-text-muted` |
| Accents    | `--color-info`, `--color-warning`, `--color-danger`                                      |
| Type       | `--sans`, `--mono`, `--body`, `--subtitle`, `--title`, `--code`                          |
| Shape      | `--radius-sm` (0.5em), `--radius-md` (0.75em), `--radius` (1em)                           |
| Layout     | `--section-padding` (3em → 6em at 768px → 12em at 1024px), `--measure` (920px)          |
| Components | `--badge-bg`                                                                             |

Breakpoints can't be custom properties, so they're a convention:
**768px** (tablet) and **1024px** (desktop).

Every token can be overridden per site, e.g. on `:root`:

```css
:root {
  --badge-bg: #1f1f1f88;
}
```

## Using it in a site

### 1. Add the dependency

Pin to a release tag. The lockfile records the exact commit, so builds
(including Vercel's) are reproducible.

```bash
pnpm add github:arashnrim/design#v0.1.0
```

### 2. Register the integration

The integration replaces the `fonts` block in `astro.config.mjs`.

```js
import { defineConfig } from "astro/config";
import design from "@arashnrim/design";

export default defineConfig({
  integrations: [design() /* , ...others */],
});
```

Config that can't read CSS variables (like astro-expressive-code) can use
the font stacks directly:

```js
import design, { fontStacks } from "@arashnrim/design";

expressiveCode({
  styleOverrides: {
    uiFontFamily: fontStacks.sans,
    codeFontFamily: fontStacks.mono,
  },
});
```

### 3. Load the styles and fonts in the base layout

Import the shared CSS **before** any site styles so that site overrides win.

```astro
---
import "@arashnrim/design/styles.css";
import Footer from "@arashnrim/design/components/Footer.astro";
import { Font } from "astro:assets";
---

<html lang="en">
  <head>
    <Font cssVariable="--font-general-sans" />
    <Font cssVariable="--font-jetbrains-mono" />
  </head>
  <body>
    <slot />
    <Footer path="~/blog" repo="https://github.com/arashnrim/blog" />
  </body>
</html>
```

Individual layers are also exported (`@arashnrim/design/tokens.css`,
`/base.css`, `/utilities.css`) if a page only wants some of them.

### Components

`<Footer>`:

| Prop      | Required | Default                          |
| --------- | -------- | -------------------------------- |
| `path`    | yes      | (e.g. `"~/blog"`)                  |
| `repo`    | yes      | (link to the site's source)        |
| `branch`  | no       | `"main"`                         |
| `profile` | no       | `"https://arash.codes/#connect"` |

`<UnstyledAnchor>` takes any `<a>` attributes.

## Working on it locally

Clone this repo **next to** the sites, so they share a parent folder:

```
~/code/
├── design/
├── website/
└── blog/
```

Then install this repo's own dependencies once. It needs its own copy of
`astro`, because a linked package resolves imports from where it actually
lives, not from the site:

```bash
cd ~/code/design && pnpm install
```

Point a site at your working copy:

```bash
cd ~/code/blog && pnpm link ../design
```

`pnpm dev` in the site now hot-reloads edits to the tokens, styles and
components here, in the browser, without a refresh. The integration lets
Vite serve this folder while you're linked, so no site config is needed.

`pnpm link` doesn't touch `package.json`. It adds an override to the site's
`pnpm-workspace.yaml` (creating the file if needed):

```yaml
overrides:
  "@arashnrim/design": link:../design
```

**Don't commit that.** `../design` doesn't exist on Vercel, so the deploy
would fail. To go back to the released version:

- **pnpm 12** (the blog): `pnpm unlink @arashnrim/design` removes the
  override, and the file too if pnpm created it.
- **pnpm 10** (the website): `pnpm unlink` says "Nothing to unlink" and
  leaves the override in place. Delete those two lines from
  `pnpm-workspace.yaml` by hand, then run `pnpm install`.

> **Why the sibling folders?** Astro 7 mistakes a linked `.astro` file for a
> path inside the site when the two share no parent folder besides `/`
> (e.g. `/home/…` vs `/tmp/…`, or different drives on Windows), and the build
> fails with `No cached compile metadata found`. Keeping the repos side by
> side avoids it.

## Releasing

1. Make the change, bump `version` in `package.json` and add a line to
   `CHANGELOG.md`.
2. Commit, then tag and push:

   ```bash
   git tag v0.2.0 && git push origin main --tags
   ```

3. In each site, move to the new tag:

   ```bash
   pnpm add github:arashnrim/design#v0.2.0
   ```

Versioning is semver-ish: renaming or removing a token, class or component
prop is a breaking change (bump the minor while we're on `0.x`).

## Licences

Code is MIT (see `LICENSE.md`). The fonts are their authors' and keep their
own licences: [General Sans](https://www.fontshare.com/fonts/general-sans)
(Indian Type Foundry, ITF Free Font License) and
[JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) (SIL Open Font
License 1.1).
