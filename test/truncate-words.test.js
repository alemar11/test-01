const assert = require("node:assert/strict");
const { test } = require("node:test");

const { truncateWords } = require("../src/truncate-words");

test("keeps the first maxWords words", () => {
  assert.equal(truncateWords("one two three", 2), "one two");
});

test("returns all words when there are fewer than maxWords", () => {
  assert.equal(truncateWords("one two", 5), "one two");
});

test("returns an empty string when maxWords is 0", () => {
  assert.equal(truncateWords("one two three", 0), "");
});

test("collapses extra whitespace to single spaces", () => {
  assert.equal(truncateWords("  one \t two\n\nthree  ", 2), "one two");
  assert.equal(truncateWords("  one   two  ", 5), "one two");
});
