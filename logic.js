// Pure logic: no page, no network. Easy to test.

// Group a list of orders into the three columns
function groupOrders(orders) {
  const groups = { PAYMENT: [], PREPARING: [], READY: [] };
  orders.forEach((order) => {
    if (groups[order.column]) {
      groups[order.column].push(order.order_no);
    }
  });
  return groups;
}

// Fetch orders. Returns the groups AND whether the request worked.
// If it failed, we return the last good data and ok = false.
async function loadOrdersStatus(fetchFn, lastGood) {
  try {
    const response = await fetchFn();
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body = await response.json();
    if (!Array.isArray(body.data)) throw new Error("Unexpected response shape");
    return { groups: groupOrders(body.data), ok: true };
  } catch (error) {
    return { groups: lastGood, ok: false };
  }
}

// Same as before, kept so the old tests still work
async function loadOrders(fetchFn, lastGood) {
  const result = await loadOrdersStatus(fetchFn, lastGood);
  return result.groups;
}

// Which orders are in READY now but were not in READY before?
function findNewReady(previous, current) {
  return current.READY.filter((orderNo) => !previous.READY.includes(orderNo));
}

// Lets Node import these functions; the browser ignores this part
if (typeof module !== "undefined") {
  module.exports = { groupOrders, loadOrders, loadOrdersStatus, findNewReady };
}