import Header from "@/components/Header";
import LiveBoard from "@/components/LiveBoard";
import { getLives } from "@/lib/youtube";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initial = await getLives();
  return (
    <main className="min-h-screen">
      <Header />
      <LiveBoard initial={initial} />
      <footer className="mx-auto w-full max-w-7xl px-4 py-8 text-center text-xs text-white/30">
        Conteúdo exibido via embeds oficiais do YouTube. Este site apenas agrega
        transmissões públicas — não hospeda nem redistribui sinais.
      </footer>
    </main>
  );
}
