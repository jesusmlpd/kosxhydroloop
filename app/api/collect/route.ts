import { NextResponse } from "next/server";
import { recordBehavior, recordEvent } from "@/lib/stats";

export const dynamic = "force-dynamic";

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit/i;

/** Recibe los eventos del embudo desde el navegador. Nunca falla de cara al cliente. */
export async function POST(request: Request) {
  if (BOT.test(request.headers.get("user-agent") ?? "")) return NextResponse.json({ ok: true });
  const body = (await request.json().catch(() => null)) as { e?: string; p?: string; s?: string; b?: string; v?: string } | null;
  try {
    if (body?.e === "beh") await recordBehavior({ event: body.b, device: body.v, source: body.s });
    else if (body) await recordEvent({ event: String(body.e), product: body.p, source: body.s });
  } catch (error) {
    console.error("[collect]", error);
  }
  return NextResponse.json({ ok: true });
}
