# ⚽ Futebol ao Vivo

Site agregador de transmissões de **futebol e esporte ao vivo do YouTube**, atualizado em
**tempo real**. Mostra quais lives estão acontecendo agora nos canais de esporte e permite
assistir tudo dentro do próprio site, via player oficial do YouTube.

> **Importante (legalidade):** este projeto **não hospeda nem redistribui sinais de TV**.
> Ele apenas **agrega e exibe transmissões públicas do YouTube** usando o embed oficial.
> Isso é permitido. Re-transmitir sinais pagos/pirateados não é — e não é o que este site faz.

---

## Como funciona

O site combina duas fontes:

1. **Descoberta automática (tempo real)** — com a `YOUTUBE_API_KEY` configurada, o servidor
   consulta a YouTube Data API v3 buscando vídeos que estão **ao vivo agora** (futebol,
   Brasileirão, Champions, esporte) e ordena pelas mais assistidas, com contagem de
   espectadores.
2. **Canais fixos** — uma lista curada de canais de esporte (CazéTV, ESPN, TNT Sports, Goat,
   Desimpedidos, Paulistão, LiveMode, FIFA+). Cada um usa o embed
   `youtube.com/embed/live_stream?channel=ID`, que **sempre puxa a live atual do canal**.
   Funciona **mesmo sem chave da API**.

O navegador faz **auto-refresh** a cada `NEXT_PUBLIC_REFRESH_SECONDS` (padrão 90s) e o
servidor mantém um **cache** de `CACHE_SECONDS` (padrão 180s) para economizar cota da API.

---

## Rodando localmente

```bash
npm install
npm run dev
```

Abra http://localhost:3003

Já funciona sem nenhuma configuração (mostra os canais fixos). Para ligar a descoberta
automática de lives em tempo real, configure a chave da API (abaixo).

---

## Configurando a YouTube Data API (recomendado, grátis)

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/).
2. Crie um projeto → **APIs e Serviços → Biblioteca** → ative **YouTube Data API v3**.
3. **Credenciais → Criar credenciais → Chave de API**.
4. Copie a chave para o arquivo `.env.local`:

```env
YOUTUBE_API_KEY=sua_chave_aqui
NEXT_PUBLIC_REFRESH_SECONDS=90
CACHE_SECONDS=180
```

5. Reinicie o `npm run dev`.

### Sobre a cota da API

A YouTube Data API dá **10.000 unidades/dia** por padrão. Cada busca custa **100 unidades**.
O site faz 4 buscas por atualização (~400 un.) e usa cache para não repetir chamadas. Em uso
pessoal/demo isso é tranquilo. Para produção 24/7 com muitos acessos, peça aumento de cota no
Google Cloud ou aumente o `CACHE_SECONDS`. Quando a cota acaba, o site **degrada graciosamente**:
continua mostrando os canais fixos e exibe um aviso.

---

## Personalizando os canais

Edite [`lib/channels.ts`](lib/channels.ts):

- **`CURATED_CHANNELS`** — adicione/remova canais. Cada canal precisa do `channelId` (`UC...`)
  para o embed funcionar sem API key. Com a key, o `channelId` é resolvido automaticamente a
  partir do `@handle`.
- **`LIVE_SEARCH_QUERIES`** — termos usados na descoberta automática. Menos termos = menos
  gasto de cota.

Para descobrir o `channelId` de um canal: abra a página do canal no YouTube e procure por
`UC...` na URL/código-fonte, ou use qualquer site "YouTube channel ID finder".

---

## Estrutura

```
app/
  api/lives/route.ts   # endpoint que devolve as lives (com cache)
  page.tsx             # página inicial (server) + render do board
  layout.tsx, globals.css
components/
  Header.tsx           # cabeçalho
  LiveBoard.tsx        # estado, auto-refresh, filtros, busca (client)
  LiveCard.tsx         # card de cada transmissão
  Player.tsx           # modal com o player do YouTube
lib/
  youtube.ts           # cliente da YouTube API + cache + fallback
  channels.ts          # canais curados + termos de busca
  types.ts, utils.ts
```

---

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · lucide-react
