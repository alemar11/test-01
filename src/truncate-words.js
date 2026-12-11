function truncateWords(text, maxWords) {
  if (maxWords <= 0) {
    return "";
  }

  return text.split(/\s+/).filter(Boolean).slice(0, maxWords).join(" ");
}

module.exports = { truncateWords };
