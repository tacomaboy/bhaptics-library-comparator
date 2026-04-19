"use client";

import type { MatchedGame } from "@/types";

interface Props {
  match: MatchedGame;
}

const BADGE_COLORS: Record<string, string> = {
  Native: "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40",
  Mod: "bg-amber-500/20 text-amber-300 border border-amber-500/40",
};

function formatPlaytime(minutes: number): string {
  if (minutes < 60) return `${minutes}m played`;
  const h = Math.floor(minutes / 60);
  return `${h.toLocaleString()}h played`;
}

export default function GameCard({ match }: Props) {
  const { steamGame, bhapticsGame } = match;
  const badgeClass =
    BADGE_COLORS[bhapticsGame.supportType] ??
    "bg-slate-500/20 text-slate-300 border border-slate-500/40";

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur transition hover:border-white/20 hover:bg-white/10">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-white leading-snug">
          {steamGame.name}
        </h3>
        {bhapticsGame.supportType && (
          <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClass}`}>
            {bhapticsGame.supportType}
          </span>
        )}
      </div>

      {steamGame.playtime_forever > 0 && (
        <p className="text-xs text-slate-400">
          {formatPlaytime(steamGame.playtime_forever)}
        </p>
      )}

      <a
        href={bhapticsGame.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-auto inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-cyan-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
      >
        bHaptics Setup Guide
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M4.25 5.5a.75.75 0 00-.75.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 00.75-.75v-4a.75.75 0 011.5 0v4A2.25 2.25 0 0112.75 17h-8.5A2.25 2.25 0 012 14.75v-8.5A2.25 2.25 0 014.25 4h5a.75.75 0 010 1.5h-5z"
            clipRule="evenodd"
          />
          <path
            fillRule="evenodd"
            d="M6.194 12.753a.75.75 0 001.06.053L16.5 4.44v2.81a.75.75 0 001.5 0v-4.5a.75.75 0 00-.75-.75h-4.5a.75.75 0 000 1.5h2.553l-9.056 8.194a.75.75 0 00-.053 1.06z"
            clipRule="evenodd"
          />
        </svg>
      </a>
    </div>
  );
}
