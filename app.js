// One constant for the base URL, so we can switch to the real system at the meetup
const BASE_URL = "http://localhost:3001";
const POLL_MS = 4000; // poll every 4 seconds

// Which list on the page belongs to which column
const LISTS = {
  PAYMENT: document.getElementById("list-payment"),
  PREPARING: document.getElementById("list-preparing"),
  READY: document.getElementById("list-ready"),
};

// Draw the orders on screen
function render(orders) {
  // Empty all three columns first
  Object.values(LISTS).forEach((list) => (list.innerHTML = ""));

  orders.forEach((order) => {
    const list = LISTS[order.column];
    if (!list) return; // ignore a column we don't know

    const box = document.createElement("div");
    box.className = "order";
    box.textContent = order.order_no;
    list.appendChild(box);
  });
}

// Ask the API for the orders
async function fetchOrders() {
  try {
    const response = await fetch(`${BASE_URL}/api/v1/display/orders`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const body = await response.json();
    if (!Array.isArray(body.data)) {
      throw new Error("Unexpected response shape");
    }
    render(body.data);
  } catch (error) {
    // Do NOT touch the screen: the last good data stays visible
    console.warn("Fetch failed, keeping last data:", error.message);
  }
}

fetchOrders(); // load once immediately
setInterval(fetchOrders, POLL_MS); // then repeat