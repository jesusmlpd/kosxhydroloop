import { NextResponse } from "next/server";
import { apiAccess } from "@/lib/admin-access";
import { kvAvailable } from "@/lib/kv";
import { MAX_IMAGE_BYTES, saveImage } from "@/lib/media";

/** Sube una foto de producto. El cuerpo es la imagen tal cual, ya reducida por el panel. */
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const access = await apiAccess("tienda");
  if (!("session" in access)) return NextResponse.json({ ok: false }, { status: access.status });
  if (!kvAvailable()) return NextResponse.json({ ok: false, error: "no_database" }, { status: 503 });
  if (Number(request.headers.get("content-length") ?? 0) > MAX_IMAGE_BYTES) {
    return NextResponse.json({ ok: false, error: "too_big" }, { status: 413 });
  }
  const bytes = Buffer.from(await request.arrayBuffer());
  if (bytes.length > MAX_IMAGE_BYTES) return NextResponse.json({ ok: false, error: "too_big" }, { status: 413 });
  try {
    const src = await saveImage(bytes);
    return src ? NextResponse.json({ ok: true, src }) : NextResponse.json({ ok: false, error: "bad_image" }, { status: 415 });
  } catch (error) {
    console.error("[media] no se pudo guardar", error);
    return NextResponse.json({ ok: false, error: "save_failed" }, { status: 502 });
  }
}
