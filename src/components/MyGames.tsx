import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/current";
import { getFollowedGames, getFollowedUpdates } from "@/lib/follows";
import { UpdateCard } from "./UpdateCard";

const box = "rounded-2xl border border-[#1f4d31] bg-gradient-to-l from-panel to-[#10291a] p-4";

/** قسم "ألعابي" في الرئيسية: آخر تحديثات الألعاب اللي يتابعها المستخدم */
export async function MyGames() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className={`${box} text-muted`}>
        <Link href="/login" className="font-bold text-accent hover:underline">سجّل دخول</Link> أو{" "}
        <Link href="/signup" className="font-bold text-accent hover:underline">سوّ حساب</Link> وتابع ألعابك المفضلة، وتطلع تحديثاتها هنا أول.
      </div>
    );
  }
  const now = new Date();
  const [games, updates] = await Promise.all([getFollowedGames(user.id), getFollowedUpdates(user.id, 4, now)]);
  if (games.length === 0) {
    return (
      <div className={`${box} text-muted`}>
        للحين ما تتابع أي لعبة. افتح <Link href="/games" className="font-bold text-accent hover:underline">كل الألعاب</Link> واضغط «تابع اللعبة».
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {games.map((g) => (
          <Link key={g.id} href={`/games/${g.slug}`} className="rounded-full border border-line bg-panel2 px-3 py-1 text-sm transition-colors hover:border-accent">
            {g.name}
          </Link>
        ))}
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
        {updates.map((u, i) => (
          <UpdateCard key={u.id} u={u} now={now} index={i} />
        ))}
      </div>
    </div>
  );
}
