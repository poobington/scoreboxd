import { describe, expect, it } from "vitest";
import { BIO_MAX, bioSchema } from "./bio";

describe("bioSchema", () => {
  it("trims the ends but keeps line breaks inside", () => {
    expect(bioSchema.parse("  Lakers fan.\r\n\r\nGo Bills!  ")).toBe(
      "Lakers fan.\n\nGo Bills!",
    );
  });

  it("allows an empty bio", () => {
    expect(bioSchema.parse("   ")).toBe("");
  });

  it("allows exactly the limit, counting a line break once", () => {
    // 248 letters + one line break + "b" = 250 characters once "\r\n" becomes "\n".
    expect(bioSchema.safeParse("a".repeat(BIO_MAX - 2) + "\r\nb").success).toBe(true);
    expect(bioSchema.safeParse("a".repeat(BIO_MAX - 1) + "\r\nb").success).toBe(false);
  });

  it("counts an emoji as one character, like Postgres", () => {
    expect(bioSchema.safeParse("🏀".repeat(BIO_MAX)).success).toBe(true);
    expect(bioSchema.safeParse("🏀".repeat(BIO_MAX + 1)).success).toBe(false);
  });
});
