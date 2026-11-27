import { describe, expect, it } from "vitest";

import {
  defaultThemePreset,
  getThemePreset,
  isThemePresetId,
  listThemePresets,
  resolveThemePreset,
  themePresetIds,
} from "../../src/themes/registry";

describe("theme registry", () => {
  it("lists six distinct presets in a stable order", () => {
    expect(listThemePresets().map((preset) => preset.id)).toEqual([...themePresetIds]);
    expect(new Set(themePresetIds).size).toBe(6);
  });

  it("gives every preset a home composition without duplicate sections", () => {
    for (const preset of listThemePresets()) {
      expect(preset.layout.sections.length).toBeGreaterThan(3);
      expect(new Set(preset.layout.sections).size).toBe(preset.layout.sections.length);
      expect(preset.layout.sections.at(-1)).toBe("cta");
      // Navigation and hero calls to action link to these anchors on every theme.
      for (const anchor of ["features", "stack", "faq"] as const) {
        expect(preset.layout.sections, `${preset.id} ${anchor}`).toContain(anchor);
      }
    }
  });

  it("only accepts registered ids", () => {
    expect(isThemePresetId("swiss")).toBe(true);
    expect(isThemePresetId("Swiss")).toBe(false);
    expect(isThemePresetId("__proto__")).toBe(false);
    expect(isThemePresetId(undefined)).toBe(false);
  });

  it("resolves the first valid candidate and falls back to the default", () => {
    expect(resolveThemePreset("brutal", "swiss")).toBe("brutal");
    expect(resolveThemePreset("unknown", "midnight")).toBe("midnight");
    expect(resolveThemePreset(undefined, null, 42)).toBe(defaultThemePreset);
    expect(getThemePreset(defaultThemePreset).id).toBe(defaultThemePreset);
  });
});
