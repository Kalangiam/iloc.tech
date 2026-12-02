import assert from "node:assert/strict";
import { test } from "node:test";
import { can, permissions } from "../src/lib/permissions";
import { roles } from "../src/lib/roles";
import { safeNext } from "../src/lib/safe-next";
import { hashPassword, verifyPassword } from "../src/server/auth/password";
import { sniffImage } from "../src/server/storage";

test("safeNext only allows same-site relative paths", () => {
  assert.equal(safeNext("/admin/orders"), "/admin/orders");
  assert.equal(safeNext("/cart?x=1"), "/cart?x=1");
  for (const bad of ["//evil.com", "https://evil.com", "javascript:alert(1)", "/\\evil.com", "evil.com", "", null, undefined])
    assert.equal(safeNext(bad as string | null | undefined), "/account", String(bad));
  assert.equal(safeNext("//x", "/home"), "/home");
});

test("permissions: customers and students hold no staff permission; money/user controls are restricted", () => {
  for (const r of ["customer", "student"] as const)
    for (const p of Object.keys(permissions) as (keyof typeof permissions)[]) assert.equal(can(r, p), false, `${r} must not have ${p}`);
  assert.equal(can("support", "catalog:write"), false);
  assert.equal(can("support", "coupons:manage"), false);
  assert.equal(can("support", "orders:read"), true);
  assert.equal(can("admin", "users:manage"), false);
  assert.equal(can("owner", "users:manage"), true);
  for (const p of Object.values(permissions)) for (const r of p) assert.ok((roles as readonly string[]).includes(r));
});

test("passwords: hash verifies, wrong password and garbage hashes fail, hashes are salted", async () => {
  const h = await hashPassword("correct horse battery staple");
  assert.equal(await verifyPassword("correct horse battery staple", h), true);
  assert.equal(await verifyPassword("wrong", h), false);
  assert.equal(await verifyPassword("x", "not-a-hash"), false);
  assert.notEqual(h, await hashPassword("correct horse battery staple"));
  assert.ok(!h.includes("correct horse"));
});

test("sniffImage accepts real PNG/JPEG/WebP bytes and rejects text, HTML and SVG", () => {
  const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(16)]);
  const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const webp = Buffer.concat([Buffer.from("RIFF"), Buffer.alloc(4), Buffer.from("WEBP"), Buffer.alloc(8)]);
  assert.equal(sniffImage(png), "png");
  assert.equal(sniffImage(jpg), "jpg");
  assert.equal(sniffImage(webp), "webp");
  for (const bad of ["<html><script>alert(1)</script></html>", '<svg xmlns="http://www.w3.org/2000/svg"></svg>', "GIF89a....................", ""])
    assert.equal(sniffImage(Buffer.from(bad)), null);
});
