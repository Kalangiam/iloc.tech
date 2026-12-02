import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Storage abstraction. Only the local-disk driver exists today; an S3-compatible / Vercel Blob driver
 * is added later by implementing this interface and selecting it with STORAGE_DRIVER. No other code changes.
 */
export interface Storage {
  put(buf: Buffer, ext: ImageExt): Promise<string>; // returns the storage key
  get(key: string): Promise<Buffer | null>;
  remove(key: string): Promise<void>;
  publicUrl(key: string): string;
}

export type ImageExt = "png" | "jpg" | "webp";
export const KEY_RE = /^[0-9a-f-]{36}\.(png|jpg|webp)$/;
export const MIME: Record<ImageExt, string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };

const root = path.resolve(/*turbopackIgnore: true*/ process.env.STORAGE_DIR ?? "./uploads");

const local: Storage = {
  async put(buf, ext) {
    const key = `${randomUUID()}.${ext}`;
    await mkdir(root, { recursive: true });
    await writeFile(path.join(/*turbopackIgnore: true*/ root, key), buf, { flag: "wx" });
    return key;
  },
  async get(key) {
    if (!KEY_RE.test(key)) return null; // also blocks path traversal
    try {
      return await readFile(path.join(/*turbopackIgnore: true*/ root, key));
    } catch {
      return null;
    }
  },
  async remove(key) {
    if (KEY_RE.test(key)) await rm(path.join(/*turbopackIgnore: true*/ root, key), { force: true });
  },
  publicUrl: (key) => `/media/${key}`,
};

export function getStorage(): Storage {
  const driver = process.env.STORAGE_DRIVER ?? "local";
  if (driver !== "local") throw new Error(`Storage driver "${driver}" is not implemented yet`);
  return local;
}

/** Content-sniff the file; never trust the client-supplied type or extension. SVG is deliberately unsupported (script risk). */
export function sniffImage(buf: Buffer): ImageExt | null {
  if (buf.length > 12 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.length > 12 && buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return "webp";
  return null;
}
