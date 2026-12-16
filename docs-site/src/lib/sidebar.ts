// Upstream slugs are "docs/..." because probo.com serves docs under its
// root; this site uses base "/docs", so the prefix is dropped here.
import { docsSidebar as upstream } from "./docs-sidebar.ts";

type Item = { label: string; slug?: string; items?: Item[]; [k: string]: unknown };

const strip = (items: Item[]): Item[] =>
  items.map((item) => ({
    ...item,
    ...(item.slug !== undefined
      ? { slug: item.slug.replace(/^docs\/?/, "") || "index" }
      : {}),
    ...(item.items ? { items: strip(item.items) } : {}),
  }));

export const docsSidebar = (upstream as Item[]).map((group) => ({
  ...group,
  items: strip(group.items ?? []),
}));
