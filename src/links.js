// The sites that have a mark of their own, and the names that make it redundant.
const MARKED_SITES = {
  "arash.codes": { mark: "home", names: /~/ },
  "blog.arash.codes": { mark: "blog", names: /function\(\)|fn\(\)/ },
  "garden.arash.codes": { mark: "garden", names: /Δ/ },
  "guestbook.arash.codes": { mark: "guestbook", names: /✍/ },
};

const isOwnSite = (host) =>
  host === "arash.codes" || host.endsWith(".arash.codes");

/** @type {typeof import("./links.js").getLinkDefaults} */
export function getLinkDefaults(href, text, currentHost, tab) {
  const { mark, isOutbound } = classifyLink(href, text, currentHost);
  const opensNewTab = tab === "new" || (isOutbound && tab !== "same");

  return {
    ...(mark && { "data-mark": mark }),
    ...(opensNewTab && { target: "_blank", rel: "noopener" }),
  };
}

function classifyLink(href, text, currentHost) {
  if (!/^\s*(https?:)?\/\//i.test(href)) return {};

  let host;
  try {
    host = new URL(href, "https://arash.codes").hostname;
  } catch {
    return {};
  }

  const hasText = text.trim() !== "";
  if (isOwnSite(host)) {
    const site = MARKED_SITES[host];
    return site && hasText && host !== currentHost && !site.names.test(text)
      ? { mark: site.mark }
      : {};
  }

  return { mark: hasText && "outbound", isOutbound: true };
}

// Whole tags are matched, not only links, so that something like `alt="<a>"`
// isn't mistaken for one.
const ATTRIBUTES = `(?:[^"'>]|"[^"]*"|'[^']*')*`;
const TOKENS = new RegExp(
  `<!--[\\s\\S]*?-->|<(script|style|textarea|title)\\b${ATTRIBUTES}>[\\s\\S]*?</\\1\\s*>|</?[a-z]${ATTRIBUTES}>`,
  "gi",
);
const ATTRIBUTE = /([^\s=/"'<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;

const readAttributes = (source) =>
  new Map(
    Array.from(source.matchAll(ATTRIBUTE), ([, name, ...values]) => [
      name.toLowerCase(),
      values.find((value) => value !== undefined) ?? "",
    ]),
  );

/** @type {typeof import("./links.js").markLinks} */
export function markLinks(html, currentHost) {
  return html.replace(TOKENS, (tag, _raw, offset) => {
    const source = /^<a(\s[\s\S]*)>$/i.exec(tag)?.[1];
    if (!source) return tag;

    const attributes = readAttributes(source);
    const start = offset + tag.length;
    const end = html.indexOf("</a", start);
    const text = html
      .slice(start, end === -1 ? undefined : end)
      .replace(TOKENS, "");

    const added = Object.entries(
      getLinkDefaults(
        attributes.get("href") ?? "",
        text,
        currentHost,
        attributes.get("data-tab"),
      ),
    )
      .filter(([name]) => !attributes.has(name))
      .map(([name, value]) => ` ${name}="${value}"`);
    return `<a${added.join("")}${source}>`;
  });
}
