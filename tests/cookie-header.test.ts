import { describe, expect, it } from "vitest";
import { tokenFromCookieHeader } from "@/lib/auth/current";

describe("tokenFromCookieHeader", () => {
  it("يلقى توكن الجلسة بين الكوكيز الثانية", () => {
    expect(tokenFromCookieHeader("theme=dark; gn_session=abc123; other=1")).toBe("abc123");
    expect(tokenFromCookieHeader("gn_session=xyz")).toBe("xyz");
  });
  it("يرجع null لو ما فيه جلسة أو القيمة فاضية", () => {
    expect(tokenFromCookieHeader(null)).toBeNull();
    expect(tokenFromCookieHeader("")).toBeNull();
    expect(tokenFromCookieHeader("gn_session=")).toBeNull();
    expect(tokenFromCookieHeader("x_gn_session=abc; gn_sessionx=def")).toBeNull();
  });
});
