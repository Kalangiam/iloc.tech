/** Pure parsers for the admin's line-based content editor. Each returns clean rows plus per-line errors. */
export type LessonRow = { module: string; title: string; videoUrl?: string; minutes?: number };
export type SessionRow = { startsAt: Date; title: string; joinUrl?: string; minutes?: number };
export type Parsed<T> = { rows: T[]; errors: string[] };

const httpUrl = (v: string): string | null => {
  try { const u = new URL(v); return ["http:", "https:"].includes(u.protocol) ? u.toString() : null; } catch { return null; }
};
const nonEmpty = (text: string) => text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

/** Line format: `Module | Lesson title | video URL (optional) | minutes (optional)` */
export function parseLessons(text: string): Parsed<LessonRow> {
  const rows: LessonRow[] = [], errors: string[] = [];
  nonEmpty(text).forEach((line, i) => {
    const [module, title, url = "", min = ""] = line.split("|").map((x) => x.trim());
    if (!module || !title) return void errors.push(`Line ${i + 1}: needs "Module | Title"`);
    if (module.length > 120 || title.length > 160) return void errors.push(`Line ${i + 1}: too long`);
    let videoUrl: string | undefined;
    if (url) { videoUrl = httpUrl(url) ?? undefined; if (!videoUrl) return void errors.push(`Line ${i + 1}: video must be an http(s) URL`); }
    const minutes = min ? Number(min) : undefined;
    if (minutes !== undefined && (!Number.isInteger(minutes) || minutes < 1 || minutes > 1000)) return void errors.push(`Line ${i + 1}: minutes must be a whole number`);
    rows.push({ module, title, videoUrl, minutes });
  });
  return { rows, errors };
}

/** Line format: `2026-06-01T18:30 | Title | join URL (optional) | minutes (optional)`; time is interpreted as UTC unless it has an offset. */
export function parseSessions(text: string): Parsed<SessionRow> {
  const rows: SessionRow[] = [], errors: string[] = [];
  nonEmpty(text).forEach((line, i) => {
    const [when, title, url = "", min = ""] = line.split("|").map((x) => x.trim());
    const iso = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})?$/.test(when) ? (/(Z|[+-]\d{2}:\d{2})$/.test(when) ? when : `${when}Z`) : "";
    const startsAt = iso ? new Date(iso) : null;
    if (!startsAt || isNaN(+startsAt)) return void errors.push(`Line ${i + 1}: start must look like 2026-06-01T18:30 or 2026-06-01T18:30+05:30`);
    if (!title || title.length > 160) return void errors.push(`Line ${i + 1}: needs a title`);
    let joinUrl: string | undefined;
    if (url) { joinUrl = httpUrl(url) ?? undefined; if (!joinUrl) return void errors.push(`Line ${i + 1}: join link must be an http(s) URL`); }
    const minutes = min ? Number(min) : undefined;
    if (minutes !== undefined && (!Number.isInteger(minutes) || minutes < 1 || minutes > 1000)) return void errors.push(`Line ${i + 1}: minutes must be a whole number`);
    rows.push({ startsAt, title, joinUrl, minutes });
  });
  return { rows, errors };
}

export { httpUrl };
