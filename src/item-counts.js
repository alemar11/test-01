function countBy(items, field) {
  const counts = Object.create(null);

  for (const item of items) {
    const value = item[field];
    const values = Array.isArray(value) ? value : [value];

    for (const key of values) {
      counts[key] = (counts[key] ?? 0) + 1;
    }
  }

  return counts;
}

module.exports = { countBy };
