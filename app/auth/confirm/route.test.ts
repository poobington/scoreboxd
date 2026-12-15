import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

const supabase = { auth: { verifyOtp: vi.fn() } };
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => supabase,
}));

// Next's real redirect() throws to stop the handler; this one throws the target.
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));

function visit(query: string) {
  return GET(new NextRequest(`http://localhost:3000/auth/confirm?${query}`));
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  supabase.auth.verifyOtp.mockResolvedValue({ error: null });
});

describe("GET /auth/confirm", () => {
  it("verifies the token and sends the user home", async () => {
    await expect(visit("token_hash=abc&type=email")).rejects.toThrow(
      /^redirect:\/$/, // exactly "/", not "/auth/error"
    );
    expect(supabase.auth.verifyOtp).toHaveBeenCalledWith({
      type: "email",
      token_hash: "abc",
    });
  });

  it("sends a password-reset link to the reset page", async () => {
    await expect(visit("token_hash=abc&type=recovery")).rejects.toThrow(
      "redirect:/reset-password",
    );
    expect(supabase.auth.verifyOtp).toHaveBeenCalledWith({
      type: "recovery",
      token_hash: "abc",
    });
  });

  it("shows the error page when the token is rejected", async () => {
    supabase.auth.verifyOtp.mockResolvedValue({
      error: { code: "otp_expired", message: "Token has expired" },
    });

    await expect(visit("token_hash=abc&type=email")).rejects.toThrow(
      "redirect:/auth/error",
    );
  });

  it.each(["", "type=email", "token_hash=abc", "token_hash=abc&type=magiclink"])(
    "shows the error page without calling Supabase for %j",
    async (query) => {
      await expect(visit(query)).rejects.toThrow("redirect:/auth/error");
      expect(supabase.auth.verifyOtp).not.toHaveBeenCalled();
    },
  );
});
