import { NextResponse } from "next/server";
import { saveClarityDay } from "@/lib/clarity-live";
import { addDay, todayInPanel } from "@/lib/date-range";

/**
 * Cron diario de Vercel (vercel.json) a las 00:10 de México: guarda las
 * últimas 24 h de Clarity como el día que acaba de terminar. Es 1 de las 10
 * consultas diarias que permite Clarity. Mismo candado que el cron de
 * recuperación: "Authorization: Bearer $CRON_SECRET".
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const day = addDay(todayInPanel(), -1);
  try {
    const result = await saveClarityDay(day);
    console.log("[clarity] cron", JSON.stringify(result));
    return NextResponse.json(result, { status: result.ok ? 200 : 502 });
  } catch (error) {
    console.error("[clarity] cron fallo", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
