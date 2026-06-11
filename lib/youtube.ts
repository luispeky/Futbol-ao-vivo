import { CURATED_CHANNELS, LIVE_SEARCH_QUERIES } from "./channels";
import type { LiveStream, LivesResponse } from "./types";

const API = "https://www.googleapis.com/youtube/v3";
const CACHE_SECONDS = Number(process.env.CACHE_SECONDS ?? 180);

// Cache em memória (vive enquanto o processo do servidor estiver de pé).
let cache: { at: number; data: LivesResponse } | null = null;
// Resolução de handle -> channelId (raramente muda; cache "para sempre" no processo).
const handleIdCache = new Map<string, string>();

function key(): string | undefined {
  const k = process.env.YOUTUBE_API_KEY?.trim();
  return k ? k : undefined;
}

async function ytFetch(path: string, params: Record<string, string>) {
  const apiKey = key();
  if (!apiKey) throw new Error("NO_API_KEY");
  const qs = new URLSearchParams({ ...params, key: apiKey }).toString();
  const res = await fetch(`${API}/${path}?${qs}`, { cache: "no-store" });
  const json = await res.json();
  if (!res.ok) {
    const reason = json?.error?.errors?.[0]?.reason ?? json?.error?.message ?? res.statusText;
    const err = new Error(reason);
    (err as any).reason = reason;
    throw err;
  }
  return json;
}

/** Resolve um @handle para o channelId UC..., com cache. */
async function resolveChannelId(handle: string): Promise<string | null> {
  const cached = handleIdCache.get(handle);
  if (cached) return cached;
  try {
    const json = await ytFetch("channels", {
      part: "id",
      forHandle: handle.replace(/^@/, ""),
    });
    const id: string | undefined = json?.items?.[0]?.id;
    if (id) handleIdCache.set(handle, id);
    return id ?? null;
  } catch {
    return null;
  }
}

/** Busca vídeos que estão AO VIVO agora para um termo. */
async function searchLive(q: string, category: string): Promise<LiveStream[]> {
  const json = await ytFetch("search", {
    part: "snippet",
    eventType: "live",
    type: "video",
    q,
    regionCode: "BR",
    relevanceLanguage: "pt",
    order: "viewCount",
    maxResults: "12",
  });
  const items: any[] = json?.items ?? [];
  return items
    .filter((it) => it?.id?.videoId)
    .map((it) => ({
      videoId: it.id.videoId,
      channelId: it.snippet?.channelId ?? null,
      channelName: it.snippet?.channelTitle ?? "Canal",
      title: it.snippet?.title ?? "Transmissão ao vivo",
      thumbnail:
        it.snippet?.thumbnails?.high?.url ??
        it.snippet?.thumbnails?.medium?.url ??
        null,
      viewers: null,
      category,
      source: "live-search" as const,
      isLive: true,
      publishedAt: it.snippet?.publishedAt ?? null,
    }));
}

/** Enriquece com contagem de espectadores simultâneos. */
async function enrichViewers(streams: LiveStream[]): Promise<void> {
  const ids = streams.map((s) => s.videoId).filter(Boolean) as string[];
  if (ids.length === 0) return;
  try {
    const json = await ytFetch("videos", {
      part: "liveStreamingDetails",
      id: ids.slice(0, 50).join(","),
    });
    const map = new Map<string, number>();
    for (const it of json?.items ?? []) {
      const v = it?.liveStreamingDetails?.concurrentViewers;
      if (v) map.set(it.id, Number(v));
    }
    for (const s of streams) {
      if (s.videoId && map.has(s.videoId)) s.viewers = map.get(s.videoId)!;
    }
  } catch {
    // viewers é opcional; ignora falha
  }
}

/** Monta os canais fixos (funciona mesmo sem API, via embed live_stream). */
async function buildCuratedChannels(hasKey: boolean): Promise<LiveStream[]> {
  const out: LiveStream[] = [];
  for (const ch of CURATED_CHANNELS) {
    let id = ch.channelId ?? null;
    if (!id && hasKey) id = await resolveChannelId(ch.handle);
    if (!id) continue; // sem id não dá pra montar o embed
    out.push({
      videoId: null,
      channelId: id,
      channelName: ch.name,
      channelHandle: ch.handle,
      title: `${ch.name} — ao vivo (quando estiver transmitindo)`,
      thumbnail: null,
      viewers: null,
      category: ch.category,
      source: "channel",
      isLive: false,
      publishedAt: null,
    });
  }
  return out;
}

function dedupe(streams: LiveStream[]): LiveStream[] {
  const seen = new Set<string>();
  const out: LiveStream[] = [];
  for (const s of streams) {
    const k = s.videoId ?? `ch:${s.channelId}`;
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(s);
  }
  return out;
}

export async function getLives(force = false): Promise<LivesResponse> {
  const now = Date.now();
  if (!force && cache && now - cache.at < CACHE_SECONDS * 1000) {
    return cache.data;
  }

  const hasKey = Boolean(key());
  let warning: string | undefined;
  let liveStreams: LiveStream[] = [];

  if (hasKey) {
    try {
      const batches = await Promise.all(
        LIVE_SEARCH_QUERIES.map((q) =>
          searchLive(q.q, q.category).catch((e) => {
            if ((e as any).reason === "quotaExceeded") throw e;
            return [] as LiveStream[];
          })
        )
      );
      liveStreams = dedupe(batches.flat());
      await enrichViewers(liveStreams);
      // Ordena por espectadores (lives mais assistidas primeiro)
      liveStreams.sort((a, b) => (b.viewers ?? 0) - (a.viewers ?? 0));
    } catch (e) {
      const reason = (e as any).reason;
      warning =
        reason === "quotaExceeded"
          ? "Cota diária da YouTube API atingida. Mostrando apenas os canais fixos por enquanto."
          : `Não foi possível buscar lives na API (${reason ?? "erro"}). Mostrando canais fixos.`;
    }
  } else {
    warning =
      "Sem YOUTUBE_API_KEY configurada: a descoberta automática de lives está desligada. " +
      "Mostrando os canais fixos que tiverem channelId preenchido.";
  }

  const channels = await buildCuratedChannels(hasKey);
  const streams = dedupe([...liveStreams, ...channels]);
  const categories = Array.from(new Set(streams.map((s) => s.category))).sort();

  const data: LivesResponse = {
    updatedAt: new Date(now).toISOString(),
    apiKeyConfigured: hasKey,
    warning,
    categories,
    streams,
  };

  cache = { at: now, data };
  return data;
}
