import { describe, expect, it } from "vitest";

import {
  buildPrimaryNavigation,
  languagePath,
  normalizeCurrentPath,
} from "../../src/components/site/navigation-model";

const navigation = {
  primary_label: "Primary navigation",
  features: "Features",
  architecture: "Architecture",
  faq: "FAQ",
  blog: "Blog",
  search: "Search",
};

describe("localized navigation model", () => {
  it("links the home sections and the blog index", () => {
    expect(buildPrimaryNavigation("en", navigation, false)).toEqual([
      { id: "features", label: "Features", href: "/en/#features" },
      { id: "architecture", label: "Architecture", href: "/en/#architecture" },
      { id: "faq", label: "FAQ", href: "/en/#faq" },
      { id: "blog", label: "Blog", href: "/en/blog/" },
    ]);
  });

  it("adds search only while the API has it on", () => {
    expect(buildPrimaryNavigation("th", navigation, true).at(-1)).toEqual({ id: "search", label: "Search", href: "/th/search/" });
  });

  it.each([
    ["", ""],
    ["/", ""],
    ["blog", "blog"],
    ["/blog/", "blog"],
    ["guides/getting-started", "guides/getting-started"],
  ])("normalizes current path %s", (input, output) => {
    expect(normalizeCurrentPath(input)).toBe(output);
  });

  it("preserves home, blog, and content paths when switching language", () => {
    expect(languagePath("th", "")).toBe("/th/");
    expect(languagePath("th", "blog")).toBe("/th/blog/");
    expect(languagePath("th", "guides/getting-started")).toBe("/th/guides/getting-started/");
  });

  it("rejects traversal instead of falling back to a different language path", () => {
    expect(() => languagePath("th", "../private")).toThrow("current path");
  });
});
