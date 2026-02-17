// withdraw.js

const withdrawForm = document.getElementById("withdrawForm");
const withdrawalList = document.getElementById("withdrawalList");

withdrawForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const amount = parseFloat(document.getElementById("withdrawAmount").value);
  const method = document.getElementById("withdrawMethod").value;

  if (isNaN(amount) || amount <= 0) {
    alert("Please enter a valid amount.");
    return;
  }

  const withdrawal = {
    amount: amount.toFixed(2),
    method: method.charAt(0).toUpperCase() + method.slice(1),
    status: "Processing",
    time: new Date().toLocaleString(),
    type: "Withdrawal",
  };

  addWithdrawal(withdrawal);

  // Persist to global transactions history and deduct balance
  const saved = JSON.parse(localStorage.getItem("allTransactions")) || [];
  const wid = Date.now();
  saved.unshift({
    id: wid,
    title: `Withdrawal - ${withdrawal.method}`,
    amount: withdrawal.amount,
    status: withdrawal.status,
    type: "Withdrawal",
    time: withdrawal.time,
    meta: {
      method: withdrawal.method,
    },
  });
  localStorage.setItem("allTransactions", JSON.stringify(saved));

  let currentBalance = parseFloat(localStorage.getItem("mainBalance")) || 38000000;
  currentBalance = Math.max(0, currentBalance - parseFloat(withdrawal.amount));
  localStorage.setItem("mainBalance", currentBalance.toFixed(2));
  const balanceValueEl = document.getElementById("balanceValue");
  if (balanceValueEl) {
    balanceValueEl.textContent = `£${currentBalance.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  document.getElementById("withdrawAmount").value = "";
  document.getElementById("withdrawMethod").value = "";
});

function addWithdrawal(withdrawal) {
  const li = document.createElement("li");

  li.innerHTML = `
    <div class="history-amount">
      <div class="transaction-info">
        <p class="transaction-title">Withdrawal via ${withdrawal.method}</p>
        <div class="amount">
          <span class="amount-value">£${withdrawal.amount}</span>
          <span class="pending">${withdrawal.status}</span>
        </div>
      </div>
    </div>
  `;

  withdrawalList.prepend(li);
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
