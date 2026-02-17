// cards.js

const cardForm = document.getElementById("cardForm");
const cardPaymentForm = document.getElementById("cardPaymentForm");
const cardsList = document.getElementById("cardsList");

// Card payment functionality
cardPaymentForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const merchant = document.getElementById("merchant").value;
  const amount = parseFloat(document.getElementById("cardPaymentAmount").value);

  if (isNaN(amount) || amount <= 0) {
    alert("Please enter a valid amount.");
    return;
  }

  // Get current balance from localStorage
  let currentBalance = parseFloat(localStorage.getItem("mainBalance")) || 38000000;

  if (amount > currentBalance) {
    alert("Insufficient balance for this transaction!");
    return;
  }

  // Deduct from balance
  const newBalance = currentBalance - amount;
  localStorage.setItem("mainBalance", newBalance.toFixed(2));

  // Create transaction object
  const cardPayment = {
    merchant: merchant,
    amount: amount.toFixed(2),
    status: "Successful",
    time: new Date().toLocaleString(),
    type: "Card Payment",
  };

  // Add to card transactions
  addCardPayment(cardPayment);

  // Save to all transactions history
  let allTransactions = JSON.parse(localStorage.getItem("allTransactions")) || [];
  const cid = Date.now();
  allTransactions.unshift({
    id: cid,
    title: `Card Payment - ${merchant}`,
    amount: amount.toFixed(2),
    status: "Successful",
    type: "Card Payment",
    time: new Date().toLocaleString(),
    meta: {
      merchant: merchant,
    },
  });
  localStorage.setItem("allTransactions", JSON.stringify(allTransactions));

  // Clear form
  document.getElementById("merchant").value = "";
  document.getElementById("cardPaymentAmount").value = "";

  alert(`Payment of £${amount.toFixed(2)} processed successfully! New balance: £${newBalance.toFixed(2)}`);

  // Update dashboard balance if on dashboard
  const balanceValue = document.getElementById("balanceValue");
  if (balanceValue) {
    balanceValue.textContent = `£${newBalance.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
});

// Card request form
cardForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const cardType = document.getElementById("cardType").value;
  const cardDesign = document.getElementById("cardDesign").value;

  const typeLabel =
    cardType === "debit" ? "Debit Card" : "Credit Card";
  const designLabel =
    cardDesign === "classic"
      ? "Gold"
      : cardDesign === "premium"
        ? "Platinum"
        : "Titanium";

  const card = {
    type: typeLabel,
    design: designLabel,
    status: "Requested",
    time: new Date().toLocaleString(),
  };

  addCard(card);

  document.getElementById("cardType").value = "";
  document.getElementById("cardDesign").value = "";
  alert("Card request submitted! You will receive it within 5-7 business days.");
});

function addCardPayment(payment) {
  const li = document.createElement("li");

  li.innerHTML = `
    <div class="history-amount">
      <div class="transaction-info">
        <p class="transaction-title">💳 ${payment.merchant}</p>
        <div class="amount">
          <span class="amount-value">£${payment.amount}</span>
          <span class="success">${payment.status}</span>
        </div>
      </div>
    </div>
  `;

  cardsList.prepend(li);
}

function addCard(card) {
  const li = document.createElement("li");

  li.innerHTML = `
    <div class="history-amount">
      <div class="transaction-info">
        <p class="transaction-title">${card.design} ${card.type} 💳</p>
        <div class="amount">
          <span class="amount-value">Requested</span>
          <span class="pending">${card.status}</span>
        </div>
      </div>
    </div>
  `;

  cardsList.prepend(li);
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
