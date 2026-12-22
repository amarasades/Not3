const test = require("node:test");
const assert = require("node:assert/strict");
const { parse, stringify, fileName, card } = require("../not3-file.js");

const sample = {
  title: "Next steps 🎨", body: "Call Jo\n\n☐ Build a model\r\n", tag: "Ideas",
  time: 1735689600123,
};

test("a standalone file round-trips text and excludes private app state", () => {
  const json = stringify({
    ...sample, id: "local", pin: true, art: 3, webhook: "private", trash: false,
  });
  assert.deepEqual(JSON.parse(json), {
    format: "not3", version: 1, title: sample.title, body: sample.body,
    tag: "Ideas", updatedAt: "2025-01-01T00:00:00.123Z",
  });
  assert.deepEqual(parse("\uFEFF" + json), sample);
});

test("only portable fields are read, with a default tag for minimal notes", () => {
  const minimal = { format: "not3", version: 1, title: "", body: "Hi", trash: true, id: "other" };
  const n = parse(JSON.stringify(minimal));
  assert.equal(n.body, "Hi");
  assert.equal(n.tag, "General");
  assert.equal(n.id, undefined);
  assert.equal(n.trash, undefined);
  assert.ok(Number.isFinite(n.time));
});

test("reject broken, empty, unsupported and non-note files", () => {
  const base = JSON.parse(stringify(sample));
  assert.throws(() => parse("{"));
  for (const change of [
    { format: "tabl3" }, { version: 2 }, { body: 42 }, { title: null },
    { title: " ", body: "\n" }, { tag: "__proto__" }, { updatedAt: "bad" },
  ]) assert.throws(() => parse(JSON.stringify({ ...base, ...change })));
});

test("use a portable filename, even on Windows", () => {
  assert.equal(fileName(""), "Untitled.not3");
  assert.equal(fileName("NUL"), "_NUL.not3");
  assert.equal(fileName("Plan: A/B?.not3"), "Plan A B.not3");
  assert.equal(fileName("旅 ✨.NOT3"), "旅 ✨.not3");
});

test("Tabl3 gets an editable copy with tag colour and no local fields", () => {
  const item = card(parse(stringify(sample)));
  assert.equal(item.type, "sticky");
  assert.equal(item.text, sample.title + "\n\n" + sample.body);
  assert.equal(item.color, "#c3a6ff");
  assert.equal(item.time, undefined);
  const long = { ...sample, body: "a".repeat(6200) + "\nlast" };
  const doc = card(parse(stringify(long)));
  assert.equal(doc.type, "doc");
  assert.equal(doc.text, "# " + long.title + "\n\n" + long.body);
});

test("a batch of cards has distinct IDs and no overlaps", () => {
  const items = Array(10).fill(sample).map(card);
  assert.equal(new Set(items.map((i) => i.id)).size, 10);
  for (const [i, a] of items.entries()) {
    assert.match(a.id, /^[\w-]+$/);
    for (const b of items.slice(i + 1)) {
      assert.ok(a.x + a.w <= b.x || a.y + a.h <= b.y);
    }
  }
});
