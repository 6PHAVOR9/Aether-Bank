// transfer.js

// Example recipient database (simulate recipient names)
const recipients = {
  123456789012: "Jennifer Maxwell",
  987654321098: "Michael Johnson",
  111122223333: "Alice Smith",
  444455556666: "David Brown",
};

const form = document.querySelector(".transferForm");
const accountInput = document.getElementById("accountNumber");
const amountInput = document.getElementById("amount");
const recipientNameEl = document.getElementById("recipientName");
const historyList = document.getElementById("historyList");

// Show recipient name as user types account number
accountInput.addEventListener("input", () => {
  const accNum = accountInput.value.trim();
  if (accNum.length === 12 && recipients[accNum]) {
    recipientNameEl.textContent = `Recipient: ${recipients[accNum]}`;
  } else if (accNum.length === 12) {
    recipientNameEl.textContent = "New Recipient";
  } else {
    recipientNameEl.textContent = "";
  }
});

// Handle form submission
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const accNum = accountInput.value.trim();
  const amount = parseFloat(amountInput.value);

  // Basic validations
  if (accNum.length !== 12 || isNaN(amount) || amount <= 0) {
    alert(
      "Please enter a valid 12-digit account number and a positive amount.",
    );
    return;
  }

  const recipient = recipients[accNum] || "New Recipient";

  // Create transaction object
  const transactionTime = new Date();
  const transaction = {
    id: Date.now(),
    account: accNum,
    recipient: recipient,
    amount: amount.toFixed(2),
    status: "Pending",
    time: transactionTime.toLocaleString(),
    originalTs: transactionTime.getTime(),
  };

  // Add transaction to history and get its element
  const txElement = addTransactionToHistory(transaction);

  // Persist to global transactions history (allTransactions)
  const saved = JSON.parse(localStorage.getItem("allTransactions")) || [];
  saved.unshift({
    id: transaction.id,
    title: `Transfer To ${recipient}`,
    amount: transaction.amount,
    status: transaction.status,
    type: "Transfer",
    time: transaction.time,
    originalTs: transaction.originalTs,
    meta: {
      account: accNum,
      recipient: recipient,
    },
  });
  localStorage.setItem("allTransactions", JSON.stringify(saved));
  if (window.refreshTransactions) window.refreshTransactions();

  // Deduct from main balance
  let currentBalance =
    parseFloat(localStorage.getItem("mainBalance")) || 38000000;
  currentBalance = Math.max(0, currentBalance - parseFloat(transaction.amount));
  localStorage.setItem("mainBalance", currentBalance.toFixed(2));
  const balanceValueEl = document.getElementById("balanceValue");
  if (balanceValueEl) {
    balanceValueEl.textContent = `£${currentBalance.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  // Clear inputs
  accountInput.value = "";
  amountInput.value = "";
  recipientNameEl.textContent = "";

  // Schedule reversal after 2 hours (2 * 3600000 ms)
  const reversalDelay = Math.max(
    0,
    transaction.originalTs + 2 * 3600000 - Date.now(),
  );
  setTimeout(() => {
    // mark transaction reversed
    transaction.status = "Reversed";

    // update displayed element
    updateTransactionStatus(txElement, transaction);

    // update stored allTransactions entry
    const all = JSON.parse(localStorage.getItem("allTransactions")) || [];
    const idx = all.findIndex((t) => t.id === transaction.id);
    if (idx !== -1) {
      all[idx].status = "Reversed";
      localStorage.setItem("allTransactions", JSON.stringify(all));
    }

    // refund amount to main balance
    let current = parseFloat(localStorage.getItem("mainBalance")) || 0;
    current = current + parseFloat(transaction.amount);
    localStorage.setItem("mainBalance", current.toFixed(2));

    const balanceValueEl2 = document.getElementById("balanceValue");
    if (balanceValueEl2) {
      balanceValueEl2.textContent = `£${current.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    if (window.refreshTransactions) window.refreshTransactions();
  }, reversalDelay);
});

// Function to add transaction to the history section
function addTransactionToHistory(tx) {
  const li = document.createElement("li");

  function getStatusClass(status) {
    if (!status) return "success";
    const s = status.toLowerCase();
    if (s.includes("pend")) return "pending";
    if (s.includes("revers")) return "reversed";
    return "success";
  }

  const statusClass = getStatusClass(tx.status);

  li.innerHTML = `
    <div class="history-amount" data-txid="${tx.id}">
      <div class="transaction-info">
        <p class="transaction-title">Transfer To ${tx.recipient}</p>
        <div class="amount">
          <span class="amount-value">£${tx.amount}</span>
          <span class="${statusClass}">${tx.status}</span>
        </div>
      </div>
      <div class="tx-actions">
        <button class="delete-tx">Delete</button>
      </div>
    </div>
  `;

  // Add new transactions at the top
  historyList.prepend(li);

  // attach delete handler
  const deleteBtn = li.querySelector(".delete-tx");
  if (deleteBtn) {
    deleteBtn.addEventListener("click", () => {
      const txId = tx.id;
      deleteTransaction(txId, li);
    });
  }

  return li.querySelector(".history-amount"); // return the element for later update
}

// Function to update the transaction status
function updateTransactionStatus(txElement, tx) {
  const statusSpan = txElement.querySelector(".amount span:last-child");
  if (!statusSpan) return;

  function getStatusClass(status) {
    if (!status) return "success";
    const s = status.toLowerCase();
    if (s.includes("pend")) return "pending";
    if (s.includes("revers")) return "reversed";
    return "success";
  }

  statusSpan.textContent = `${tx.status}`;
  statusSpan.className = getStatusClass(tx.status);
}

// Delete a transaction by id: move to trash (soft delete)
function deleteTransaction(id, listItemElement) {
  // Soft-delete: mark as trashed so it moves to trash view
  const all = JSON.parse(localStorage.getItem("allTransactions")) || [];
  const numericId =
    typeof id === "string" && !isNaN(Number(id)) ? Number(id) : id;
  let idx = all.findIndex((t) => t.id === numericId);
  if (idx === -1) {
    // try matching string ids as fallback
    idx = all.findIndex((t) => String(t.id) === String(id));
  }

  if (idx === -1) {
    // if not in stored list, just remove DOM and refresh
    if (listItemElement && listItemElement.remove) listItemElement.remove();
    if (window.refreshTransactions) window.refreshTransactions();
    return;
  }

  // Mark as trashed (move to trash)
  all[idx].trashed = true;
  localStorage.setItem("allTransactions", JSON.stringify(all));

  // Remove DOM element from current view
  if (listItemElement && listItemElement.remove) listItemElement.remove();

  // Refresh transaction displays
  if (window.refreshTransactions) window.refreshTransactions();
  if (window.refreshTrash) window.refreshTrash();
}

// expose deleteTransaction globally
window.deleteTransaction = deleteTransaction;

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
