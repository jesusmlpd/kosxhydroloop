import { readImage } from "@/lib/media";

/** Sirve las fotos subidas desde el panel. El nombre sale del contenido, asi que nunca cambian. */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const image = await readImage((await params).file).catch(() => null);
  if (!image) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(image.bytes), {
    headers: {
      "Content-Type": image.type,
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
