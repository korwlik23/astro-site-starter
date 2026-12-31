import { describe, expect, it, vi } from "vitest";

import { APIRequestError } from "../../src/api/errors";
import { loadSearchPage, searchHitPath, searchPath } from "../../src/cms/search-page";

const answer = { items: [], has_more: true };
const load = (query: string, search = vi.fn().mockResolvedValue(answer), available = true) =>
  loadSearchPage({ search }, async () => available, "th", new URLSearchParams(query)).then((page) => ({ page, search }));
const failing = (status: number) => vi.fn().mockRejectedValue(new APIRequestError("failed", status));

describe("search page", () => {
  it("shows only the form until something is asked", async () => {
    const { page, search } = await load("q=%20%20");
    expect(page).toEqual({ state: "idle", text: "", page: 1 });
    expect(search).not.toHaveBeenCalled();
  });

  it("asks for the page in the address", async () => {
    const { page, search } = await load("q=%20บ้าน%20&page=3");
    expect(search).toHaveBeenCalledWith("th", "บ้าน", 10, 20);
    expect(page).toEqual({ state: "results", text: "บ้าน", page: 3, items: [], hasMore: true });
  });

  it.each(["0", "-1", "1.5", "x", "9999999"])("treats page %s as the first", async (number) => {
    expect((await load(`q=house&page=${number}`)).search).toHaveBeenCalledWith("th", "house", 10, 0);
  });

  it("offers no page past what the API serves", async () => {
    const { page, search } = await load("q=house&page=51");
    expect(search).toHaveBeenCalledWith("th", "house", 10, 500);
    expect(page).toMatchObject({ page: 51, hasMore: false });
  });

  it("says why there is no result", async () => {
    expect((await load("q=a", failing(400))).page).toEqual({ state: "invalid", text: "a", page: 1 });
    expect((await load("q=house", failing(429))).page.state).toBe("limited");
    expect((await load("q=house", failing(503))).page.state).toBe("unavailable");
  });

  it("does not exist while the search module is off", async () => {
    await expect(load("", undefined, false)).rejects.toMatchObject({ status: 404 });
    await expect(load("q=house", failing(404))).rejects.toMatchObject({ status: 404 });
  });

  it("does not send a text the API would refuse for its length", async () => {
    const { page, search } = await load(`q=${"ก".repeat(101)}`);
    expect(page.state).toBe("invalid");
    expect(search).not.toHaveBeenCalled();
  });

  it("links to the page that shows the hit", () => {
    expect(searchHitPath("th", { kind: "post", slug: "house", path: "/house" })).toBe("/th/blog/house/");
    expect(searchHitPath("th", { kind: "page", slug: "team", path: "/about/team" })).toBe("/th/about/team/");
    expect(searchPath("th", "บ้าน & สวน", 2)).toBe(`/th/search/?${new URLSearchParams({ q: "บ้าน & สวน", page: "2" })}`);
    expect(searchPath("th", "house", 1)).toBe("/th/search/?q=house");
  });
});
