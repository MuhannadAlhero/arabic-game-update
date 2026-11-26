const BASE = "http://internal.invalid";

/**
 * يرجع مسار داخلي آمن للتحويل بعد الدخول أو المتابعة، وإلا "/".
 * يمنع روابط مثل //evil.com و /\evil.com والرموز الخفية اللي المتصفح يتجاهلها.
 */
export function safePath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/")) return "/";
  if (/[\\\u0000-\u001f\u007f]|%5c|%2f%2f/i.test(value) || value.startsWith("//")) return "/";
  try {
    const url = new URL(value, BASE);
    if (url.origin !== BASE) return "/";
    const out = url.pathname + url.search + url.hash;
    // نفحص الناتج بعد التنظيف كمان: "/.//evil.com" يصير "//evil.com" بعد new URL
    if (out.startsWith("//") || out.includes("\\")) return "/";
    return out;
  } catch {
    return "/";
  }
}
