import Fuse from "fuse.js";
import type { BhapticsGame, SteamGame, MatchedGame } from "@/types";

/**
 * Normalize a game title for comparison:
 * - lowercase
 * - remove special characters, trademarks, punctuation
 * - collapse whitespace
 */
function normalize(title: string): string {
  return title
    .toLowerCase()
    .replace(/[®™©]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function matchGames(
  steamGames: SteamGame[],
  bhapticsGames: BhapticsGame[]
): MatchedGame[] {
  // Build App ID lookup for exact matches (most reliable)
  const byAppId = new Map<number, BhapticsGame>();
  for (const g of bhapticsGames) {
    if (g.steamAppId) byAppId.set(g.steamAppId, g);
  }

  // Build fuse index on normalized bhaptics names for title fallback
  const normalized = bhapticsGames.map((g) => ({
    ...g,
    _normalized: normalize(g.name),
  }));
  const fuse = new Fuse(normalized, {
    keys: ["_normalized"],
    threshold: 0.35,
    includeScore: true,
  });

  const matches: MatchedGame[] = [];
  const usedSlugs = new Set<string>();

  for (const steamGame of steamGames) {
    let bhapticsGame: BhapticsGame | undefined;
    let score = 0;

    // 1. Exact App ID match (score = 1.0)
    const exactMatch = byAppId.get(steamGame.appid);
    if (exactMatch && !usedSlugs.has(exactMatch.slug)) {
      bhapticsGame = exactMatch;
      score = 1.0;
    }

    // 2. Fuzzy title fallback
    if (!bhapticsGame) {
      const results = fuse.search(normalize(steamGame.name));
      if (results.length > 0 && results[0].score !== undefined) {
        const best = results[0];
        const s = 1 - best.score;
        if (s >= 0.65 && !usedSlugs.has(best.item.slug)) {
          bhapticsGame = best.item;
          score = s;
        }
      }
    }

    if (bhapticsGame) {
      usedSlugs.add(bhapticsGame.slug);
      matches.push({ steamGame, bhapticsGame, score });
    }
  }

  // Sort: exact matches first, then by title
  return matches.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.steamGame.name.localeCompare(b.steamGame.name);
  });
}
