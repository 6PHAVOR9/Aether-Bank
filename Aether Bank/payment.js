// payment.js

let lastAttemptedPage = localStorage.getItem("lastAttemptedPage") || "dashboard.html";
// Subscription price (GBP per month)
const SUBSCRIPTION_PRICE = 20.0;
// persist price for other pages if needed
localStorage.setItem("subscriptionPrice", SUBSCRIPTION_PRICE.toFixed(2));

function processPayment() {
  // Simulate payment processing
  const btn = event.target;
  const originalText = btn.textContent;

  btn.textContent = "Processing...";
  btn.disabled = true;

  // Simulate payment delay
  setTimeout(() => {
    // Mark as paid in localStorage
    localStorage.setItem("isPaid", "true");
    // record the payment amount and date
    localStorage.setItem("lastPaymentAmount", SUBSCRIPTION_PRICE.toFixed(2));
    localStorage.setItem("paymentDate", new Date().toLocaleString());

    // Deduct subscription from main balance if available
    let current = parseFloat(localStorage.getItem("mainBalance")) || 0;
    current = Math.max(0, current - SUBSCRIPTION_PRICE);
    localStorage.setItem("mainBalance", current.toFixed(2));
    // notify other pages to refresh displays
    if (window.refreshTransactions) window.refreshTransactions();
    // also trigger storage event for other windows
    localStorage.setItem("_lastBalanceUpdate", Date.now().toString());

    // Show success message
    btn.textContent = "Payment Successful! ✓";
    btn.style.background = "linear-gradient(135deg, #00ff66, #00cc55)";

    // Redirect to the requested page
    setTimeout(() => {
      window.location.href = lastAttemptedPage;
    }, 1500);
  }, 2000);
}

// Capture the page user tried to access
function captureAttemptedPage(page) {
  if (!localStorage.getItem("isPaid")) {
    localStorage.setItem("lastAttemptedPage", page);
  }
}
