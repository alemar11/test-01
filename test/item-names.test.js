const assert = require("node:assert/strict");
const { test } = require("node:test");

const { listNames, capitalizeWords } = require("../src/item-names");

test("listNames returns an empty array for no items", () => {
  assert.deepEqual(listNames([]), []);
});

test("listNames returns each name in input order", () => {
  const names = listNames([{ name: "Gamma" }, { name: "Alpha" }, { name: "Beta" }]);

  assert.deepEqual(names, ["Gamma", "Alpha", "Beta"]);
});

test("listNames returns a new array and leaves the input unchanged", () => {
  const items = [{ name: "Beta" }, { name: "Alpha" }];

  const names = listNames(items);

  assert.notEqual(names, items);
  assert.deepEqual(items, [{ name: "Beta" }, { name: "Alpha" }]);
});

test("capitalizeWords uppercases the first letter of each word", () => {
  assert.equal(capitalizeWords("hello big world"), "Hello Big World");
});

test("capitalizeWords keeps the rest of each word and the original spacing", () => {
  assert.equal(capitalizeWords("  mixed  caSE\twords "), "  Mixed  CaSE\tWords ");
});

test("capitalizeWords returns an empty string for empty input", () => {
  assert.equal(capitalizeWords(""), "");
});

test("capitalizeWords skips leading punctuation to reach the first letter", () => {
  assert.equal(capitalizeWords('(hello) "big" world'), '(Hello) "Big" World');
});

test("capitalizeWords uppercases letters outside the basic plane", () => {
  assert.equal(capitalizeWords("\u{10428}\u{10429} x"), "\u{10400}\u{10429} X");
});

test("capitalizeWords leaves a word that starts with a digit unchanged", () => {
  assert.equal(capitalizeWords("3d printer"), "3d Printer");
});

test("capitalizeWords splits words on whitespace only", () => {
  assert.equal(capitalizeWords("don't e-mail"), "Don't E-mail");
  assert.equal(capitalizeWords("a\nb"), "A\nB");
});

test("capitalizeWords skips every leading punctuation character", () => {
  assert.equal(capitalizeWords("--flag"), "--Flag");
});
