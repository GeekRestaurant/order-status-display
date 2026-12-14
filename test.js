const test = require("node:test");
const assert = require("node:assert");
const { groupOrders, loadOrders } = require("./logic.js");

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