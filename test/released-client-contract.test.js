const assert = require("node:assert/strict");
const { once } = require("node:events");
const { test } = require("node:test");

const app = require("../src/app");

let server;

test.before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
});

test.after(() => new Promise((resolve, reject) => {
  server.close((error) => (error ? reject(error) : resolve()));
}));

async function get(path) {
  const response = await fetch(`http://127.0.0.1:${server.address().port}${path}`);
  assert.equal(response.status, 200, path);
  return response.json();
}

// test-02 at 3cc443c rejects extra or missing keys in both objects.
test("GET /api/items preserves the released client's query keys", async () => {
  const keys = ["category", "label", "limit", "order", "page", "q", "sort", "status"];
  const filters = [""];
  for (const filter of ["status=active", "category=core-service", "label=read-only", "q=first"]) {
    filters.push(...filters.map((query) => `${query}&${filter}`));
  }

  const sorts = [""];
  for (const field of ["id", "name", "status", "category"]) {
    const sort = `&sort=${field}`;
    sorts.push(sort, `${sort}&order=asc`, `${sort}&order=desc`);
  }

  for (const filter of filters) {
    for (const sort of sorts) {
      const path = `/api/items?page=1&limit=20${filter}${sort}`;
      const { query } = await get(path);
      assert.deepEqual(Object.keys(query).sort(), keys, path);
    }
  }
});

test("GET /api/items/vocabulary preserves the released client's data keys", async () => {
  const { data } = await get("/api/items/vocabulary");
  assert.deepEqual(Object.keys(data).sort(), ["categories", "labels", "statuses"]);
});
