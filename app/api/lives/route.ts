import { NextResponse } from "next/server";
import { getLives } from "@/lib/youtube";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  const force = new URL(request.url).searchParams.get("force") === "1";
  try {
    const data = await getLives(force);
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message ?? "Erro ao buscar lives" },
      { status: 500 }
    );
  }
}
