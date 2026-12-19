const { ITEM_PRIORITIES } = require("./item-priority");

function sortValue(item, field) {
  if (field === "priority") {
    return ITEM_PRIORITIES.indexOf(item.priority);
  }
  return field === "name" ? item.name.toLowerCase() : item[field];
}

function sortItems(items, field, order = "asc") {
  const direction = order === "desc" ? -1 : 1;

  return items.sort((left, right) => {
    const leftValue = sortValue(left, field);
    const rightValue = sortValue(right, field);

    if (leftValue < rightValue) {
      return -direction;
    }
    if (leftValue > rightValue) {
      return direction;
    }

    return left.id < right.id ? -1 : left.id > right.id ? 1 : 0;
  });
}

module.exports = { sortItems };
