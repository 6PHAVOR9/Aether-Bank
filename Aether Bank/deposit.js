// deposit.js

const depositForm = document.getElementById("depositForm");
const depositList = document.getElementById("depositList");

depositForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const amount = parseFloat(document.getElementById("depositAmount").value);
  const method = document.getElementById("depositMethod").value;

  if (isNaN(amount) || amount <= 0) {
    alert("Please enter a valid amount.");
    return;
  }

  const methodLabels = {
    check: "Check Deposit",
    transfer: "Bank Transfer",
    mobile: "Mobile Deposit",
  };

  const deposit = {
    amount: amount.toFixed(2),
    method: methodLabels[method] || method,
    status: "Pending",
    time: new Date().toLocaleString(),
    type: "Deposit",
  };

  addDeposit(deposit);

  // Persist to global transactions history and add to balance
  const saved = JSON.parse(localStorage.getItem("allTransactions")) || [];
  const did = Date.now();
  saved.unshift({
    id: did,
    title: `Deposit - ${deposit.method}`,
    amount: deposit.amount,
    status: deposit.status,
    type: "Deposit",
    time: deposit.time,
    meta: {
      method: deposit.method,
    },
  });
  localStorage.setItem("allTransactions", JSON.stringify(saved));

  let currentBalance = parseFloat(localStorage.getItem("mainBalance")) || 38000000;
  currentBalance = currentBalance + parseFloat(deposit.amount);
  localStorage.setItem("mainBalance", currentBalance.toFixed(2));
  const balanceValueEl = document.getElementById("balanceValue");
  if (balanceValueEl) {
    balanceValueEl.textContent = `£${currentBalance.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  document.getElementById("depositAmount").value = "";
  document.getElementById("depositMethod").value = "";
});

function addDeposit(deposit) {
  const li = document.createElement("li");

  li.innerHTML = `
    <div class="history-amount">
      <div class="transaction-info">
        <p class="transaction-title">Deposit via ${deposit.method}</p>
        <div class="amount">
          <span class="amount-value">£${deposit.amount}</span>
          <span class="pending">${deposit.status}</span>
        </div>
      </div>
    </div>
  `;

  depositList.prepend(li);
}
// Dark mode toggle
const darkModeToggle = document.getElementById("darkModeToggle");
if (darkModeToggle) {
  // Load saved theme preference
  const savedTheme = localStorage.getItem("themeMode") || "dark";
  if (savedTheme === "light") {
    document.body.classList.add("light-mode");
    darkModeToggle.textContent = "☀️";
  }

  darkModeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");
    const isLightMode = document.body.classList.contains("light-mode");
    darkModeToggle.textContent = isLightMode ? "☀️" : "🌙";
    localStorage.setItem("themeMode", isLightMode ? "light" : "dark");
  });
}