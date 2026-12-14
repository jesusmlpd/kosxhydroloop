import { NextResponse } from "next/server";
import { cleanContext, recordClick } from "@/lib/web-forms";

export const dynamic = "force-dynamic";

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit/i;

/** Clic a llamada, correo, Mercado Libre o distribuidor. Publico y sin datos personales. */
export async function POST(request: Request) {
  if (BOT.test(request.headers.get("user-agent") ?? "")) return new NextResponse(null, { status: 204 });
  const body = (await request.json().catch(() => null)) as {
    kind?: string;
    label?: string;
    target?: string;
    ref?: string;
    context?: unknown;
  } | null;
  if (!body?.kind) return new NextResponse(null, { status: 400 });
  try {
    await recordClick({
      kind: String(body.kind),
      label: String(body.label ?? ""),
      target: String(body.target ?? ""),
      ref: String(body.ref ?? ""),
      context: cleanContext(body.context),
    });
  } catch (error) {
    console.error("[clic] no se guardo", error);
  }
  return new NextResponse(null, { status: 204 });
}
