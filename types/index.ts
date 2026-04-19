export interface BhapticsGame {
  name: string;
  slug: string;
  url: string;
  supportType: "Native" | "Mod" | string;
  steamAppId?: number; // Steam App ID for exact matching
  devices: string[];
}

export interface SteamGame {
  appid: number;
  name: string;
  playtime_forever: number; // minutes
  img_icon_url?: string;
}

export interface MatchedGame {
  steamGame: SteamGame;
  bhapticsGame: BhapticsGame;
  score: number; // 0-1, 1 = perfect match
}
