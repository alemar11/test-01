function sharedReasons(item, other) {
  const labels = item.labels
    .filter((label) => other.labels.includes(label))
    .map((value) => ({ type: "label", value }));

  return item.category === other.category
    ? [{ type: "category", value: item.category }, ...labels]
    : labels;
}

function relatedItems(item, items) {
  return items
    .filter((other) => other.id !== item.id)
    .map((other) => ({ item: other, reasons: sharedReasons(item, other) }))
    .filter(({ reasons }) => reasons.length > 0)
    .sort(
      (left, right) =>
        right.reasons.length - left.reasons.length ||
        (left.item.id < right.item.id ? -1 : 1),
    );
}

module.exports = { relatedItems };
