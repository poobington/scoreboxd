import { describe, expect, it } from "vitest";
import { profileUrl, usernameFromUrl } from "./profile-url";

describe("usernameFromUrl", () => {
  it("decodes spaces Next.js leaves encoded", () => {
    expect(usernameFromUrl("Nick%20W")).toBe("Nick W");
  });

  it("round-trips every allowed character through profileUrl", () => {
    const name = "Nick W. _99";
    expect(usernameFromUrl(profileUrl(name).slice("/u/".length))).toBe(name);
  });

  it("rejects wildcards and other characters usernames can't have", () => {
    expect(usernameFromUrl("a*")).toBeNull();
    expect(usernameFromUrl("a%25")).toBeNull();
    expect(usernameFromUrl("a%20%20b")).toBeNull();
  });

  it("rejects broken encoding instead of crashing", () => {
    expect(usernameFromUrl("%E0")).toBeNull();
  });
});
