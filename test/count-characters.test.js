const assert = require("node:assert/strict");
const { test } = require("node:test");

const { countCharacters } = require("../src/count-characters");

test("countCharacters returns 0 for an empty string", () => {
  assert.equal(countCharacters(""), 0);
});

test("countCharacters counts ASCII characters", () => {
  assert.equal(countCharacters("hello world"), 11);
});

test("countCharacters counts each astral code point once", () => {
  assert.equal(countCharacters("a😀b"), 3);
  assert.equal(countCharacters("😀😀"), 2);
});
