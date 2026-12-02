import { KEY_RE, MIME, getStorage, type ImageExt } from "@/server/storage";

/** Serves uploaded catalogue images. Keys are random UUIDs (immutable), validated against a strict pattern. */
export async function GET(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!KEY_RE.test(key)) return new Response("Not found", { status: 404 });
  const buf = await getStorage().get(key);
  if (!buf) return new Response("Not found", { status: 404 });
  const ext = key.split(".")[1] as ImageExt;
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": MIME[ext],
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
