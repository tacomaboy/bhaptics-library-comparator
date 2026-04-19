"use client";

import { useState, useCallback } from "react";
import SteamForm from "@/components/SteamForm";
import GameCard from "@/components/GameCard";
import { matchGames } from "@/lib/fuzzyMatch";
import type { BhapticsGame, SteamGame, MatchedGame } from "@/types";

type Status = "idle" | "loading" | "done" | "error";

export default function Home() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [matches, setMatches] = useState<MatchedGame[]>([]);
  const [steamCount, setSteamCount] = useState(0);
  const [bhapticsCount, setBhapticsCount] = useState(0);
  const [filter, setFilter] = useState<"all" | "Native" | "Mod">("all");

  const handleSubmit = useCallback(async (apiKey: string, steamId: string) => {
    setStatus("loading");
    setError(null);
    setMatches([]);

    try {
      const [bhapticsRes, steamRes] = await Promise.all([
        fetch("/api/bhaptics-games"),
        fetch(
          `/api/steam-games?apiKey=${encodeURIComponent(apiKey)}&steamId=${encodeURIComponent(steamId)}`
        ),
      ]);

      const bhapticsData = await bhapticsRes.json();
      const steamData = await steamRes.json();

      if (!bhapticsRes.ok) {
        throw new Error(bhapticsData.error ?? "Failed to load bHaptics game list");
      }
      if (!steamRes.ok) {
        throw new Error(steamData.error ?? "Failed to load Steam library");
      }

      const bhapticsGames: BhapticsGame[] = bhapticsData.games;
      const steamGames: SteamGame[] = steamData.games;

      setBhapticsCount(bhapticsGames.length);
      setSteamCount(steamGames.length);

      const results = matchGames(steamGames, bhapticsGames);
      setMatches(results);
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
      setStatus("error");
    }
  }, []);

  const filtered =
    filter === "all"
      ? matches
      : matches.filter((m) => m.bhapticsGame.supportType === filter);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950 px-4 py-12 text-white">
      <div className="mx-auto max-w-4xl space-y-10">
        <header className="space-y-2 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-300">
            bHaptics × Steam VR
          </div>
          <h1 className="text-4xl font-bold tracking-tight">
            VR Library Haptics Checker
          </h1>
          <p className="text-slate-400 max-w-lg mx-auto">
            Find which games in your Steam library support{" "}
            <a
              href="https://www.bhaptics.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 hover:underline"
            >
              bHaptics
            </a>{" "}
            haptic feedback — and jump straight to the setup guide.
          </p>
        </header>

        {status !== "done" && (
          <SteamForm onSubmit={handleSubmit} loading={status === "loading"} />
        )}

        {status === "loading" && (
          <div className="flex flex-col items-center gap-3 text-slate-400">
            <svg
              className="h-8 w-8 animate-spin text-cyan-400"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8H4z"
              />
            </svg>
            <p>Fetching your library and bHaptics game list…</p>
          </div>
        )}

        {status === "error" && error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            <strong className="font-semibold">Error:</strong> {error}
            <button
              onClick={() => setStatus("idle")}
              className="mt-3 block text-xs text-red-400 hover:underline"
            >
              ← Try again
            </button>
          </div>
        )}

        {status === "done" && (
          <section className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold">
                  {matches.length === 0
                    ? "No matches found"
                    : `${matches.length} compatible game${matches.length !== 1 ? "s" : ""} found`}
                </h2>
                <p className="text-sm text-slate-400">
                  From {steamCount} Steam games · {bhapticsCount} bHaptics titles indexed
                </p>
              </div>
              <div className="flex items-center gap-2">
                {(["all", "Native", "Mod"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      filter === f
                        ? "bg-cyan-600 text-white"
                        : "border border-white/10 bg-white/5 text-slate-400 hover:bg-white/10"
                    }`}
                  >
                    {f === "all" ? "All" : f}
                  </button>
                ))}
                <button
                  onClick={() => { setStatus("idle"); setMatches([]); }}
                  className="ml-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-400 hover:bg-white/10"
                >
                  ← New search
                </button>
              </div>
            </div>

            {filtered.length === 0 ? (
              <p className="text-slate-400 text-sm">
                No {filter} games matched. Try "All" to see everything.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((match) => (
                  <GameCard key={match.bhapticsGame.slug} match={match} />
                ))}
              </div>
            )}
          </section>
        )}

        <footer className="text-center text-xs text-slate-600">
          Your API key is sent only to Steam's official API server and is never stored.
          Game data is fetched live from{" "}
          <a
            href="https://www.bhaptics.com/games/steam-vr/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            bhaptics.com
          </a>
          .
        </footer>
      </div>
    </main>
  );
}
