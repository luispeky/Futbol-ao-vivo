/**
 * Canais curados de futebol/esporte que costumam transmitir lives no YouTube.
 *
 * - `handle`  : o @ do canal no YouTube (ex.: "@CazeTV"). É o que usamos para
 *               resolver o ID automaticamente quando há YOUTUBE_API_KEY.
 * - `channelId`: o ID "UC..." do canal. Necessário para o embed funcionar SEM
 *               chave da API. Se você não tiver a chave, preencha este campo
 *               (pegue em qualquer vídeo do canal → "compartilhar" ou na URL
 *               youtube.com/channel/UC...). Com a chave, deixamos em branco que
 *               o servidor resolve sozinho a partir do handle.
 *
 * Sinta-se livre para adicionar/remover canais. É só uma lista.
 */
export interface CuratedChannel {
  name: string;
  handle: string;
  channelId?: string;
  category: string;
}

export const CURATED_CHANNELS: CuratedChannel[] = [
  { name: "CazéTV", handle: "@CazeTV", channelId: "UCZiYbVptd3PVPf4f6eR6UaQ", category: "Futebol" },
  { name: "ESPN Brasil", handle: "@ESPNBrasil", channelId: "UCw5-xj3AKqEizC7MvHaIPqA", category: "Esporte" },
  { name: "TNT Sports Brasil", handle: "@TNTSportsBR", channelId: "UCs-6sCz2LJm1PrWQN4ErsPw", category: "Futebol" },
  { name: "Goat", handle: "@goat", channelId: "UCnnnK1gB7B_AKAiiMmo_Jxg", category: "Futebol" },
  { name: "Desimpedidos", handle: "@Desimpedidos", channelId: "UCFjrDmEnxrG5TRGVO0TPHLA", category: "Futebol" },
  { name: "Paulistão", handle: "@Paulistao", channelId: "UCaf4uhI8ItLyM_6kZ5I5Zdw", category: "Futebol" },
  { name: "LiveMode", handle: "@LiveMode", channelId: "UCKVkWWWhl7iHS5HSVScbZmw", category: "Futebol" },
  { name: "FIFA+", handle: "@fifaplus", channelId: "UCc-wT5WN6__3k8It-_HM_lA", category: "Futebol" },
];

/**
 * Termos de busca usados para descobrir lives acontecendo AGORA (precisa da API).
 * Cada termo é uma chamada de busca — mantenha enxuto para economizar cota.
 */
export const LIVE_SEARCH_QUERIES: { q: string; category: string }[] = [
  { q: "futebol ao vivo", category: "Futebol" },
  { q: "jogo ao vivo brasileirão", category: "Brasileirão" },
  { q: "champions league ao vivo", category: "Champions" },
  { q: "esporte ao vivo", category: "Esporte" },
];
