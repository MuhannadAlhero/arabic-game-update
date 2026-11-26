const STEAM_CDN = "https://cdn.akamai.steamstatic.com/steam/apps";

export type GameArt = { card: string; hero: string; logo: string | null };

function safeUrl(url: string | null | undefined): string | null {
  const u = url?.trim();
  return u && /^https?:\/\//i.test(u) ? u : null;
}

/**
 * صور اللعبة: الصورة اليدوية أولاً (للألعاب اللي مو على Steam أو لتغيير صورة Steam)،
 * وإلا صور Steam الرسمية. null = ما فيه صورة، ويبقى التدرّج اللوني.
 */
export function gameArt(game: { steamAppId: number | null; imageUrl: string | null }): GameArt | null {
  const manual = safeUrl(game.imageUrl);
  if (manual) return { card: manual, hero: manual, logo: null };
  if (game.steamAppId) {
    const base = `${STEAM_CDN}/${game.steamAppId}`;
    return { card: `${base}/header.jpg`, hero: `${base}/library_hero.jpg`, logo: `${base}/logo.png` };
  }
  return null;
}
