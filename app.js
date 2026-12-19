<<<<<<< HEAD
const BASE_URL = "http://" + window.location.hostname + ":8000";
=======
const BASE_URL = "http://10.110.19.156:8000";
>>>>>>> d247dfe (Update display: reconnecting badge, card sizes, flat READY color)
const POLL_MS = 4000;

const LISTS = {
  PAYMENT: document.getElementById("list-payment"),
  PREPARING: document.getElementById("list-preparing"),
  READY: document.getElementById("list-ready"),
};
const statusBar = document.getElementById("status");

let lastGood = { PAYMENT: [], PREPARING: [], READY: [] };
let firstLoad = true;

function render(groups, newReady) {
  Object.keys(LISTS).forEach((column) => {
    const list = LISTS[column];
    const count = groups[column].length;
    list.innerHTML = "";

    // Makes your "busy" and "packed" CSS rules actually work
    list.dataset.density = count >= 10 ? "packed" : count >= 6 ? "busy" : "normal";


    groups[column].forEach((orderNo) => {
      const box = document.createElement("div");
      box.className = "order";
      if (column === "READY" && newReady.includes(orderNo)) {
            box.classList.add("just-ready");
      }
      box.textContent = orderNo;
      list.appendChild(box);
    });
  });
}

async function refresh() {
  const result = await loadOrdersStatus(
    () => fetch(`${BASE_URL}/api/v1/display/orders`),
    lastGood
  );
  const newReady = firstLoad ? [] : findNewReady(lastGood, result.groups);
  lastGood = result.groups;
  if (result.ok) firstLoad = false;
  render(lastGood, newReady);
  statusBar.hidden = result.ok;
}

refresh();
setInterval(refresh, POLL_MS);
