import { toggleFollowAction } from "@/app/actions/follows";
import { getCurrentUser } from "@/lib/auth/current";
import { isFollowing } from "@/lib/follows";

/** زر متابعة اللعبة. للزائر غير المسجّل يوديه لصفحة الدخول ويرجعه بعدها */
export async function FollowButton({ gameId, back, wide = false }: { gameId: string; back: string; wide?: boolean }) {
  const user = await getCurrentUser();
  const following = user ? await isFollowing(user.id, gameId) : false;
  return (
    <form action={toggleFollowAction} className={wide ? "w-full" : ""}>
      <input type="hidden" name="gameId" value={gameId} />
      <input type="hidden" name="back" value={back} />
      <button
        type="submit"
        aria-pressed={following}
        className={`rounded-[10px] px-4 py-2 text-sm font-bold transition-all hover:scale-105 ${wide ? "w-full" : ""} ${
          following ? "border border-accent bg-accent/10 text-accent" : "bg-accent text-[#06210f]"
        }`}
      >
        {following ? "✓ تتابعها" : "★ تابع اللعبة"}
      </button>
    </form>
  );
}
