// transactions.js

const filterForm = document.getElementById("filterForm");
const allTransactions = document.getElementById("allTransactions");

// Sample transaction data
let transactions = [
  {
    type: "Deposit",
    recipient: "Check Deposit",
    amount: "1,200.00",
    status: "Successful",
    date: new Date().toLocaleString(),
    title: "Deposit via Check",
  },
  {
    type: "Withdrawal",
    recipient: "ATM Withdraw",
    amount: "200.00",
    status: "Successful",
    date: new Date().toLocaleString(),
    title: "Withdrawal via ATM",
  },
];

// Ensure incoming transaction from Jennifer Maxwell exists in global history
(() => {
  const saved = JSON.parse(localStorage.getItem("allTransactions")) || [];
  const exists = saved.some(
    (t) => t.title && t.title.includes("Transfer From Jennifer Maxwell"),
  );
  if (!exists) {
    saved.unshift({
      id: Date.now(),
      title: "Transfer From Jennifer Maxwell",
      amount: "38000.00",
      status: "Successful",
      type: "Transfer",
      time: new Date().toLocaleString(),
    });
    localStorage.setItem("allTransactions", JSON.stringify(saved));
  }
})();

// Refresh transactions list from `allTransactions` in localStorage
window.refreshTransactions = function () {
  const saved = JSON.parse(localStorage.getItem("allTransactions")) || [];
  // Catch-up: process any pending transfer reversals that elapsed while the app was closed
  (function () {
    const REV_DELAY = 2 * 3600000; // 2 hours
    let storage = JSON.parse(localStorage.getItem("allTransactions")) || [];
    let modified = false;
    for (let i = 0; i < storage.length; i++) {
      const t = storage[i];
      if (
        t &&
        t.type === "Transfer" &&
        t.status !== "Reversed" &&
        t.originalTs
      ) {
        if (t.originalTs + REV_DELAY <= Date.now()) {
          storage[i].status = "Reversed";
          // refund amount
          let current = parseFloat(localStorage.getItem("mainBalance")) || 0;
          current = current + parseFloat(t.amount || 0);
          localStorage.setItem("mainBalance", current.toFixed(2));
          modified = true;
        }
      }
    }
    if (modified) {
      localStorage.setItem("allTransactions", JSON.stringify(storage));
      localStorage.setItem("_lastBalanceUpdate", Date.now().toString());
    }
  })();
  // Normalize saved transactions into display array
  // exclude trashed items from main transactions view
  transactions = saved
    .filter((t) => !t.trashed)
    .map((tx) => ({
      id: tx.id || null,
      type: (tx.type || "Transaction").toString(),
      title: tx.title || `${tx.type || "Transaction"}`,
      amount: tx.amount || "0.00",
      status: tx.status || "Successful",
      date: tx.time || new Date().toLocaleString(),
      meta: tx.meta || {},
    }));
  // show all by default
  displayTransactions(transactions);
};

// Initial load
window.refreshTransactions();

// Listen for storage changes from other tabs/windows
window.addEventListener("storage", (e) => {
  if (e.key === "allTransactions") {
    window.refreshTransactions();
  }
});

function displayTransactions(filteredTransactions) {
  allTransactions.innerHTML = "";

  if (filteredTransactions.length === 0) {
    allTransactions.innerHTML =
      '<li style="text-align: center; color: #b0b0d0;">No transactions found</li>';
    return;
  }

  filteredTransactions.forEach((tx) => {
    const li = document.createElement("li");
    const title = tx.title || `${tx.type} - ${tx.recipient}`;

    function getStatusClass(status) {
      if (!status) return "success";
      const s = status.toLowerCase();
      if (s.includes("pend")) return "pending";
      if (s.includes("revers")) return "reversed";
      return "success";
    }
    const statusClass = getStatusClass(tx.status);
    // render meta details when available
    let metaHtml = "";
    if (tx.meta) {
      if (tx.meta.account)
        metaHtml += `<div class="tx-meta">Account: ${tx.meta.account}</div>`;
      if (tx.meta.recipient)
        metaHtml += `<div class="tx-meta">Recipient: ${tx.meta.recipient}</div>`;
      if (tx.meta.method)
        metaHtml += `<div class="tx-meta">Method: ${tx.meta.method}</div>`;
      if (tx.meta.merchant)
        metaHtml += `<div class="tx-meta">Merchant: ${tx.meta.merchant}</div>`;
    }

    li.innerHTML = `
      <div class="history-amount" data-txid="${tx.id}">
        <div class="transaction-info">
          <p class="transaction-title">${title}</p>
          <div class="amount">
            <span class="amount-value">£${tx.amount}</span>
            <span class="${statusClass}">${tx.status}</span>
          </div>
        </div>
        ${metaHtml}
        <div class="tx-time">${tx.date || tx.time || ""}</div>
        <div class="tx-actions">
          <button class="delete-tx">Delete</button>
        </div>
      </div>
    `;

    allTransactions.appendChild(li);
    // attach delete handler
    const del = li.querySelector(".delete-tx");
    if (del) {
      del.addEventListener("click", () => {
        const txId = Number(tx.id);
        // find the parent element in transfer page if present
        const transferEl = document.querySelector(`[data-txid="${txId}"]`);
        window.deleteTransaction(txId, transferEl || li);
      });
    }
  });
}

filterForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const filterType = document.getElementById("filterType").value;

  let filtered = transactions;

  if (filterType) {
    filtered = transactions.filter(
      (tx) => tx.type.toLowerCase() === filterType.toLowerCase(),
    );
  }

  displayTransactions(filtered);
});

// Display all transactions on load
displayTransactions(transactions);

// Add a small UI affordance to open Trash view if present
const header = document.querySelector(".transfer-header .header-back");
if (header) {
  const trashBtn = document.createElement("button");
  trashBtn.className = "trash-btn";
  trashBtn.textContent = "View Trash";
  trashBtn.style.marginLeft = "12px";
  trashBtn.addEventListener("click", () => {
    window.location.href = "trash.html";
  });
  header.appendChild(trashBtn);
}

// Delete a transaction by id: move to trash (soft delete)
window.deleteTransaction = function (id, listItemElement) {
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

  // remove DOM element from current view
  if (listItemElement && listItemElement.remove) listItemElement.remove();

  // Refresh transactions if function exists
  if (window.refreshTransactions) {
    window.refreshTransactions();
  }
  // if trash page is open in the same window, refresh it too
  if (window.refreshTrash) {
    window.refreshTrash();
  }
};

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
