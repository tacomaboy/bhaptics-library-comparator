"use client";

import { useRef } from "react";

interface Props {
  onSubmit: (apiKey: string, steamId: string) => void;
  loading: boolean;
}

export default function SteamForm({ onSubmit, loading }: Props) {
  const apiKeyRef = useRef<HTMLInputElement>(null);
  const steamIdRef = useRef<HTMLInputElement>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const apiKey = apiKeyRef.current?.value.trim() ?? "";
    const steamId = steamIdRef.current?.value.trim() ?? "";
    if (!apiKey || !steamId) return;
    onSubmit(apiKey, steamId);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-2xl border border-slate-700 bg-slate-900 p-6"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="apiKey" className="text-sm font-medium text-slate-300">
          Steam Web API Key
        </label>
        <input
          ref={apiKeyRef}
          id="apiKey"
          type="password"
          autoComplete="off"
          placeholder="32-character key from steamcommunity.com/dev/apikey"
          required
          className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 [color-scheme:dark]"
        />
        <p className="text-xs text-slate-500">
          Get a free key at{" "}
          <a
            href="https://steamcommunity.com/dev/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 hover:underline"
          >
            steamcommunity.com/dev/apikey
          </a>
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="steamId" className="text-sm font-medium text-slate-300">
          Steam ID (64-bit)
        </label>
        <input
          ref={steamIdRef}
          id="steamId"
          type="text"
          inputMode="numeric"
          placeholder="e.g. 76561198012345678"
          required
          className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 [color-scheme:dark]"
        />
        <p className="text-xs text-slate-500">
          Find yours at{" "}
          <a
            href="https://steamid.io"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 hover:underline"
          >
            steamid.io
          </a>
          {" "}— your profile must be set to{" "}
          <strong className="text-slate-400">Public</strong>
        </p>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-1 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
      >
        {loading ? "Checking library…" : "Check My Library"}
      </button>
    </form>
  );
}
