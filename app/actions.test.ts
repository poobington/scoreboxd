import { beforeEach, describe, expect, it, vi } from "vitest";
import { login } from "./actions";

// Stand-ins for Supabase, so tests never sign in to real accounts.
const supabase = { auth: { signInWithPassword: vi.fn() } };
const admin = { rpc: vi.fn() };
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => supabase,
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => admin,
}));

// Next's real redirect() throws to stop the action; this one throws the target.
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));

function form(identifier: string, password = "password123") {
  const data = new FormData();
  data.set("identifier", identifier);
  data.set("password", password);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  supabase.auth.signInWithPassword.mockResolvedValue({ error: null });
  admin.rpc.mockResolvedValue({ data: "nick@example.com", error: null });
});

describe("login", () => {
  it("signs in with an email without looking up a username", async () => {
    await expect(login({}, form(" nick@example.com "))).rejects.toThrow(
      /^redirect:\/$/,
    );
    expect(admin.rpc).not.toHaveBeenCalled();
    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: "nick@example.com",
      password: "password123",
    });
  });

  it("signs in with a username by looking up its email", async () => {
    await expect(login({}, form(" Nick W "))).rejects.toThrow(/^redirect:\/$/);
    expect(admin.rpc).toHaveBeenCalledWith("email_for_username", {
      name: "Nick W",
    });
    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: "nick@example.com",
      password: "password123",
    });
  });

  it("gives the same message for an unknown username and a wrong password", async () => {
    admin.rpc.mockResolvedValue({ data: null, error: null });
    const unknown = await login({}, form("nobody"));
    expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled();

    supabase.auth.signInWithPassword.mockResolvedValue({
      error: { code: "invalid_credentials", status: 400, message: "" },
    });
    const wrongPassword = await login({}, form("nick@example.com"));

    expect(unknown).toEqual({
      error: "Wrong email, username, or password.",
      identifier: "nobody",
    });
    expect(wrongPassword.error).toBe(unknown.error);
  });

  it("asks the user to confirm their email first", async () => {
    supabase.auth.signInWithPassword.mockResolvedValue({
      error: { code: "email_not_confirmed", status: 400, message: "" },
    });
    const state = await login({}, form("nick@example.com"));
    expect(state.error).toMatch(/confirm your email/i);
  });

  it("reports rate limiting", async () => {
    supabase.auth.signInWithPassword.mockResolvedValue({
      error: { code: "over_request_rate_limit", status: 429, message: "" },
    });
    const state = await login({}, form("nick@example.com"));
    expect(state.error).toMatch(/too many/i);
  });

  it("shows a generic error when the username lookup fails", async () => {
    admin.rpc.mockResolvedValue({ data: null, error: { message: "down" } });
    const state = await login({}, form("Nick W"));
    expect(state.error).toBe("Something went wrong. Please try again.");
    expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled();
  });

  it.each([
    ["   ", "password123", "Enter your email or username."],
    ["nick@example.com", "", "Enter your password."],
  ])(
    "rejects %j / %j without calling Supabase",
    async (identifier, password, message) => {
      const state = await login({}, form(identifier, password));
      expect(state.error).toBe(message);
      expect(admin.rpc).not.toHaveBeenCalled();
      expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled();
    },
  );
});
