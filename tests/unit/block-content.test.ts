import { describe, expect, it } from "vitest";

import { calloutContent, comparisonContent, imageContent, stepsContent } from "../../src/blocks/block-content";

describe("block content", () => {
  it("reads the names the back office saves and the older ones", () => {
    expect(calloutContent({ heading: "Note", body: "Text" })).toEqual({ title: "Note", body: "Text" });
    expect(calloutContent({ title: "Note", body: "Text" })).toEqual({ title: "Note", body: "Text" });
    expect(calloutContent({ body: "Text" })).toEqual({ title: undefined, body: "Text" });
    expect(calloutContent({ heading: "Note" })).toBeUndefined();
  });

  it("shows every step that has text", () => {
    expect(stepsContent({ steps: ["One", " ", { title: "Two", body: "More" }, { details: { text: "Three" } }] })).toEqual({
      title: undefined,
      items: [{ text: "One" }, { title: "Two", text: "More" }, { text: "Three" }],
    });
    expect(stepsContent({ title: "How", items: ["One"] })?.items).toEqual([{ text: "One" }]);
    expect(stepsContent({ steps: [] })).toBeUndefined();
  });

  it("turns every accepted comparison into one table", () => {
    expect(comparisonContent({ title: "Plans", columns: ["Free", "Pro"], rows: [{ label: "Users", values: ["1", 10] }] })).toEqual({
      title: "Plans", headings: ["", "Free", "Pro"], rows: [{ label: "Users", values: ["1", "10"] }],
    });
    expect(comparisonContent({ columns: ["Plan", "Users"], rows: [["Free", "1"], "Plain"] })).toEqual({
      title: undefined, headings: ["Plan", "Users"], rows: [{ label: "Free", values: ["1"] }, { label: "Plain", values: [""] }],
    });
    expect(comparisonContent({ columns: [{ title: "Free", items: ["1 user", "Email"] }] })).toEqual({
      title: undefined, headings: [], rows: [{ label: "Free", values: ["1 user", "Email"] }],
    });
    expect(comparisonContent({ rows: [{ feature: "Users", free: "1", pro: "10" }] })?.rows).toEqual([{ label: "Users", values: ["1", "10"] }]);
    expect(comparisonContent({ rows: [{}] })).toBeUndefined();
  });

  it("keeps an empty cell in its column", () => {
    expect(comparisonContent({ columns: ["Free", "Pro"], rows: [{ label: "Chat", values: ["", "Yes"] }] })?.rows).toEqual([{ label: "Chat", values: ["", "Yes"] }]);
  });

  it("points an uploaded image at the site and allows only web addresses", () => {
    expect(imageContent({ asset_id: "asset-1", alt: "A", width: 40, height: 30 }, "translation-1")).toEqual({
      src: "/media/translation-1/asset-1", alt: "A", width: 40, height: 30, caption: undefined,
    });
    expect(imageContent({ asset_id: "asset-1", alt: "A" }, undefined)?.src).toBeUndefined();
    expect(imageContent({ src: "https://cdn.example.test/a.png", alt: "A" }, "t")?.src).toBe("https://cdn.example.test/a.png");
    expect(imageContent({ src: "javascript:alert(1)", alt: "A" }, "t")?.src).toBeUndefined();
    expect(imageContent({ src: "//evil.example/a.png", alt: "A" }, "t")?.src).toBeUndefined();
    expect(imageContent({ asset_id: "../secret", alt: "A" }, "t")?.src).toBeUndefined();
    expect(imageContent({ asset_id: "asset-1" }, "t")).toBeUndefined();
  });
});
