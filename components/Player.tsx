"use client";

import { X } from "lucide-react";
import type { LiveStream } from "@/lib/types";

function embedUrl(stream: LiveStream): string {
  const base = "https://www.youtube.com/embed";
  const common = "autoplay=1&rel=0";
  if (stream.videoId) {
    return `${base}/${stream.videoId}?${common}`;
  }
  // Canal fixo: puxa a transmissão atual do canal (ou mostra "offline")
  return `${base}/live_stream?channel=${stream.channelId}&${common}`;
}

export default function Player({
  stream,
  onClose,
}: {
  stream: LiveStream;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-brand/30 bg-pitch-950 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {stream.title}
            </p>
            <p className="truncate text-xs text-brand-glow">
              {stream.channelName}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar player"
            className="rounded-full p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>
        <div className="aspect-video w-full bg-black">
          <iframe
            key={stream.videoId ?? stream.channelId ?? ""}
            src={embedUrl(stream)}
            title={stream.title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}
