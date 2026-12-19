const priorities = require("./item-priorities");

function sortValue(item, field) {
  if (field === "name") {
    return item.name.toLowerCase();
  }
  if (field === "priority") {
    return priorities.indexOf(item.priority);
  }
  return item[field];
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
