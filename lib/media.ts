import { createHash } from "node:crypto";
import { kv } from "@/lib/kv";

/**
 * Fotos subidas desde el panel. Viven en el mismo Redis que los ajustes, en
 * base64, para no depender de otro servicio. El panel las reduce antes de
 * subirlas; el tope existe porque Upstash limita cada peticion a 1 MB.
 */
export const MAX_IMAGE_BYTES = 700_000;
const INDEX = "hl:media";
const key = (file: string) => `hl:media:${file}`;

const TYPES = { webp: "image/webp", png: "image/png", jpg: "image/jpeg" } as const;
type Ext = keyof typeof TYPES;

/** El tipo se decide por los primeros bytes, no por lo que diga quien la sube. */
function detect(bytes: Buffer): Ext | null {
  if (bytes.subarray(0, 4).toString("latin1") === "RIFF" && bytes.subarray(8, 12).toString("latin1") === "WEBP") return "webp";
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  return null;
}

export async function saveImage(bytes: Buffer): Promise<string | null> {
  const ext = detect(bytes);
  if (!ext) return null;
  const file = `${createHash("sha256").update(bytes).digest("hex").slice(0, 24)}.${ext}`;
  await kv.set(key(file), bytes.toString("base64"));
  await kv.zadd(INDEX, Date.now(), file);
  return `/api/media/${file}`;
}

export async function readImage(file: string) {
  const match = /^[a-f0-9]{24}\.(webp|png|jpg)$/.exec(file);
  if (!match) return null;
  const value = await kv.get(key(file));
  return value ? { bytes: Buffer.from(value, "base64"), type: TYPES[match[1] as Ext] } : null;
}

export const listImages = async () => (await kv.zrevrange(INDEX, 100)).map((file) => `/api/media/${file}`);
