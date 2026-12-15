import { describe, expect, it } from "vitest";
import { registerSchema } from "./register";

const valid = {
  username: "Nick W",
  email: "nick@example.com",
  password: "password123",
  confirmPassword: "password123",
  avatar: "trophy",
  favoriteSports: [] as string[],
  favoriteTeams: [] as string[],
};

// Returns the first error message for a field, or undefined if it passed.
function errorFor(field: keyof typeof valid, value: string) {
  const result = registerSchema.safeParse({ ...valid, [field]: value });
  return result.error?.issues.find((issue) => issue.path[0] === field)
    ?.message;
}

describe("registerSchema", () => {
  it("accepts valid input", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  describe("username", () => {
    it.each(["abc", "n.w_99", "Nick W", "a".repeat(30)])(
      "accepts %j",
      (username) => {
        expect(errorFor("username", username)).toBeUndefined();
      },
    );

    it("trims spaces at the ends", () => {
      const result = registerSchema.parse({ ...valid, username: "  Nick  " });
      expect(result.username).toBe("Nick");
    });

    it.each([
      ["ab", "Username must be at least 3 characters."],
      ["   ", "Username must be at least 3 characters."],
      ["a".repeat(31), "Username must be 30 characters or fewer."],
      ["big  dog", "Use only letters, numbers, periods, underscores, and single spaces."],
      ["José", "Use only letters, numbers, periods, underscores, and single spaces."],
      ["nick!", "Use only letters, numbers, periods, underscores, and single spaces."],
    ])("rejects %j", (username, message) => {
      expect(errorFor("username", username)).toBe(message);
    });
  });

  describe("email", () => {
    it("trims spaces at the ends", () => {
      const result = registerSchema.parse({ ...valid, email: " nick@example.com " });
      expect(result.email).toBe("nick@example.com");
    });

    it.each(["", "nick", "nick@", "@example.com"])("rejects %j", (email) => {
      expect(errorFor("email", email)).toBe("Enter a valid email address.");
    });
  });

  describe("password", () => {
    it("accepts exactly 8 and 72 characters", () => {
      for (const password of ["a".repeat(8), "a".repeat(72)]) {
        const result = registerSchema.safeParse({
          ...valid,
          password,
          confirmPassword: password,
        });
        expect(result.success).toBe(true);
      }
    });

    it("rejects 7 characters", () => {
      expect(errorFor("password", "a".repeat(7))).toBe(
        "Password must be at least 8 characters.",
      );
    });

    it("rejects 73 characters", () => {
      expect(errorFor("password", "a".repeat(73))).toBe(
        "Password must be 72 characters or fewer.",
      );
    });

    it("rejects a confirmation that doesn't match", () => {
      expect(errorFor("confirmPassword", "password124")).toBe(
        "Passwords don't match.",
      );
    });
  });
});
