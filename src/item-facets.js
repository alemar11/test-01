const { countBy } = require("./item-counts");

function facetItems(items) {
  return {
    total: items.length,
    byLabel: countBy(items, "labels"),
    byCategory: countBy(items, "category"),
  };
}

module.exports = { facetItems };
