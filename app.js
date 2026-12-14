// One constant for the base URL, so we can switch to the real system at the meetup
const BASE_URL = "http://localhost:3001";
const POLL_MS = 4000; // poll every 4 seconds

// Which list on the page belongs to which column
const LISTS = {
  PAYMENT: document.getElementById("list-payment"),
  PREPARING: document.getElementById("list-preparing"),
  READY: document.getElementById("list-ready"),
};

// The last data that loaded successfully
let lastGood = { PAYMENT: [], PREPARING: [], READY: [] };

// Draw the grouped orders on screen
function render(groups) {
  Object.keys(LISTS).forEach((column) => {
    const list = LISTS[column];
    list.innerHTML = "";
    groups[column].forEach((orderNo) => {
      const box = document.createElement("div");
      box.className = "order";
      box.textContent = orderNo;
      list.appendChild(box);
    });
  });
}

// Fetch, keep the last good data if it fails, then draw
async function refresh() {
  lastGood = await loadOrders(
    () => fetch(`${BASE_URL}/api/v1/display/orders`),
    lastGood
  );
  render(lastGood);
}

refresh(); // load once immediately
setInterval(refresh, POLL_MS); // then repeat