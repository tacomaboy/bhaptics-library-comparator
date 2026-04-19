import { NextResponse } from "next/server";
import type { BhapticsGame } from "@/types";

// bhaptics internal JSON API — returns all Steam VR compatible games
const BHAPTICS_API_URL =
  "https://www.bhaptics.com/api/games/by-filters/?filters=steam&sortBy=name+asc&onlySellable=false";

const CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour

let cache: { data: BhapticsGame[]; fetchedAt: number } | null = null;

interface BhapticsApiGame {
  name: string;
  slug: string;
  steamId?: number | string;
  supportedPlatforms?: Array<{
    platform: string;
    supportType?: string;
    enabled?: boolean;
  }>;
}

async function fetchBhapticsGames(): Promise<BhapticsGame[]> {
  if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.data;
  }

  const res = await fetch(BHAPTICS_API_URL, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`bHaptics API returned ${res.status}`);
  }

  const json = await res.json();
  const raw: BhapticsApiGame[] = json?.data ?? [];

  const games: BhapticsGame[] = raw.map((g) => {
    const steamPlatform = g.supportedPlatforms?.find(
      (p) => p.platform === "steam" && p.enabled !== false
    );
    return {
      name: g.name,
      slug: g.slug,
      url: `https://www.bhaptics.com/games/experiences/${g.slug}/`,
      supportType: steamPlatform?.supportType ?? "",
      steamAppId: g.steamId ? Number(g.steamId) : undefined,
      devices: [],
    };
  });

  cache = { data: games, fetchedAt: Date.now() };
  return games;
}

export async function GET() {
  try {
    const games = await fetchBhapticsGames();
    return NextResponse.json({ games, count: games.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
