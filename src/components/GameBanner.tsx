import { coverClass } from "@/lib/covers";
import { gameArt } from "@/lib/images";
import { GameImage, GameLogo } from "./GameImage";

type BannerGame = { name: string; cover: string; steamAppId: number | null; imageUrl: string | null };

/**
 * صورة كبيرة مع شعار اللعبة، أعلى صفحة اللعبة وصفحة التحديث.
 * image: صورة التحديث نفسه (من الإعلان) لو موجودة، وإلا صورة اللعبة.
 */
export function GameBanner({
  game,
  image,
  children,
  tall = true,
}: {
  game: BannerGame;
  image?: string | null;
  children?: React.ReactNode;
  tall?: boolean;
}) {
  const art = gameArt(game);
  const h = tall ? "min-h-64" : "min-h-72";
  return (
    <div className={`relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br ${coverClass(game.cover)} ${h}`}>
      <div className="kenburns absolute inset-0">
        <GameImage src={image ?? art?.hero ?? null} alt="" eager />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-transparent" />
      <div className={`relative flex h-full flex-col justify-end p-6 ${h}`}>
        <GameLogo src={art?.logo ?? null} name={game.name} className="rise mb-3 max-h-20 max-w-64 text-3xl" />
        {children}
      </div>
    </div>
  );
}
