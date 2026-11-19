# bhaptics-library-comparator

Find out which games in your Steam library support bHaptics haptic gear.

## How it works

1. You enter a Steam Web API key and your 17-digit SteamID64.
2. `app/api/steam-games/route.ts` calls Steam's `IPlayerService/GetOwnedGames` endpoint to load your library.
3. `app/api/bhaptics-games/route.ts` fetches bHaptics' public list of Steam-compatible games and caches it in memory for an hour.
4. `lib/fuzzyMatch.ts` normalizes titles (lowercase, trademark symbols and punctuation removed) and fuzzy-matches them with Fuse.js. Matches are shown as cards linking to each game's bHaptics page.

## Getting started

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Usage

- Get a Steam Web API key at https://steamcommunity.com/dev/apikey.
- Find your SteamID64 (for example `76561198012345678`) at https://steamid.io.
- Your Steam profile's game details must be set to **Public**.

The API key is sent only to this app's own API route for the Steam request and is not stored.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Fuse.js.

## Project structure

```
app/
  api/bhaptics-games/route.ts   bHaptics game list (cached)
  api/steam-games/route.ts      Steam owned-games lookup
  page.tsx                      UI
components/                     SteamForm, GameCard
lib/fuzzyMatch.ts               title normalization + fuzzy matching
types/                          shared types
```

## Notes

Title matching is fuzzy, so an occasional false match or miss is possible.
