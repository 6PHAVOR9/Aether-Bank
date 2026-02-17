// Payment access control script
function checkPaymentAccess() {
  const isPaid = localStorage.getItem("isPaid") === "true";

  if (!isPaid) {
    window.location.href = "payment.html";
    return false;
  }
  return true;
}

// Check access on page load
window.addEventListener("load", () => {
  checkPaymentAccess();
});
