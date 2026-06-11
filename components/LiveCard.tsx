"use client";

import { Play, Radio, Users, Tv } from "lucide-react";
import type { LiveStream } from "@/lib/types";
import { cn, formatViewers } from "@/lib/utils";

export default function LiveCard({
  stream,
  onPlay,
}: {
  stream: LiveStream;
  onPlay: (s: LiveStream) => void;
}) {
  const viewers = formatViewers(stream.viewers);
  const thumb =
    stream.thumbnail ??
    (stream.channelId
      ? `https://i.ytimg.com/vi/live_stream/hqdefault.jpg`
      : null);

  return (
    <button
      onClick={() => onPlay(stream)}
      className="group flex flex-col overflow-hidden rounded-xl border border-white/5 bg-white/[0.03] text-left transition hover:border-brand/40 hover:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-brand/60"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-pitch-900">
        {thumb ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumb}
            alt={stream.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-pitch-800 to-pitch-950">
            <Tv className="text-brand/50" size={42} />
          </div>
        )}

        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/30">
          <span className="flex h-12 w-12 scale-90 items-center justify-center rounded-full bg-brand text-pitch-950 opacity-0 shadow-lg transition group-hover:scale-100 group-hover:opacity-100">
            <Play fill="currentColor" size={22} />
          </span>
        </div>

        {stream.isLive ? (
          <span className="absolute left-2 top-2 flex items-center gap-1 rounded-md bg-red-600 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
            <span className="h-1.5 w-1.5 animate-pulse-live rounded-full bg-white" />
            Ao vivo
          </span>
        ) : (
          <span className="absolute left-2 top-2 flex items-center gap-1 rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white/90 backdrop-blur">
            <Radio size={11} /> Canal
          </span>
        )}

        {viewers && (
          <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] font-medium text-white">
            <Users size={11} /> {viewers}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-white">
          {stream.title}
        </h3>
        <div className="mt-auto flex items-center justify-between pt-1">
          <span className="truncate text-xs text-white/60">
            {stream.channelName}
          </span>
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
              "bg-brand/15 text-brand-glow"
            )}
          >
            {stream.category}
          </span>
        </div>
      </div>
    </button>
  );
}
