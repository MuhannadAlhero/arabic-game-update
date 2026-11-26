import { describe, expect, it } from "vitest";
import { safePath } from "@/lib/safe-path";

describe("safePath", () => {
  it("يقبل المسارات الداخلية ويحافظ على ? و #", () => {
    expect(safePath("/games/rust")).toBe("/games/rust");
    expect(safePath("/updates/abc?x=1#comments")).toBe("/updates/abc?x=1#comments");
  });
  it("يرفض أي رابط يطلع لموقع ثاني", () => {
    for (const bad of ["//evil.com", "/\\evil.com", "/%5Cevil.com", "/\t/evil.com", "/\n/evil.com", "/.//evil.com", "/a/..//evil.com", "/%2e//evil.com", "/%2E%2E//evil.com", "https://evil.com", "javascript:alert(1)", "evil.com", ""]) {
      expect(safePath(bad), bad).toBe("/");
    }
  });
  it("يتعامل مع القيم الغريبة", () => {
    expect(safePath(null)).toBe("/");
    expect(safePath(undefined)).toBe("/");
    expect(safePath(["/a"])).toBe("/");
  });
});
