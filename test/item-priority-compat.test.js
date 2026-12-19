const assert = require("node:assert/strict");
const { once } = require("node:events");
const { test } = require("node:test");
const app = require("../src/app");

let server;

test.before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
});

test.after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

async function get(path) {
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const response = await fetch(baseUrl + path);
  assert.equal(response.status, 200, path);
  return response.json();
}

const defaultQuery = {
  status: null,
  category: null,
  label: null,
  q: null,
  sort: null,
  order: null,
  page: 1,
  limit: 20,
};

test("legacy list keeps the data-only envelope and fixture order", async () => {
  const body = await get("/api/items");
  assert.deepEqual(Object.keys(body), ["data"]);
  assert.deepEqual(body.data.map((item) => item.id), ["item-1", "item-2"]);
});

test("legacy pagination keeps the exact query and fixture order across pages", async () => {
  for (const page of [1, 2]) {
    const { data, query, pagination } = await get(
      `/api/items?page=${page}&limit=1`,
    );
    assert.deepEqual(query, { ...defaultQuery, page, limit: 1 });
    assert.deepEqual(pagination, { page, limit: 1, total: 2, totalPages: 2 });
    assert.deepEqual(data.map((item) => item.id), [`item-${page}`]);
  }
});

test("legacy category sort keeps ascending order and pagination defaults", async () => {
  const { data, query, pagination } = await get("/api/items?sort=category");
  assert.deepEqual(query, { ...defaultQuery, sort: "category", order: "asc" });
  assert.deepEqual(pagination, { page: 1, limit: 20, total: 2, totalPages: 1 });
  assert.deepEqual(data.map((item) => item.id), ["item-1", "item-2"]);
});

test("legacy category filter keeps the matching total and query value", async () => {
  const { data, query, pagination } = await get(
    "/api/items?category=support-service",
  );
  assert.deepEqual(query, { ...defaultQuery, category: "support-service" });
  assert.deepEqual(pagination, { page: 1, limit: 20, total: 1, totalPages: 1 });
  assert.deepEqual(data.map((item) => item.id), ["item-2"]);
});

test("legacy filtered search keeps normalized values and sorts before paging", async () => {
  const { data, query, pagination } = await get(
    "/api/items?status=active&label=read-only&q=%20ITEM%20&sort=name&order=desc&page=2&limit=1",
  );
  assert.deepEqual(query, {
    status: "active",
    category: null,
    label: "read-only",
    q: "item",
    sort: "name",
    order: "desc",
    page: 2,
    limit: 1,
  });
  assert.deepEqual(pagination, { page: 2, limit: 1, total: 2, totalPages: 2 });
  assert.deepEqual(data.map((item) => item.id), ["item-1"]);
});

const first = { id: "item-1", priority: "high" };
const second = { id: "item-2", priority: "low" };

function priorityOf({ id, priority }) {
  return { id, priority };
}

test("simple list exposes each item's priority", async () => {
  const { data } = await get("/api/items");
  assert.deepEqual(data.map(priorityOf), [first, second]);
});

test("paged list exposes each item's priority", async () => {
  const firstPage = await get("/api/items?page=1&limit=1");
  const secondPage = await get("/api/items?page=2&limit=1");
  assert.deepEqual([...firstPage.data, ...secondPage.data].map(priorityOf), [
    first,
    second,
  ]);
});

test("item detail exposes each item's priority", async () => {
  const firstItem = await get("/api/items/item-1");
  const secondItem = await get("/api/items/item-2");
  assert.deepEqual([firstItem.data, secondItem.data].map(priorityOf), [
    first,
    second,
  ]);
});

test("batch exposes each item's priority in requested order", async () => {
  const { data } = await get("/api/items/batch?ids=item-2,item-1");
  assert.deepEqual(data.map(priorityOf), [second, first]);
});
