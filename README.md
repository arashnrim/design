# design

Welcome to the repository of the shared design language behind [my website](https://arash.codes), [function()](https://blog.arash.codes) (my blog), and [my guestbook](https://guestbook.arash.codes)! It holds the design tokens, base styles, fonts, and a couple of Astro components that all three sites use, so that they look and feel like they belong to the same person. [Δ Delta](https://garden.arash.codes), my digital garden, borrows the colours and fonts too.

The source code features the following tech stack:

|              Technology              | Description of use                                                                                                                    |
| :----------------------------------: | :------------------------------------------------------------------------------------------------------------------------------------ |
|     [Astro](https://astro.build)     | The framework both sites are built with. This package ships as an Astro integration that registers the fonts, plus shared components. |
|              Plain CSS               | The language the tokens and styles are written in. Custom properties make it easy for each site to override whatever it needs to.     |
| [Changesets](https://changesets.dev) | The tool used to manage versions and the changelog. It lets me tag releases that the sites can pin to.                                |

<details>

<summary>AI-assisted development disclaimer</summary>

This package was created with and is actively being maintained by agentic AI systems. I handed this repo over to test what these systems were capable of, and while I'm still working through how everything connects, especially between this package and the consumer repos, things may continue to shift around frequently. These systems' contributions to this repo include:

- The initial extraction of shared/common styles from my website and blog;
- Identifying the limitation with General Sans' licence and prompting for the solution to programmatically retrieve and bundle it instead;
- Link preview images (`@arashnrim/design/link-preview`), iterated with me through a Figma file;
- Animations (`@arashnrim/design/motion`); and
- Project refactoring (e.g. moving files and their type declarations to `src/`).

</details>

## Motivations

The website and the blog started out as two separate projects, each with its own copy of the same colours, type scale, fonts, and footer. Every small tweak meant making the same change twice, and I figured now would be a better time than any to unify the design language after both websites have styles that are starting to drift.

This project is intentionally small, but the goal is to at least pull everything common into one place. It's also a little experiment in learning more about linked packages!

<details>

<summary>AI-assisted development disclaimer</summary>

This package was created with and is actively being maintained by agentic AI systems. I handed this repo over to test what these systems were capable of, and while I'm still working through how everything connects, especially between this package and the consumer repos, things may continue to shift around frequently. These systems' contributions to this repo include:

- The initial extraction of shared/common styles from my website and blog;
- Identifying the limitation with General Sans' licence and prompting for the solution to programmatically retrieve and bundle it instead;
- Link preview images (`@arashnrim/design/link-preview`), iterated with me through a Figma file;
- Animations (`@arashnrim/design/motion`); and
- Project refactoring (e.g. moving files and their type declarations to `src/`)

</details>

## Project structure

```
design/
├── src/
│   ├── index.js              Astro integration that registers the fonts, plus `fontStacks`
│   ├── fonts.js              downloads General Sans from Fontshare
│   ├── link-preview.js       draws the images shown when a link is shared
│   ├── links.js              decides which links get a mark, and which open in a new tab
│   ├── links-middleware.js   applies that to every page of an Astro site
│   ├── motion.js             eases things into place as they're scrolled to
│   ├── bin.js                the same download as a command, for sites without Astro
│   └── *.d.ts                types for each of the above
├── styles/
│   ├── index.css             imports the four files below, in order
│   ├── tokens.css            custom properties: colour, type, shape, layout
│   ├── base.css              element defaults (body, links, headings, code…)
│   ├── utilities.css         .container, .title, .subtitle, .badge
│   └── links.css             the marks after links: ~, fn(), Δ, ✍️ and ↗
├── components/
│   ├── Footer.astro          the terminal-style footer
│   └── UnstyledAnchor.astro  an <a> without the global link styling
└── fonts/                    JetBrains Mono (variable, woff2)
```

<details>

<summary>Why isn't the code in <code>src/</code> in TypeScript?</summary>

I wish it was too. The consumer repos install this repository as it is, without a build step, and Node refuses to run TypeScript from inside `node_modules`. So the code is JavaScript, with its types in the `.d.ts` files beside it. After changing either, check that they still agree:

```bash
pnpm check
```

`styles/` and `fonts/` stay outside `src/` because the garden refers to their files by path.

</details>

### Tokens

|   Group    | Tokens                                                                                                                                         |
| :--------: | :--------------------------------------------------------------------------------------------------------------------------------------------- |
|  Neutrals  | `--color-bg`, `--color-bg-translucent`, `--color-surface`, `--color-surface-strong`, `--color-selection`, `--color-text`, `--color-text-muted` |
|  Accents   | `--color-info`, `--color-warning`, `--color-danger`                                                                                            |
|    Type    | `--sans`, `--mono`, `--body`, `--subtitle`, `--title`, `--code`                                                                                |
|   Shape    | `--radius-sm` (0.5em), `--radius-md` (0.75em), `--radius` (1em)                                                                                |
|   Layout   | `--section-padding` (3em, then 6em at 768px and 12em at 1024px), `--measure` (920px)                                                           |
| Components | `--badge-bg`                                                                                                                                   |

Breakpoints can't be custom properties, so they're a convention instead: **768px** for tablets and **1024px** for desktops.

Every token can be overridden by a site, such as on `:root`:

```css
:root {
  --badge-bg: #1f1f1f88;
}
```

### Components

`<Footer>` accepts the following props:

|   Prop    | Required | Default                            |
| :-------: | :------: | :--------------------------------- |
|  `path`   |   Yes    | None (e.g. `"~/blog"`)             |
| `repoURL` |   Yes    | None (a link to the site's source) |
| `branch`  |    No    | `"main"`                           |

`<UnstyledAnchor>` accepts any attribute an `<a>` would.

### Link marks

Links that lead to another site say so with a mark at the end:

|  Mark  | Leads to      | `data-mark` | Opens in     |
| :----: | :------------ | :---------- | :----------- |
|   ~    | arash.codes   | `home`      | The same tab |
| `fn()` | The blog      | `blog`      | The same tab |
|   Δ    | The garden    | `garden`    | The same tab |
|   ✍️   | The guestbook | `guestbook` | The same tab |
|   ↗    | Another site  | `outbound`  | A new tab    |

There's no component to remember. On the Astro sites, the integration adds middleware that goes through the links in each finished page, so an ordinary `<a>` or Markdown link is enough. Links that contain only an image, that stay on the same site, or that already say the name (like "Δ Delta") have no mark.

Anything a link sets for itself is kept:

```html
<a href="https://example.com" data-tab="same">Same tab</a>
<a href="/about" data-tab="new">New tab</a>
<a href="https://example.com" rel="noopener nofollow">Its own rel</a>
<a href="https://example.com" data-mark="none">No mark</a>
<a href="https://example.com" data-divider="none">No line before the mark</a>
```

HTML added by a script never passes through the middleware, so run it through `markLinks` from `@arashnrim/design/links` first. The garden isn't an Astro site, so it has a small plugin that calls `getLinkDefaults` from the same file.

### Link previews

`@arashnrim/design/link-preview` draws the images that apps show for a shared link, using [Takumi](https://takumi.kane.tw). Only the blog and the garden need it, since they have a different image for each page. Those sites have to add `@takumi-rs/core` themselves; the others can go without it.

```js
import { createLinkPreviews } from "@arashnrim/design/link-preview";

// General Sans is kept in (or downloaded to) this folder.
const previews = await createLinkPreviews("node_modules/.astro/general-sans");

const png = await previews.renderTitle("Hello, world!", {
  before: { text: "fn(", font: "mono" },
  after: { text: ")", font: "mono" },
  gap: 0.04,
});
```

Titles are all drawn at the same size and broken into up to four lines. Only a title too long for that is drawn smaller.

### Motion

`@arashnrim/design/motion` eases things into place the first time they're scrolled to. Give it the selectors to watch and the entrance each should make:

```astro
<script>
  import { entrances, observeEntrances } from "@arashnrim/design/motion";

  observeEntrances({
    "#preface > p": entrances.text,
    ".post": entrances.card,
  });
</script>
```

|     Entrance     | Movement                                  | Meant for                               |
| :--------------: | :---------------------------------------- | :-------------------------------------- |
| `entrances.card` | Rises 14px, fading in from 58%            | Cards and list items                    |
| `entrances.row`  | Slides in 16px from the right, fading too | Cards in a row that scrolls sideways    |
| `entrances.text` | Rises 6px, fading in from 80%             | Short introductions, not whole articles |

A site can also describe its own, as in `{ from: "0 10px", opacity: 0.58, icon: "svg" }`, where `icon` is something inside the element that should grow slightly.

Nothing is hidden before it enters, so pages still work without JavaScript, and nothing moves for visitors who prefer reduced motion. `observeEntrances` returns a function that stops it, for sites that swap pages without reloading (like the garden).

**Leave articles still.** Text that moves while someone is reading it is distracting, so this is for the pages that lead to them.

## Getting started

To get started, you'll need to add the dependency, register the integration, then perform any config to point and adopt the `@arashnrim/design` package.

1. Add the dependency — changes are pinned to release tag, automatically produced and managed by Changesets. The lockfile on each site records the exact commit, so builds (including Vercel's) stay reproducible.

   ```bash
   pnpm add github:arashnrim/design#v0.6.0
   ```

2. Register the integration — the integration replaces the `fonts` block in `astro.config.mjs`.

   ```js
   import { defineConfig } from "astro/config";
   import design from "@arashnrim/design";

   export default defineConfig({
     integrations: [design() /* , ...others */],
   });
   ```

   Some config can't read CSS variables (e.g. `astro-expressive-code`), so the font stacks are exported directly too:

   ```js
   import design, { fontStacks } from "@arashnrim/design";

   expressiveCode({
     styleOverrides: {
       uiFontFamily: fontStacks.sans,
       codeFontFamily: fontStacks.mono,
     },
   });
   ```

<details>

<summary>Why does this package download a font?</summary>

Because of licencing! [General Sans](https://www.fontshare.com/fonts/general-sans) is free to use on our own sites, but [its licence](https://www.fontshare.com/licenses/itf-ffl) doesn't allow sharing the files through a repository like this one. My workaround here is to download the source files from Fontshare first and keep them in Astro's cache (`node_modules/.astro/general-sans/`) for consumption. If that fails, the build stops instead of going live without the font, which is what Astro's own Fontshare provider would do.

Anything else that needs the font files can call `fetchGeneralSans(directory)` from `@arashnrim/design/fonts`, or run `design-fonts <directory>`, like the garden does. Just don't commit them!

</details>

3. Load the styles and fonts in the base layout

   The shared CSS should be imported **before** any of the site's own styles, so that the site's overrides win.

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
       <Footer path="~/blog" repoURL="https://github.com/arashnrim/blog" />
     </body>
   </html>
   ```

   If a page only wants some of the styles, the individual layers are exported as well: `@arashnrim/design/tokens.css`, `/base.css`, and `/utilities.css`.

## Working on it locally

You'll need to do a few extra steps to make sure that local consumer repos (i.e. `website`, `blog`, `garden`, and `guestbook`) can load the files here and build properly.

0. Clone this repo adjacent to the local consumer repos such that they all share a parent folder:

   ```
   ~/code/
   ├── design/
   ├── website/
   └── blog/
   ```

<details>

<summary>Why adjacent folders?</summary>

Astro 7 mistakes a linked `.astro` file for a path inside the site when the two share no parent folder besides `/` (like `/home/...` and `/tmp/...`, or different drives on Windows), and the build fails with `No cached compile metadata found`. Keeping the repositories side by side avoids that entirely.

</details>

1. Install this repository's own dependencies once. It needs its own copy of `astro` because a linked package resolves imports from where it actually lives, not from the site:

   ```bash
   cd ~/code/design && pnpm install
   ```

2. Once dependencies are installed, point the consumer repo at the working copy:

   ```bash
   cd ~/code/blog && pnpm link ../design
   ```

3. Continue to start the dev server and work as usual in the consumer repo:

   ```bash
   pnpm dev
   ```

   Any edits to the tokens, styles, and components here are now hot-loaded without needing a refresh. The integration lets Vite serve this folder while it's linked, so no extra site config is needed.

> [!WARNING]
> `pnpm link` doesn't touch `package.json`; instead, it adds an override to the site's `pnpm-workspace.yaml` (creating the file if needed):
>
> ```yaml
> overrides:
>   "@arashnrim/design": link:../design
> ```
>
> **Don't commit that!** `../design` doesn't exist on Vercel, so the deploy would fail. To go back to the released version, run `pnpm unlink @arashnrim/design`, which removes the override, along with the file if pnpm created it.

## Releasing

1. Make the change, then describe it with a changeset:

   ```bash
   pnpm changeset
   ```

2. Apply the pending changesets, which bumps `version` in `package.json` and updates `CHANGELOG.md`:

   ```bash
   pnpm changeset version
   ```

3. Commit, then create the tag and push it:

   ```bash
   pnpm changeset git-tag && git push origin main --follow-tags
   ```

4. In each site, move to the new tag:

   ```bash
   pnpm add github:arashnrim/design#v0.6.0
   ```

Versioning is semver-ish: renaming or removing a token, class, or component prop counts as a breaking change, which bumps the minor version while this is still on `0.x`.

## Contributing

This project is **_not_ accepting major contributions** as it is personal. However, if there is an issue — like a visual bug, a token that doesn't behave as described, or other kinds of weird things happening — please feel free to [create an issue](https://github.com/arashnrim/design/issues/new).

If you would like to leave comments about the source code — like possible design and code improvements, or other kinds of feedback — please feel free to [create an issue](https://github.com/arashnrim/design/issues/new) too if you wish!

## Licence

This repository is made open-source with the [MIT License](https://github.com/arashnrim/design/blob/main/LICENSE.md), meaning that you are allowed to modify and distribute the source code as well as use it for private and commercial use provided that the licence and copyright notices are retained. For more information, visit the link above to learn what is permitted by the licence.

The fonts, however, belong to their authors and keep their own licences: [General Sans](https://www.fontshare.com/fonts/general-sans) by the Indian Type Foundry is under the [ITF Free Font License](https://www.fontshare.com/licenses/itf-ffl), which doesn't allow sharing the files through a repository, so they're downloaded from Fontshare instead of being kept here. [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) is included, and is under the SIL Open Font License 1.1.
