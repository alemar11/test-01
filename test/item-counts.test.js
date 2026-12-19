const assert = require("node:assert/strict");
const test = require("node:test");

const { countBy } = require("../src/item-counts");

for (const field of ["status", "category", "labels"]) {
  test(`countBy returns an empty map for no items (${field})`, () => {
    const counts = countBy([], field);

    assert.equal(Object.getPrototypeOf(counts), null);
    assert.deepEqual(Object.entries(counts), []);
  });
}

for (const field of ["status", "category"]) {
  test(`countBy treats prototype keys as ordinary ${field} values`, () => {
    const items = [
      { [field]: "constructor" },
      { [field]: "__proto__" },
      { [field]: "constructor" },
    ];

    const counts = countBy(items, field);

    assert.equal(Object.getPrototypeOf(counts), null);
    assert.deepEqual(Object.entries(counts), [
      ["constructor", 2],
      ["__proto__", 1],
    ]);
  });
}

test("countBy counts each status in first-seen order", () => {
  const items = [
    { status: "active" },
    { status: "archived" },
    { status: "active" },
    { status: "draft" },
    { status: "active" },
  ];

  const counts = countBy(items, "status");

  assert.deepEqual(Object.entries(counts), [
    ["active", 3],
    ["archived", 1],
    ["draft", 1],
  ]);
});

test("countBy counts each category in first-seen order", () => {
  const items = [
    { category: "tools" },
    { category: "books" },
    { category: "tools" },
    { category: "games" },
    { category: "tools" },
  ];

  const counts = countBy(items, "category");

  assert.deepEqual(Object.entries(counts), [
    ["tools", 3],
    ["books", 1],
    ["games", 1],
  ]);
});

test("countBy counts each item that carries a label", () => {
  const items = [
    { labels: ["featured", "read-only"] },
    { labels: ["read-only"] },
    { labels: [] },
    { labels: ["read-only", "featured"] },
  ];

  const counts = countBy(items, "labels");

  assert.deepEqual({ ...counts }, { featured: 2, "read-only": 3 });
});

test("countBy gives a count of one to labels no other item shares", () => {
  const counts = countBy([{ labels: ["alpha"] }, { labels: ["beta"] }], "labels");

  assert.deepEqual({ ...counts }, { alpha: 1, beta: 1 });
});

test("countBy counts labels that name Object.prototype members", () => {
  const items = [
    { labels: ["constructor", "__proto__"] },
    { labels: ["constructor", "toString"] },
  ];

  const counts = countBy(items, "labels");

  assert.equal(Object.getPrototypeOf(counts), null);
  assert.deepEqual(JSON.parse(JSON.stringify(counts)), {
    constructor: 2,
    ["__proto__"]: 1,
    toString: 1,
  });
});

test("countBy counts every array element in first-seen order", () => {
  const counts = countBy([{ tags: ["z", "a", "z"] }], "tags");

  assert.deepEqual(Object.entries(counts), [
    ["z", 2],
    ["a", 1],
  ]);
});
