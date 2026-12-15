import { beforeEach, describe, expect, it, vi } from "vitest";
import { requestPasswordReset } from "./actions";

// A stand-in for Supabase, so tests never send real emails.
const supabase = { auth: { resetPasswordForEmail: vi.fn() } };
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => supabase,
}));

function form(email: string) {
  const data = new FormData();
  data.set("email", email);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  supabase.auth.resetPasswordForEmail.mockResolvedValue({ error: null });
});

describe("requestPasswordReset", () => {
  it("sends the reset email to the trimmed address", async () => {
    const state = await requestPasswordReset({}, form(" nick@example.com "));
    expect(supabase.auth.resetPasswordForEmail).toHaveBeenCalledWith(
      "nick@example.com",
    );
    expect(state).toEqual({ sentTo: "nick@example.com" });
  });

  it("rejects an invalid email without calling Supabase", async () => {
    const state = await requestPasswordReset({}, form("nick"));
    expect(state).toEqual({ error: "Enter a valid email address.", email: "nick" });
    expect(supabase.auth.resetPasswordForEmail).not.toHaveBeenCalled();
  });

  it("reports rate limiting", async () => {
    supabase.auth.resetPasswordForEmail.mockResolvedValue({
      error: { code: "over_email_send_rate_limit", status: 429, message: "" },
    });
    const state = await requestPasswordReset({}, form("nick@example.com"));
    expect(state.error).toMatch(/too many/i);
  });

  it("shows a generic error when Supabase fails", async () => {
    supabase.auth.resetPasswordForEmail.mockResolvedValue({
      error: { code: "unexpected_failure", status: 500, message: "" },
    });
    const state = await requestPasswordReset({}, form("nick@example.com"));
    expect(state.error).toBe("Something went wrong. Please try again.");
  });
});
