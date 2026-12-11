function listNames(items) {
  return items.map((item) => item.name);
}

function capitalizeWords(text) {
  return text.replace(/(?<!\S)([^\p{L}\p{N}\s]*)(\p{L})/gu, (_, lead, letter) => lead + letter.toUpperCase());
}

module.exports = { listNames, capitalizeWords };
