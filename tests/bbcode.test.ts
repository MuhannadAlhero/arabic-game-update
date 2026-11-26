import { describe, expect, it } from "vitest";
import { firstImage, parseBBCode, toPlainText } from "@/lib/bbcode";

describe("parseBBCode", () => {
  it("يحوّل الفقرات والعناوين والخط العريض", () => {
    const blocks = parseBBCode("[h2]New Map[/h2][p]Welcome back, [b]Cobblestone[/b]![/p]");
    expect(blocks).toEqual([
      { t: "h", level: 2, inline: [{ t: "text", v: "New Map" }] },
      { t: "p", inline: [{ t: "text", v: "Welcome back, " }, { t: "text", v: "Cobblestone", b: true }, { t: "text", v: "!" }] },
    ]);
  });

  it("يحوّل القوائم بشكل CS2، ويفك الأقواس المهرّبة", () => {
    const blocks = parseBBCode("[p]\\[ MAPS ][/p][list][*][p]Fixed a spot[/p][/*][*][p]Fixed gaps[/p][/*][/list]");
    expect(blocks).toEqual([
      { t: "p", inline: [{ t: "text", v: "[ MAPS ]" }] },
      { t: "list", ordered: false, items: [[{ t: "text", v: "Fixed a spot" }], [{ t: "text", v: "Fixed gaps" }]] },
    ]);
  });

  it("يحوّل الصور بالشكلين ويبدّل {STEAM_CLAN_IMAGE}", () => {
    const blocks = parseBBCode('[img src="{STEAM_CLAN_IMAGE}/44156989/abc.jpg"][/img][img]https://x.test/b.png[/img]');
    expect(blocks).toEqual([
      { t: "img", src: "https://clan.akamai.steamstatic.com/images/44156989/abc.jpg" },
      { t: "img", src: "https://x.test/b.png" },
    ]);
  });

  it("يحوّل الفيديو ويوتيوب", () => {
    const blocks = parseBBCode(
      '[video webm="https://c.test/a.webm" mp4="https://c.test/a.mp4" poster="https://c.test/a.png" autoplay="true"][/video][previewyoutube="4AjAyMGQSlw;full"][/previewyoutube]',
    );
    expect(blocks).toEqual([
      { t: "video", mp4: "https://c.test/a.mp4", webm: "https://c.test/a.webm", poster: "https://c.test/a.png" },
      { t: "youtube", id: "4AjAyMGQSlw" },
    ]);
  });

  it("يحوّل الروابط، ويرفض الروابط الخطيرة", () => {
    const blocks = parseBBCode('[p][url="https://store.test/x"]Shop[/url] [url=javascript:alert(1)]bad[/url][/p]');
    expect(blocks).toEqual([
      { t: "p", inline: [{ t: "link", href: "https://store.test/x", v: "Shop" }, { t: "text", v: " bad" }] },
    ]);
  });

  it("يرفض صور بروابط غير http(s)", () => {
    expect(parseBBCode('[img src="javascript:alert(1)"][/img]')).toEqual([]);
  });

  it("النص العادي بأسطر يصير فقرات، والفاضي ينحذف", () => {
    expect(parseBBCode("Line one\n\nLine two\n")).toEqual([
      { t: "p", inline: [{ t: "text", v: "Line one" }] },
      { t: "p", inline: [{ t: "text", v: "Line two" }] },
    ]);
  });

  it("الوسوم غير المعروفة تنشال ويبقى نصها، وما يطيح مع وسوم ناقصة", () => {
    expect(parseBBCode("[spoiler]secret[/spoiler] [b]open")).toEqual([
      { t: "p", inline: [{ t: "text", v: "secret " }, { t: "text", v: "open", b: true }] },
    ]);
  });

  it("وسوم HTML داخل النص تبقى نص عادي (ما تتنفذ)", () => {
    expect(parseBBCode("<script>x</script>")).toEqual([{ t: "p", inline: [{ t: "text", v: "<script>x</script>" }] }]);
  });
});

describe("toPlainText / firstImage", () => {
  const raw = '[video mp4="https://c.test/a.mp4" poster="https://c.test/p.png"][/video][h2]Title[/h2][list][*]One[/*][*]Two[/*][/list][img]https://c.test/i.jpg[/img]';
  it("نص عادي مختصر للمعاينة", () => {
    expect(toPlainText(parseBBCode(raw))).toBe("Title — One — Two");
  });
  it("أول صورة (أو غلاف أول فيديو)", () => {
    expect(firstImage(parseBBCode(raw))).toBe("https://c.test/p.png");
    expect(firstImage(parseBBCode("[p]no images[/p]"))).toBeNull();
  });
});
