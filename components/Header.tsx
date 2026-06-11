import { Goal } from "lucide-react";

export default function Header() {
  return (
    <header className="mx-auto w-full max-w-7xl px-4 pb-6 pt-8">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand text-pitch-950 shadow-lg shadow-brand/30">
          <Goal size={24} />
        </span>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            Futebol <span className="text-brand-glow">ao Vivo</span>
          </h1>
          <p className="text-xs text-white/50 sm:text-sm">
            Transmissões e lives de futebol e esporte — atualizadas em tempo real
          </p>
        </div>
      </div>
    </header>
  );
}
