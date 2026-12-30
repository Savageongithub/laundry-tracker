const SUPABASE_URL = "https://upfmzdhfxdcdeosxqezf.supabase.co";
const SUPABASE_KEY = "sb_publishable_QjXgWgz9R0Xa0k1PGUkJ1Q_0olFdVcz";
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const prices = { shirts: 5, trousers: 7, bedsheets: 12 };
const statuses = ["Received", "Washing", "Ready"];
const get = (id) => document.getElementById(id);
const amount = (item) => Number(get(item).value);

function calculateTotal() {
  let total = 0;
  for (const item in prices) total += amount(item) * prices[item];
  return total;
}

get("orderForm").addEventListener("input", () => {
  get("total").textContent = "GH₵" + calculateTotal();
});

// Place an order
get("orderForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.target;
  const name = get("name").value.trim();
  const phone = get("phone").value.trim();
  const message = get("orderMessage");
  const validItems = Object.keys(prices).every(
    (item) => Number.isInteger(amount(item)) && amount(item) >= 0 && amount(item) <= 50
  );

  if (name.length < 2) return (message.textContent = "Enter your name.");
  if (!/^0\d{9}$/.test(phone)) return (message.textContent = "Enter a 10-digit phone number starting with 0.");
  if (!validItems || calculateTotal() === 0) return (message.textContent = "Add at least one item (0 to 50 of each).");

  message.textContent = "Sending...";
  const { data, error } = await db.rpc("create_order", {
    p_name: name,
    p_phone: phone,
    p_shirts: amount("shirts"),
    p_trousers: amount("trousers"),
    p_bedsheets: amount("bedsheets"),
  });

  if (error) return (message.textContent = "Could not send your order. Try again.");
  message.textContent = "Order sent. Your code is " + data;
  form.reset();
  get("total").textContent = "GH₵0";
});

// Track an order
get("trackForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const { data, error } = await db.rpc("track_order", { p_code: get("code").value });
  get("trackMessage").textContent = error
    ? "Could not check. Try again."
    : data ? "Status: " + data : "No order found. Check your code.";
});

// Staff: show orders and change statuses
get("showOrders").addEventListener("click", async () => {
  const pin = get("pin").value;
  const list = get("orderList");
  const message = get("staffMessage");
  list.textContent = "";

  const { data, error } = await db.rpc("staff_orders", { p_pin: pin });
  if (error) return (message.textContent = "Could not load orders. Check your PIN.");
  message.textContent = data.length ? "" : "No orders yet.";

  for (const order of data) {
    const item = document.createElement("li");
    item.textContent = `${order.code}: ${order.name}, ${order.phone}, GH₵${order.total} `;

    const select = document.createElement("select");
    select.setAttribute("aria-label", "Status for order " + order.code);
    for (const status of statuses) select.add(new Option(status));
    select.value = order.status;

    select.addEventListener("change", async () => {
      const { error } = await db.rpc("set_status", {
        p_pin: pin,
        p_code: order.code,
        p_status: select.value,
      });
      message.textContent = error ? "Status not saved." : "Status saved.";
    });

    item.append(select);
    list.append(item);
  }
});
