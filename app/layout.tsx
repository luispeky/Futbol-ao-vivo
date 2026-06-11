import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Futebol ao Vivo — transmissões e lives em tempo real",
  description:
    "Agregador de transmissões de futebol e esporte ao vivo do YouTube, atualizado em tempo real.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
