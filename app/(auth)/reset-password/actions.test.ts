import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetPassword } from "./actions";

// A stand-in for Supabase, so tests never change real passwords.
const supabase = { auth: { getClaims: vi.fn(), updateUser: vi.fn() } };
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => supabase,
}));

// Next's real redirect() throws to stop the action; this one throws the target.
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));

function form(password: string, confirmPassword = password) {
  const data = new FormData();
  data.set("password", password);
  data.set("confirmPassword", confirmPassword);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  supabase.auth.getClaims.mockResolvedValue({ data: { claims: { sub: "u1" } } });
  supabase.auth.updateUser.mockResolvedValue({ error: null });
});

describe("resetPassword", () => {
  it("saves the new password and sends the user home", async () => {
    await expect(resetPassword({}, form("newpassword1"))).rejects.toThrow(
      /^redirect:\/$/,
    );
    expect(supabase.auth.updateUser).toHaveBeenCalledWith({
      password: "newpassword1",
    });
  });

  it("asks for a new link when the user isn't signed in", async () => {
    supabase.auth.getClaims.mockResolvedValue({ data: null });
    const state = await resetPassword({}, form("newpassword1"));
    expect(state).toEqual({ expired: true });
    expect(supabase.auth.updateUser).not.toHaveBeenCalled();
  });

  it.each([
    ["short", "short", "password", "Password must be at least 8 characters."],
    ["newpassword1", "newpassword2", "confirmPassword", "Passwords don't match."],
  ] as const)(
    "rejects %j / %j without calling Supabase",
    async (password, confirm, field, message) => {
      const state = await resetPassword({}, form(password, confirm));
      expect(state.errors?.[field]?.[0]).toBe(message);
      expect(supabase.auth.updateUser).not.toHaveBeenCalled();
    },
  );

  it("rejects reusing the current password", async () => {
    supabase.auth.updateUser.mockResolvedValue({
      error: { code: "same_password", status: 422, message: "" },
    });
    const state = await resetPassword({}, form("oldpassword1"));
    expect(state.errors?.password?.[0]).toMatch(/different/);
  });

  it("shows a generic error when Supabase fails", async () => {
    supabase.auth.updateUser.mockResolvedValue({
      error: { code: "unexpected_failure", status: 500, message: "" },
    });
    const state = await resetPassword({}, form("newpassword1"));
    expect(state.formError).toBe("Something went wrong. Please try again.");
  });
});
