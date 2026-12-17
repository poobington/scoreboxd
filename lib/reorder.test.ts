import { describe, expect, it } from "vitest";
import { dropIndex, moveItem } from "./reorder";

describe("moveItem", () => {
  it("moves an item down and up without changing the original", () => {
    const list = ["a", "b", "c", "d"];
    expect(moveItem(list, 0, 2)).toEqual(["b", "c", "a", "d"]);
    expect(moveItem(list, 3, 0)).toEqual(["d", "a", "b", "c"]);
    expect(list).toEqual(["a", "b", "c", "d"]);
  });

  it("leaves the order alone when an item stays put", () => {
    expect(moveItem(["a", "b"], 1, 1)).toEqual(["a", "b"]);
  });
});

describe("dropIndex", () => {
  // Four 40px rows: middles at 20, 60, 100, 140.
  const middles = [20, 60, 100, 140];

  it("stays in place for a small nudge", () => {
    expect(dropIndex(middles, 1, 70)).toBe(1);
  });

  it("swaps once the dragged middle passes a neighbor's middle", () => {
    expect(dropIndex(middles, 1, 101)).toBe(2);
    expect(dropIndex(middles, 1, 19)).toBe(0);
  });

  it("clamps to the ends when dragged far past them", () => {
    expect(dropIndex(middles, 0, 9999)).toBe(3);
    expect(dropIndex(middles, 3, -9999)).toBe(0);
  });
});
