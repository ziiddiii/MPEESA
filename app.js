// PesaDemo: everything stays in memory. Refreshing the page resets the sample data.
const DEMO_PIN = "1234";
const app = document.getElementById("app");

let balance = 5000;
let history = [
  { title: "Sample top-up", amount: 5000 },
];

const money = (n) => "DEMO " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Text typed by the user is added with textContent, never as HTML.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function show(...nodes) {
  app.replaceChildren(...nodes);
  window.scrollTo(0, 0);
}

function field(text, props) {
  const input = el("input", { required: true, ...props });
  return { input, node: el("label", {}, text, input) };
}

function pinScreen() {
  const pin = field("Enter PIN", { type: "password", inputMode: "numeric", maxLength: 4, autocomplete: "off" });
  const error = el("p", { className: "error", role: "alert" });
  const form = el("form", {}, pin.node, error, el("button", {}, "Unlock"));
  form.onsubmit = (event) => {
    event.preventDefault();
    if (pin.input.value === DEMO_PIN) return homeScreen();
    error.textContent = "Wrong PIN. The demo PIN is " + DEMO_PIN + ".";
    pin.input.value = "";
  };
  show(el("h1", {}, "PesaDemo"), el("p", { className: "muted" }, "Demo PIN: " + DEMO_PIN), form);
}

function homeScreen(message = "") {
  const send = el("button", { onclick: () => payScreen("Send money", "Phone number (sample)", "Sent to ") }, "Send money");
  const till = el("button", { onclick: () => payScreen("Pay a till", "Till number (sample)", "Paid till ") }, "Pay a till");
  const items = history.map((item) =>
    el("li", {}, el("span", {}, item.title), el("span", {}, money(item.amount))));
  show(
    el("h1", {}, "PesaDemo"),
    el("p", { className: "muted", role: "status" }, message || "Sample wallet"),
    el("div", { className: "card balance" }, "Sample balance", el("strong", {}, money(balance))),
    el("div", { className: "actions" }, send, till),
    el("h2", {}, "Demo history"),
    el("ul", {}, ...items),
    el("button", { className: "plain", onclick: pinScreen }, "Lock"),
  );
}

function payScreen(heading, targetLabel, historyPrefix) {
  const target = field(targetLabel, { inputMode: "numeric", pattern: "[0-9]{5,10}", maxLength: 10, title: "5 to 10 digits" });
  const amount = field("Amount", { type: "number", min: "1", step: "0.01" });
  const error = el("p", { className: "error", role: "alert" });
  const form = el("form", {}, target.node, amount.node, error, el("button", {}, "Continue"),
    el("button", { type: "button", className: "plain", onclick: () => homeScreen() }, "Cancel"));
  form.onsubmit = (event) => {
    event.preventDefault();
    const value = Math.round(Number(amount.input.value) * 100) / 100;
    if (!(value >= 1)) return (error.textContent = "Enter an amount of 1 or more.");
    if (value > balance) return (error.textContent = "Not enough sample balance.");
    confirmScreen(historyPrefix + target.input.value, value);
  };
  show(el("h1", {}, heading), form);
}

function confirmScreen(title, value) {
  const confirm = el("button", { onclick: () => {
    balance = Math.round((balance - value) * 100) / 100;
    history.unshift({ title, amount: -value });
    homeScreen("Demo payment done. No real money moved.");
  } }, "Confirm demo payment");
  show(
    el("h1", {}, "Confirm"),
    el("div", { className: "card" }, el("p", {}, title), el("h2", {}, money(value))),
    el("div", { className: "actions" }, el("button", { className: "plain", onclick: () => homeScreen() }, "Cancel"), confirm),
  );
}

pinScreen();
