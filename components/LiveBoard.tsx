"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, RefreshCw, Search, Radio } from "lucide-react";
import type { LiveStream, LivesResponse } from "@/lib/types";
import { cn, timeAgo } from "@/lib/utils";
import LiveCard from "./LiveCard";
import Player from "./Player";

const REFRESH_SECONDS = Number(
  process.env.NEXT_PUBLIC_REFRESH_SECONDS ?? 90
);

export default function LiveBoard({ initial }: { initial: LivesResponse }) {
  const [data, setData] = useState<LivesResponse>(initial);
  const [active, setActive] = useState<LiveStream | null>(null);
  const [category, setCategory] = useState<string>("Todos");
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(REFRESH_SECONDS);
  const mounted = useRef(true);

  const load = useCallback(async (force = false) => {
    setRefreshing(true);
    try {
      const res = await fetch(`/api/lives${force ? "?force=1" : ""}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const json = (await res.json()) as LivesResponse;
        if (mounted.current) setData(json);
      }
    } catch {
      // mantém os dados anteriores em caso de falha de rede
    } finally {
      if (mounted.current) {
        setRefreshing(false);
        setSecondsLeft(REFRESH_SECONDS);
      }
    }
  }, []);

  // Ticker de auto-refresh
  useEffect(() => {
    mounted.current = true;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          load(false);
          return REFRESH_SECONDS;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      mounted.current = false;
      clearInterval(id);
    };
  }, [load]);

  const categories = useMemo(
    () => ["Todos", ...data.categories],
    [data.categories]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.streams.filter((s) => {
      const okCat = category === "Todos" || s.category === category;
      const okQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.channelName.toLowerCase().includes(q);
      return okCat && okQuery;
    });
  }, [data.streams, category, query]);

  const liveCount = data.streams.filter((s) => s.isLive).length;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-20">
      {/* Barra de status */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-white/70">
          <span className="flex items-center gap-1.5 rounded-full bg-red-600/90 px-3 py-1 font-semibold text-white">
            <span className="h-2 w-2 animate-pulse-live rounded-full bg-white" />
            {liveCount} ao vivo agora
          </span>
          <span className="hidden sm:inline">
            Atualizado {timeAgo(data.updatedAt)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-white/50">
            próx. atualização em {secondsLeft}s
          </span>
          <button
            onClick={() => load(true)}
            disabled={refreshing}
            className="flex items-center gap-1.5 rounded-lg border border-brand/30 bg-brand/10 px-3 py-1.5 text-sm font-medium text-brand-glow transition hover:bg-brand/20 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={cn(refreshing && "animate-spin")}
            />
            Atualizar
          </button>
        </div>
      </div>

      {/* Busca */}
      <div className="relative mb-4">
        <Search
          size={18}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por time, campeonato ou canal..."
          className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-white/40 focus:border-brand/50 focus:ring-2 focus:ring-brand/30"
        />
      </div>

      {/* Filtros de categoria */}
      <div className="mb-6 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-sm font-medium transition",
              category === c
                ? "bg-brand text-pitch-950"
                : "bg-white/[0.05] text-white/70 hover:bg-white/10"
            )}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Aviso (sem API key / cota etc.) */}
      {data.warning && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <div>
            <p>{data.warning}</p>
            {!data.apiKeyConfigured && (
              <p className="mt-1 text-amber-200/70">
                Veja o <code className="rounded bg-black/30 px-1">README.md</code>{" "}
                para configurar a <code className="rounded bg-black/30 px-1">YOUTUBE_API_KEY</code>{" "}
                e ligar a descoberta automática em tempo real.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((s) => (
            <LiveCard
              key={s.videoId ?? `ch:${s.channelId}`}
              stream={s}
              onPlay={setActive}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/5 bg-white/[0.02] py-20 text-center">
          <Radio className="text-brand/40" size={40} />
          <p className="text-white/70">
            Nenhuma transmissão encontrada para esse filtro agora.
          </p>
          <p className="text-sm text-white/40">
            Tente outra categoria ou aguarde a próxima atualização.
          </p>
        </div>
      )}

      {active && <Player stream={active} onClose={() => setActive(null)} />}
    </div>
  );
}
