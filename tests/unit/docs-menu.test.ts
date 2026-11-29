import { describe, expect, it } from "vitest";

import { buildDocsLinks } from "../../src/cms/docs-menu";
import type { PublicMenuItem } from "../../src/views/public-content";

const item = (id: string, position: number, target: string, target_kind: PublicMenuItem["target_kind"], children?: PublicMenuItem[]): PublicMenuItem =>
  ({ id, label: id, position, target, target_kind, ...(children ? { children } : {}) });

describe("docs menu", () => {
  it("orders by position and resolves internal paths under the locale docs root", () => {
    const links = buildDocsLinks([item("b", 2, "deploy", "internal_path"), item("a", 1, "/getting-started/", "internal_path")], "th");
    expect(links.map((link) => [link.label, link.href, link.path])).toEqual([
      ["a", "/th/docs/getting-started/", "getting-started"],
      ["b", "/th/docs/deploy/", "deploy"],
    ]);
  });

  it("keeps https links, drops unsafe targets and unresolvable content keys", () => {
    const links = buildDocsLinks([
      item("ext", 1, "https://example.com/guide", "external_url"),
      item("js", 2, "javascript:alert(1)", "external_url"),
      item("http", 3, "http://example.com", "external_url"),
      item("key", 4, "about", "content_key"),
      item("up", 5, "../admin", "internal_path"),
    ], "en");
    expect(links.map((link) => link.label)).toEqual(["ext"]);
    expect(links[0]?.external).toBe(true);
  });

  it("nests children", () => {
    const [parent] = buildDocsLinks([item("p", 1, "guides", "internal_path", [item("c", 1, "guides/api", "internal_path")])], "en");
    expect(parent?.children.map((child) => child.href)).toEqual(["/en/docs/guides/api/"]);
  });
});
