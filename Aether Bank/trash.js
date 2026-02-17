// trash.js
const trashedList = document.getElementById("trashedTransactions");

function refreshTrash() {
  const all = JSON.parse(localStorage.getItem("allTransactions")) || [];
  const trashed = all.filter((t) => t.trashed);

  trashedList.innerHTML = "";
  if (trashed.length === 0) {
    trashedList.innerHTML =
      '<li style="text-align:center;color:#b0b0d0;">Trash is empty</li>';
    return;
  }

  trashed.forEach((tx) => {
    const li = document.createElement("li");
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
          <p class="transaction-title">${tx.title || tx.type}</p>
          <div class="amount">
            <span class="amount-value">£${tx.amount}</span>
            <span class="${tx.status && tx.status.toLowerCase().includes("pend") ? "pending" : tx.status && tx.status.toLowerCase().includes("revers") ? "reversed" : "success"}">${tx.status}</span>
          </div>
        </div>
        ${metaHtml}
        <div class="tx-time">${tx.time || tx.date || ""}</div>
        <div class="tx-actions">
          <button class="restore-tx">Restore</button>
          <button class="perma-del-tx">Delete Permanently</button>
        </div>
      </div>
    `;

    trashedList.appendChild(li);

    li.querySelector(".restore-tx").addEventListener("click", () => {
      restoreTransaction(tx.id, li);
    });

    li.querySelector(".perma-del-tx").addEventListener("click", () => {
      permanentlyDeleteTransaction(tx.id, li);
    });
  });
}

function restoreTransaction(id, listItem) {
  const all = JSON.parse(localStorage.getItem("allTransactions")) || [];
  const idx = all.findIndex((t) => t.id === id);
  if (idx === -1) return;
  all[idx].trashed = false;
  localStorage.setItem("allTransactions", JSON.stringify(all));
  if (listItem && listItem.remove) listItem.remove();
  if (window.refreshTransactions) window.refreshTransactions();
  alert("Transaction restored successfully!");
}

function permanentlyDeleteTransaction(id, listItem) {
  if (
    !confirm(
      "Are you sure you want to permanently delete this transaction? This action cannot be undone.",
    )
  ) {
    return;
  }

  const all = JSON.parse(localStorage.getItem("allTransactions")) || [];
  const idx = all.findIndex((t) => t.id === id);
  if (idx === -1) {
    if (listItem && listItem.remove) listItem.remove();
    return;
  }

  const tx = all[idx];

  // If it's a transfer that hasn't been reversed yet, refund immediately
  if (tx.type === "Transfer" && tx.status !== "Reversed") {
    let current = parseFloat(localStorage.getItem("mainBalance")) || 0;
    current = current + parseFloat(tx.amount || 0);
    localStorage.setItem("mainBalance", current.toFixed(2));
    const balanceValueEl = document.getElementById("balanceValue");
    if (balanceValueEl) {
      balanceValueEl.textContent = `£${current.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
  }

  all.splice(idx, 1);
  localStorage.setItem("allTransactions", JSON.stringify(all));

  if (listItem && listItem.remove) listItem.remove();
  if (window.refreshTransactions) window.refreshTransactions();
  alert("Transaction permanently deleted!");
}

// expose functions globally
window.restoreTransaction = restoreTransaction;
window.permanentlyDeleteTransaction = permanentlyDeleteTransaction;
window.refreshTrash = refreshTrash;

// initial load
refreshTrash();

// listen for external changes to refresh
window.addEventListener("storage", (e) => {
  if (e.key === "allTransactions" || e.key === "_lastBalanceUpdate")
    refreshTrash();
});
