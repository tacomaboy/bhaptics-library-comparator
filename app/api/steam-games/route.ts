import { NextRequest, NextResponse } from "next/server";
import type { SteamGame } from "@/types";

const STEAM_API_BASE = "https://api.steampowered.com";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const apiKey = searchParams.get("apiKey")?.trim();
  const steamId = searchParams.get("steamId")?.trim();

  if (!apiKey || !steamId) {
    return NextResponse.json(
      { error: "Missing apiKey or steamId query parameters" },
      { status: 400 }
    );
  }

  // Basic input validation — Steam IDs are 17-digit numbers
  if (!/^\d{17}$/.test(steamId)) {
    return NextResponse.json(
      {
        error:
          "Invalid Steam ID format. Should be a 17-digit number (e.g. 76561198012345678). Find yours at steamid.io",
      },
      { status: 400 }
    );
  }

  if (!/^[A-Z0-9]{32}$/i.test(apiKey)) {
    return NextResponse.json(
      {
        error:
          "Invalid Steam API key format. Keys are 32-character alphanumeric strings.",
      },
      { status: 400 }
    );
  }

  const url = new URL(`${STEAM_API_BASE}/IPlayerService/GetOwnedGames/v0001/`);
  url.searchParams.set("key", apiKey);
  url.searchParams.set("steamid", steamId);
  url.searchParams.set("include_appinfo", "true");
  url.searchParams.set("include_played_free_games", "true");
  url.searchParams.set("format", "json");

  let steamRes: Response;
  try {
    steamRes = await fetch(url.toString());
  } catch {
    return NextResponse.json(
      { error: "Failed to reach Steam API. Check your network connection." },
      { status: 502 }
    );
  }

  if (!steamRes.ok) {
    if (steamRes.status === 401 || steamRes.status === 403) {
      return NextResponse.json(
        { error: "Steam API key is invalid or expired." },
        { status: 401 }
      );
    }
    return NextResponse.json(
      { error: `Steam API returned status ${steamRes.status}` },
      { status: 502 }
    );
  }

  const data = await steamRes.json();

  // Steam returns {} response.games if profile is private or no games
  const games: SteamGame[] = data?.response?.games ?? [];

  if (games.length === 0 && data?.response && !data.response.games) {
    return NextResponse.json(
      {
        error:
          "No games found. Your Steam profile may be set to private, or this account has no games. " +
          "Set your game details to public at: Steam > Profile > Edit Profile > Privacy Settings.",
      },
      { status: 404 }
    );
  }

  return NextResponse.json({
    games,
    count: games.length,
    steamId,
  });
}
