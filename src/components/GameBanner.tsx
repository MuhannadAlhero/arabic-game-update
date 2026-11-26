import { coverClass } from "@/lib/covers";
import { gameArt } from "@/lib/images";
import { GameImage, GameLogo } from "./GameImage";

type BannerGame = { name: string; cover: string; steamAppId: number | null; imageUrl: string | null };

/** صورة كبيرة للعبة مع شعارها، تُستخدم أعلى صفحة اللعبة وصفحة التحديث */
export function GameBanner({ game, children, tall = true }: { game: BannerGame; children?: React.ReactNode; tall?: boolean }) {
  const art = gameArt(game);
  return (
    <div className={`relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br ${coverClass(game.cover)} ${tall ? "min-h-64" : "min-h-44"}`}>
      <div className="kenburns absolute inset-0">
        <GameImage src={art?.hero ?? null} alt="" eager />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/60 to-transparent" />
      <div className={`relative flex h-full flex-col justify-end p-6 ${tall ? "min-h-64" : "min-h-44"}`}>
        <GameLogo src={art?.logo ?? null} name={game.name} className="rise mb-3 max-h-20 max-w-64 text-3xl" />
        {children}
      </div>
    </div>
  );
}
