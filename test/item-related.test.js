const assert = require("node:assert/strict");
const { once } = require("node:events");
const { test } = require("node:test");

function item(id, category, labels) {
  return Object.freeze({
    id,
    name: `Item ${id}`,
    status: "active",
    category,
    priority: "low",
    labels: Object.freeze(labels),
  });
}

const items = Object.freeze([
  item("label-2", "other", ["export"]),
  item("category", "core", ["misc"]),
  item("labels", "other", ["billing", "export"]),
  item("alone", "solo", ["solo"]),
  item("target", "core", ["billing", "export"]),
  item("cat-label", "core", ["export", "misc"]),
  item("label-1", "other", ["billing"]),
  item("both", "core", ["billing", "export"]),
]);

// The shipped fixtures are too few to show an order, so this process serves its
// own catalog. The swap must happen before the app loads the repository.
const dataPath = require.resolve("../src/data");
require.cache[dataPath] = {
  id: dataPath,
  filename: dataPath,
  loaded: true,
  exports: { items },
};
const app = require("../src/app");
const { relatedItems } = require("../src/item-related");

const core = { type: "category", value: "core" };
const billing = { type: "label", value: "billing" };
const exportLabel = { type: "label", value: "export" };

function entry(id, ...reasons) {
  return { item: items.find((candidate) => candidate.id === id), reasons };
}

const relatedToTarget = [
  entry("both", core, billing, exportLabel),
  entry("cat-label", core, exportLabel),
  entry("labels", billing, exportLabel),
  entry("category", core),
  entry("label-1", billing),
  entry("label-2", exportLabel),
];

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

async function request(path, options) {
  const response = await fetch(
    `http://127.0.0.1:${server.address().port}${path}`,
    options,
  );
  const text = await response.text();

  return {
    status: response.status,
    etag: response.headers.get("etag"),
    text,
    body: text === "" ? null : JSON.parse(text),
  };
}

test("related items rank by reasons, then ID, and stop at the default limit", async () => {
  const result = await request("/api/items/target/related");

  assert.equal(result.status, 200);
  assert.deepEqual(result.body, {
    data: relatedToTarget.slice(0, 5),
    total: 6,
    limit: 5,
  });
});

for (const limit of [1, 100]) {
  test(`limit=${limit} bounds the entries and keeps the full total`, async () => {
    const result = await request(`/api/items/target/related?limit=${limit}`);

    assert.equal(result.status, 200);
    assert.deepEqual(result.body, {
      data: relatedToTarget.slice(0, limit),
      total: 6,
      limit,
    });
  });
}

test("an item that shares only status and priority has no related items", async () => {
  const result = await request("/api/items/alone/related");

  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { data: [], total: 0, limit: 5 });
});

for (const id of ["target", "missing"]) {
  for (const query of [
    "limit=0",
    "limit=101",
    "limit=1.5",
    "limit=",
    "limit=%20",
    "limit=1&limit=2",
    "page=1",
    "limit=5&status=active",
  ]) {
    test(`related items of ${id} reject invalid query: ${query}`, async () => {
      const result = await request(`/api/items/${id}/related?${query}`);

      assert.equal(result.status, 400);
      assert.deepEqual(result.body, {
        error: { code: "invalid_query", message: "Invalid query parameters" },
      });
      assert.equal(result.etag, null);
    });
  }
}

test("related items of an unknown ID return the item-not-found contract", async () => {
  const result = await request("/api/items/missing/related?limit=5");

  assert.equal(result.status, 404);
  assert.deepEqual(result.body, {
    error: { code: "item_not_found", message: "Item not found" },
  });
  assert.equal(result.etag, null);
});

test("related items share the validators and HEAD of other reads", async () => {
  const path = "/api/items/target/related";
  const first = await request(path);
  const second = await request(path);
  const limited = await request(`${path}?limit=1`);
  const conditional = await request(path, {
    headers: { "If-None-Match": first.etag },
  });
  const head = await request(path, { method: "HEAD" });

  assert.match(first.etag, /^"sha256-[0-9a-f]{64}"$/);
  assert.equal(second.text, first.text);
  assert.equal(second.etag, first.etag);
  assert.notEqual(limited.etag, first.etag);
  assert.deepEqual(conditional, {
    status: 304,
    etag: first.etag,
    text: "",
    body: null,
  });
  assert.deepEqual(head, {
    status: 200,
    etag: first.etag,
    text: "",
    body: null,
  });
});

test("shared labels keep the stored order of the requested item", () => {
  const requested = item("requested", "core", ["zeta", "alpha"]);
  const other = item("other", "solo", ["alpha", "zeta"]);

  assert.deepEqual(relatedItems(requested, [requested, other]), [
    {
      item: other,
      reasons: [
        { type: "label", value: "zeta" },
        { type: "label", value: "alpha" },
      ],
    },
  ]);
});

test("equal reason counts order IDs by ordinal, not locale, comparison", () => {
  const requested = item("requested", "core", ["billing"]);
  const lower = item("a", "core", ["misc"]);
  const upper = item("B", "core", ["misc"]);

  assert.deepEqual(
    relatedItems(requested, [lower, upper]).map((related) => related.item.id),
    ["B", "a"],
  );
});
