const { countBy } = require("./item-counts");

function summarizeItems(items) {
  return {
    total: items.length,
    byStatus: countBy(items, "status"),
    byCategory: countBy(items, "category"),
  };
}

module.exports = { summarizeItems };
