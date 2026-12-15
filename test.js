const test = require("node:test");
const assert = require("node:assert");
const { groupOrders, loadOrders, loadOrdersStatus, findNewReady } = require("./logic.js");

// Helper: pretends to be a successful API response
function okResponse(orders) {
  return { ok: true, json: async () => ({ data: orders }) };
}

// TEST 1: an order moving between columns
test("an order moves from PREPARING to READY", () => {
  const before = groupOrders([{ order_no: "A1002", column: "PREPARING" }]);
  assert.deepStrictEqual(before.PREPARING, ["A1002"]);
  assert.deepStrictEqual(before.READY, []);

  const after = groupOrders([{ order_no: "A1002", column: "READY" }]);
  assert.deepStrictEqual(after.PREPARING, []);
  assert.deepStrictEqual(after.READY, ["A1002"]);
});

// TEST 2: a completed order disappearing
test("a completed order disappears when it is no longer in the data", () => {
  const before = groupOrders([
    { order_no: "A1003", column: "PREPARING" },
    { order_no: "A1004", column: "READY" },
  ]);
  assert.deepStrictEqual(before.READY, ["A1004"]);

  const after = groupOrders([{ order_no: "A1003", column: "PREPARING" }]);
  assert.deepStrictEqual(after.READY, []);
  assert.deepStrictEqual(after.PREPARING, ["A1003"]);
});

// TEST 3: a failed request keeps the last data
test("a failed request keeps the last good data", async () => {
  const lastGood = groupOrders([{ order_no: "A1001", column: "PAYMENT" }]);
  const failingFetch = async () => {
    throw new Error("network down");
  };

  const result = await loadOrders(failingFetch, lastGood);
  assert.deepStrictEqual(result, lastGood);
});

// TEST 4: recovery after a failed request
test("the screen recovers when the next request works", async () => {
  const lastGood = groupOrders([{ order_no: "A1001", column: "PAYMENT" }]);

  const failed = await loadOrders(async () => { throw new Error("down"); }, lastGood);
  assert.deepStrictEqual(failed, lastGood);

  const recovered = await loadOrders(
    async () => okResponse([{ order_no: "A1002", column: "READY" }]),
    failed
  );
  assert.deepStrictEqual(recovered.READY, ["A1002"]);
  assert.deepStrictEqual(recovered.PAYMENT, []);
});

// TEST 5: a failed request is reported (this drives the Reconnecting badge)
test("a failed request reports ok = false and keeps the last data", async () => {
  const lastGood = groupOrders([{ order_no: "A1001", column: "PAYMENT" }]);
  const result = await loadOrdersStatus(async () => { throw new Error("down"); }, lastGood);
  assert.strictEqual(result.ok, false);
  assert.deepStrictEqual(result.groups, lastGood);
});

// TEST 6: a working request reports ok = true
test("a working request reports ok = true", async () => {
  const result = await loadOrdersStatus(
    async () => okResponse([{ order_no: "A1002", column: "READY" }]),
    groupOrders([])
  );
  assert.strictEqual(result.ok, true);
  assert.deepStrictEqual(result.groups.READY, ["A1002"]);
});

// TEST 7: only orders that just entered READY are highlighted
test("findNewReady returns only orders that just arrived in READY", () => {
  const before = groupOrders([
    { order_no: "A1003", column: "PREPARING" },
    { order_no: "A1004", column: "READY" },
  ]);
  const after = groupOrders([
    { order_no: "A1003", column: "READY" },
    { order_no: "A1004", column: "READY" },
  ]);
  assert.deepStrictEqual(findNewReady(before, after), ["A1003"]);
});

// TEST 8: nothing new means nothing highlighted
test("findNewReady returns nothing when READY did not change", () => {
  const same = groupOrders([{ order_no: "A1004", column: "READY" }]);
  assert.deepStrictEqual(findNewReady(same, same), []);
});

// TEST 9: an HTTP error (like 500) keeps the last data
test("an HTTP 500 keeps the last good data", async () => {
  const lastGood = groupOrders([{ order_no: "A1001", column: "PAYMENT" }]);
  const result = await loadOrdersStatus(async () => ({ ok: false, status: 500 }), lastGood);
  assert.strictEqual(result.ok, false);
  assert.deepStrictEqual(result.groups, lastGood);
});
