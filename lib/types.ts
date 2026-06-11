export type StreamSource = "live-search" | "channel";

export interface LiveStream {
  /** ID do vídeo no YouTube (quando conhecido) */
  videoId: string | null;
  /** Para canais fixos: usamos o embed live_stream?channel=ID */
  channelId: string | null;
  channelName: string;
  channelHandle?: string;
  title: string;
  thumbnail: string | null;
  /** Espectadores simultâneos, quando disponível via API */
  viewers: number | null;
  /** Categoria/esporte usada para filtros */
  category: string;
  /** De onde veio o item */
  source: StreamSource;
  /** true quando confirmado ao vivo pela API */
  isLive: boolean;
  publishedAt?: string | null;
}

export interface LivesResponse {
  updatedAt: string;
  apiKeyConfigured: boolean;
  /** Quando a API atinge a cota ou falha, ainda devolvemos canais fixos */
  warning?: string;
  categories: string[];
  streams: LiveStream[];
}
