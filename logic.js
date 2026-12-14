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

// Decide what to show: new data if the request worked, old data if it failed
async function loadOrders(fetchFn, lastGood) {
  try {
    const response = await fetchFn();
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body = await response.json();
    if (!Array.isArray(body.data)) throw new Error("Unexpected response shape");
    return groupOrders(body.data);
  } catch (error) {
    return lastGood; // keep the last data on screen
  }
}

// Lets Node import these functions; the browser ignores this part
if (typeof module !== "undefined") {
  module.exports = { groupOrders, loadOrders };
}
