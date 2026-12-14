import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { parseRow, saveSyncPart } from "@/lib/calculator";
import { kvAvailable } from "@/lib/kv";

export const dynamic = "force-dynamic";

/**
 * Recibe los renglones de la hoja "Calculos" desde el Apps Script de Gmail.
 * Protegido con CALCULADORA_SYNC_SECRET (el mismo valor va en las propiedades
 * del script). Llega en partes de hasta 500 renglones.
 */
function authorized(request: Request) {
  // trim: al crear la variable desde la terminal se cuela el salto de linea final.
  const secret = (process.env.CALCULADORA_SYNC_SECRET ?? "").trim();
  const given = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (secret.length < 16 || given.length !== secret.length) return false;
  return timingSafeEqual(Buffer.from(given), Buffer.from(secret));
}

export async function POST(request: Request) {
  if (!authorized(request)) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  if (!kvAvailable()) return NextResponse.json({ ok: false, error: "no_db" }, { status: 503 });

  const body = (await request.json().catch(() => null)) as {
    sync?: string;
    part?: number;
    parts?: number;
    rows?: unknown[];
    sheetUrl?: string;
  } | null;
  const sync = String(body?.sync ?? "");
  const part = Number(body?.part);
  const parts = Number(body?.parts);
  if (!/^[a-z0-9-]{6,40}$/i.test(sync) || !Number.isInteger(part) || !Number.isInteger(parts) || parts < 1 || parts > 200 || part < 0 || part >= parts) {
    return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });
  }
  const rows = (Array.isArray(body?.rows) ? body.rows : []).slice(0, 500).flatMap((raw) => parseRow(raw) ?? []);
  const sheetUrl = /^https:\/\/docs\.google\.com\/spreadsheets\//.test(body?.sheetUrl ?? "") ? String(body?.sheetUrl).slice(0, 200) : "";

  const result = await saveSyncPart({ sync, part, parts, rows, sheetUrl });
  return NextResponse.json({ ok: true, received: rows.length, ...result });
}
