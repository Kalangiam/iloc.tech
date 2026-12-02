import assert from "node:assert/strict";
import { test } from "node:test";
import { parseLessons, parseSessions } from "../src/lib/content-parse";

test("lessons: parses rows and rejects bad lines", () => {
  const r = parseLessons("Intro | Welcome | https://youtu.be/abc | 5\nIntro | Setup\nBad |\nIntro | X | javascript:alert(1)\nIntro | Y | | 0");
  assert.equal(r.rows.length, 2);
  assert.deepEqual(r.rows[0], { module: "Intro", title: "Welcome", videoUrl: "https://youtu.be/abc", minutes: 5 });
  assert.equal(r.errors.length, 3);
});

test("sessions: UTC default, offsets honoured, bad times rejected", () => {
  const r = parseSessions("2026-06-01T18:30 | Live Q&A | https://meet.example.com/x | 60\n2026-06-01T18:30+05:30 | IST class\ntomorrow | nope\n2026-06-01T10:00 | T | ftp://x");
  assert.equal(r.rows[0].startsAt.toISOString(), "2026-06-01T18:30:00.000Z");
  assert.equal(r.rows[1].startsAt.toISOString(), "2026-06-01T13:00:00.000Z");
  assert.equal(r.errors.length, 2);
});
