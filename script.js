/* ===========================================================
   SpendWise — an expense tracker
   - Add income and expense transactions
   - See your balance, total income, and total expenses update live
   - View a doughnut chart of spending by category (drawn from
     scratch with SVG — no external chart library)
   - Delete transactions
   - Everything is saved in the browser with localStorage
   =========================================================== */

// --- Elements ---
const balanceEl      = document.getElementById("balance");
const totalIncomeEl  = document.getElementById("totalIncome");
const totalExpenseEl = document.getElementById("totalExpense");

const descInput      = document.getElementById("descInput");
const amountInput    = document.getElementById("amountInput");
const typeInput      = document.getElementById("typeInput");
const categoryInput  = document.getElementById("categoryInput");
const addBtn         = document.getElementById("addBtn");
const formError      = document.getElementById("formError");

const chartBody      = document.getElementById("chartBody");
const chartEmpty     = document.getElementById("chartEmpty");

const txList         = document.getElementById("txList");
const historyEmpty   = document.getElementById("historyEmpty");

// A colour for each expense category (used in the chart + legend)
const categoryColors = {
  Food:          "#0f766e",
  Transport:     "#d98324",
  Shopping:      "#9b3d73",
  Bills:         "#3b6ea5",
  Entertainment: "#1f7a4d",
  Other:         "#8a847a"
};

// --- State: load saved transactions or start with an empty list ---
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

function save() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

// --- Format a number as money, e.g. 1234.5 -> "$1,234.50" ---
function formatMoney(value) {
  return "$" + value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// --- Add a new transaction ---
function addTransaction() {
  const desc = descInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const type = typeInput.value;          // "income" or "expense"
  const category = categoryInput.value;

  // Simple validation
  if (desc === "" || isNaN(amount) || amount <= 0) {
    showError("Please enter a description and a valid amount.");
    return;
  }

  transactions.push({
    id: Date.now(),
    desc,
    amount,
    type,
    // Income doesn't need a category, so we label it "Income"
    category: type === "income" ? "Income" : category
  });

  // Reset the form
  descInput.value = "";
  amountInput.value = "";
  formError.hidden = true;

  save();
  render();
}

function showError(message) {
  formError.textContent = message;
  formError.hidden = false;
}

// --- Delete a transaction ---
function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  save();
  render();
}

// --- Work out the totals ---
function getTotals() {
  let income = 0;
  let expense = 0;
  transactions.forEach(t => {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  });
  return { income, expense, balance: income - expense };
}

// --- Group expenses by category (for the chart) ---
function getExpensesByCategory() {
  const totals = {};
  transactions
    .filter(t => t.type === "expense")
    .forEach(t => {
      totals[t.category] = (totals[t.category] || 0) + t.amount;
    });
  return totals; // e.g. { Food: 50, Transport: 20 }
}

/* --- Draw a doughnut chart using SVG ---
   We use one circle per category. The trick is "stroke-dasharray":
   each circle shows only a slice of its outline, and we offset each
   slice so they sit next to each other around the ring. */
function renderChart() {
  const byCategory = getExpensesByCategory();
  const categories = Object.keys(byCategory);
  const totalExpense = categories.reduce((sum, c) => sum + byCategory[c], 0);

  // No expenses yet -> show the placeholder message
  if (totalExpense === 0) {
    chartBody.innerHTML = "";
    chartEmpty.hidden = false;
    return;
  }
  chartEmpty.hidden = true;

  const radius = 60;
  const circumference = 2 * Math.PI * radius; // length all the way around
  let offset = 0;

  // Build the coloured ring segments
  let circles = "";
  let legend = "";

  categories.forEach(cat => {
    const value = byCategory[cat];
    const fraction = value / totalExpense;
    const segment = fraction * circumference;
    const color = categoryColors[cat] || "#999";

    circles += `
      <circle cx="75" cy="75" r="${radius}" fill="none"
        stroke="${color}" stroke-width="22"
        stroke-dasharray="${segment} ${circumference - segment}"
        stroke-dashoffset="${-offset}" />
    `;
    offset += segment;

    legend += `
      <div class="legend__item">
        <span class="legend__dot" style="background:${color}"></span>
        <span class="legend__name">${cat}</span>
        <span class="legend__amount">${formatMoney(value)}</span>
      </div>
    `;
  });

  // The transform rotates the ring so it starts at the top (12 o'clock)
  chartBody.innerHTML = `
    <svg class="donut" viewBox="0 0 150 150">
      <g transform="rotate(-90 75 75)">${circles}</g>
      <text x="75" y="80" text-anchor="middle" font-size="16">${formatMoney(totalExpense)}</text>
    </svg>
    <div class="legend">${legend}</div>
  `;
}

// --- Draw the transaction history ---
function renderHistory() {
  txList.innerHTML = "";
  historyEmpty.hidden = transactions.length !== 0;

  // Show newest first
  [...transactions].reverse().forEach(t => {
    const li = document.createElement("li");
    li.className = "tx";
    const sign = t.type === "income" ? "+" : "-";
    li.innerHTML = `
      <div class="tx__info">
        <div class="tx__desc">${escapeHtml(t.desc)}</div>
        <div class="tx__cat">${escapeHtml(t.category)}</div>
      </div>
      <span class="tx__amount is-${t.type}">${sign}${formatMoney(t.amount)}</span>
      <button class="tx__delete" aria-label="Delete">&times;</button>
    `;
    li.querySelector(".tx__delete").addEventListener("click", () => deleteTransaction(t.id));
    txList.appendChild(li);
  });
}

// --- Update the balance / income / expense numbers ---
function renderTotals() {
  const { income, expense, balance } = getTotals();
  balanceEl.textContent = formatMoney(balance);
  totalIncomeEl.textContent = formatMoney(income);
  totalExpenseEl.textContent = formatMoney(expense);
}

// --- Re-draw everything ---
function render() {
  renderTotals();
  renderChart();
  renderHistory();
}

// --- Keep typed text safe to display ---
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// --- Hide the category dropdown when "Income" is selected ---
typeInput.addEventListener("change", () => {
  categoryInput.style.display = typeInput.value === "income" ? "none" : "block";
});

// --- Event listeners ---
addBtn.addEventListener("click", addTransaction);
amountInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTransaction();
});

// --- First render ---
render();
