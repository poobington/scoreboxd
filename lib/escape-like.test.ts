import { describe, expect, it } from "vitest";
import { escapeLike } from "./escape-like";

describe("escapeLike", () => {
  it("leaves ordinary usernames alone", () => {
    expect(escapeLike("Nick W.")).toBe("Nick W.");
  });

  it("escapes the characters ILIKE treats as wildcards", () => {
    expect(escapeLike("nick_w")).toBe("nick\\_w");
    expect(escapeLike("100%")).toBe("100\\%");
    expect(escapeLike("a\\b")).toBe("a\\\\b");
  });
});
