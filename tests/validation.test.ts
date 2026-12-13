import { test } from "node:test";
import assert from "node:assert/strict";
import { safeNext, slugify, validateRoom, searchTerm, USERNAME_RE } from "../lib/validation.ts";

test("safeNext blocks off-site redirects", () => {
  for (const bad of ["https://evil.com", "//evil.com", "/\\evil.com", "/\t/evil.com", "evil", null])
    assert.equal(safeNext(bad), "/");
  assert.equal(safeNext("/invite/abc"), "/invite/abc");
});

test("slugify always matches the database constraint", () => {
  for (const name of ["SOL Degens!", "日本語", "   ", "a".repeat(80), "--x--"])
    assert.match(slugify(name, "a1b2c3"), /^[a-z0-9-]{3,60}$/);
});

test("room and username rules", () => {
  assert.ok(validateRoom("ab", ""));
  assert.ok(validateRoom("abc", "x".repeat(501)));
  assert.equal(validateRoom("abc", ""), null);
  assert.ok(USERNAME_RE.test("sol_trader1"));
  assert.ok(!USERNAME_RE.test("No Spaces"));
});

test("searchTerm strips wildcard and filter syntax", () => {
  assert.equal(searchTerm("%_,()"), "");
  assert.equal(searchTerm(" bonk "), "bonk");
});
