import { connection } from "next/server";
import { syncAllSteamGames } from "@/lib/steam";

// يشغّله Vercel تلقائياً حسب الجدول في vercel.json، ومحمي بـ CRON_SECRET
export const maxDuration = 60;

export async function GET(request: Request) {
  await connection();
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const totals = await syncAllSteamGames();
  return Response.json(totals);
}
