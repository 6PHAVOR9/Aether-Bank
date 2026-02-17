// =================== LOGIN PAGE ===================
// Check if login form exists (this code only runs on login page)
const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const savedEmailsContainer = document.getElementById("savedEmails");

// Save Gmail addresses functionality
window.saveGmailAddress = function (email) {
  const savedEmails =
    JSON.parse(localStorage.getItem("savedGmailAddresses")) || [];

  // Remove if already exists, then add to end (most recent first)
  const filteredEmails = savedEmails.filter((e) => e !== email);
  filteredEmails.unshift(email);

  // Keep only last 5 emails
  const limitedEmails = filteredEmails.slice(0, 5);

  localStorage.setItem("savedGmailAddresses", JSON.stringify(limitedEmails));
};

// Display saved Gmail addresses
window.displaySavedEmails = function () {
  const savedEmails =
    JSON.parse(localStorage.getItem("savedGmailAddresses")) || [];

  if (savedEmails.length === 0) {
    savedEmailsContainer.innerHTML = "";
    return;
  }

  const dropdown = document.createElement("div");
  dropdown.className = "email-dropdown";

  savedEmails.forEach((email) => {
    const item = document.createElement("div");
    item.className = "email-item";
    item.textContent = email;
    item.addEventListener("click", () => {
      emailInput.value = email;
      dropdown.remove();
    });
    dropdown.appendChild(item);
  });

  // Add clear option
  const clearItem = document.createElement("div");
  clearItem.className = "clear-emails";
  clearItem.textContent = "Clear All";
  clearItem.addEventListener("click", () => {
    localStorage.removeItem("savedGmailAddresses");
    dropdown.remove();
    window.displaySavedEmails();
  });
  dropdown.appendChild(clearItem);

  savedEmailsContainer.innerHTML = "";
  savedEmailsContainer.appendChild(dropdown);
};

// Show/hide dropdown on email input focus/blur
emailInput.addEventListener("focus", () => {
  window.displaySavedEmails();
});

document.addEventListener("click", (e) => {
  if (!savedEmailsContainer.contains(e.target)) {
    const dropdown = savedEmailsContainer.querySelector(".email-dropdown");
    if (dropdown) dropdown.remove();
  }
});

if (loginForm) {
  // Toggle password visibility
  window.togglePassword = function () {
    const pw = document.getElementById("password");
    pw.type = pw.type === "password" ? "text" : "password";
  };

  // Login form submit
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    // Validate Gmail address
    if (!email.toLowerCase().endsWith("@gmail.com")) {
      alert("Please enter a valid Gmail address (example@gmail.com).");
      return;
    }

    // Validate password
    if (!password || password.length < 1) {
      alert("Please enter a password.");
      return;
    }

    // Check for specific credentials
    if (email === "davidammons1@gmail.com" && password === "123456") {
      // Save Gmail address for future logins
      window.saveGmailAddress(email);

      // Create comprehensive user data
      const user = {
        id: Date.now(),
        firstName: "David",
        lastName: "Ammons",
        email: email,
        phone: "",
        dob: "",
        postal: "",
        accountNumber: Math.floor(Math.random() * 900000000000) + 100000000000, // Generate 12-digit account number
        accountType: "Standard",
        balance: 38000000,
        currency: "GBP",
        status: "Active",
        created: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        preferences: {
          notifications: true,
          twoFactor: false,
          darkMode: true,
        },
      };

      // Store user data in localStorage
      localStorage.setItem("userData", JSON.stringify(user));
      localStorage.setItem("userEmail", email);
      localStorage.setItem("isLoggedIn", "true");

      // Redirect to dashboard
      window.location.href = "dashboard.html";
      return;
    }

    // Check if user exists in registered users
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const existingUser = users.find(
      (u) => u.email === email && u.password === password,
    );

    if (existingUser) {
      // Save Gmail address for future logins
      window.saveGmailAddress(email);

      // Store user data in localStorage
      localStorage.setItem("userData", JSON.stringify(existingUser));
      localStorage.setItem("userEmail", email);
      localStorage.setItem("isLoggedIn", "true");

      // Redirect to dashboard
      window.location.href = "dashboard.html";
      return;
    }

    // If credentials don't match, show create account message
    alert("User doesn't exist. Please create a new account.");
  });
}

// =================== DASHBOARD PAGE ===================
const balanceValue = document.getElementById("balanceValue");
const balanceToggle = document.getElementById("balanceToggle");
const darkModeToggle = document.getElementById("darkModeToggle");

// Check if user is logged in
function checkLoginStatus() {
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  if (!isLoggedIn || isLoggedIn !== "true") {
    window.location.href = "index.html";
    return false;
  }
  return true;
}

// Load user data and update dashboard
function loadUserData() {
  const userData = localStorage.getItem("userData");
  if (userData) {
    const user = JSON.parse(userData);
    const userNameElement = document.querySelector(".user-name");
    const avatarElement = document.querySelector(".avatar");
    const headerLeft = document.querySelector(".header-left");

    if (userNameElement) {
      userNameElement.textContent = `${user.firstName} ${user.lastName}`;
    }

    if (avatarElement) {
      avatarElement.textContent = `${user.firstName.charAt(0).toUpperCase()}${user.lastName.charAt(0).toUpperCase()}`;
    }

    // Add account info to header
    if (headerLeft && !document.querySelector(".account-info")) {
      const accountInfo = document.createElement("div");
      accountInfo.className = "account-info";
      accountInfo.innerHTML = `
        <p style="margin: 0; font-size: 12px; color: #b0b0d0;">Account: ${user.accountNumber}</p>
        <p style="margin: 0; font-size: 12px; color: #b0b0d0;">Type: ${user.accountType}</p>
      `;
      headerLeft.appendChild(accountInfo);
    }

    // Set user balance if it exists (for new registered users)
    if (user.balance !== undefined && !localStorage.getItem("mainBalance")) {
      localStorage.setItem("mainBalance", user.balance.toString());
    }
  }
}

// Reset balance to original amount
window.resetBalance = function () {
  localStorage.setItem("mainBalance", "38000000");
  const balanceValueEl = document.getElementById("balanceValue");
  if (balanceValueEl) {
    balanceValueEl.textContent = "£38,000,000";
  }
  console.log("Balance reset to £38,000,000");
};

// Delete latest two outgoing pending transfers
window.deleteLatestPendingTransfers = function () {
  const allTransactions =
    JSON.parse(localStorage.getItem("allTransactions")) || [];
  const pendingTransfers = allTransactions.filter(
    (tx) =>
      tx.type === "Transfer" &&
      tx.status === "Pending" &&
      tx.title &&
      tx.title.includes("Transfer To"),
  );

  // Sort by ID (most recent first) and get latest two
  const latestTwo = pendingTransfers
    .sort((a, b) => (b.id || 0) - (a.id || 0))
    .slice(0, 2);

  let deletedCount = 0;
  latestTwo.forEach((transfer) => {
    // Mark as trashed (soft delete)
    const index = allTransactions.findIndex((tx) => tx.id === transfer.id);
    if (index !== -1) {
      allTransactions[index].trashed = true;
      deletedCount++;

      // Refund the amount to balance
      const amount = parseFloat(transfer.amount) || 0;
      let currentBalance =
        parseFloat(localStorage.getItem("mainBalance")) || 38000000;
      currentBalance += amount;
      localStorage.setItem("mainBalance", currentBalance.toFixed(2));
    }
  });

  // Save updated transactions
  localStorage.setItem("allTransactions", JSON.stringify(allTransactions));

  // Update balance display
  const balanceValueEl = document.getElementById("balanceValue");
  if (balanceValueEl) {
    const currentBalance =
      parseFloat(localStorage.getItem("mainBalance")) || 38000000;
    balanceValueEl.textContent = `£${currentBalance.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  console.log(
    `Deleted ${deletedCount} pending transfers and refunded amounts to balance`,
  );

  // Refresh transactions if function exists
  if (window.refreshTransactions) {
    window.refreshTransactions();
  }

  return deletedCount;
};

// Delete all non-successful transactions from history
window.deleteNonSuccessfulTransactions = function () {
  const allTransactions =
    JSON.parse(localStorage.getItem("allTransactions")) || [];

  // Filter out all non-successful transactions, specifically 'Pending' and 'Reversed'
  const successfulOnly = allTransactions.filter(
    (tx) =>
      tx.status === "Successful" ||
      (tx.status && tx.status.toLowerCase().includes("successful")),
  );

  // Additionally, filter out 'Pending' and 'Reversed' transactions explicitly
  const filteredTransactions = successfulOnly.filter(
    (tx) => tx.status !== "Pending" && tx.status !== "Reversed",
  );

  // Update localStorage with only successful transactions
  localStorage.setItem("allTransactions", JSON.stringify(filteredTransactions));

  const deletedCount = allTransactions.length - filteredTransactions.length;
  console.log(
    `Deleted ${deletedCount} non-successful transactions from history`,
  );

  // Refresh transactions if function exists
  if (window.refreshTransactions) {
    window.refreshTransactions();
  }

  return deletedCount;
};

// Execute both operations
window.performReset = function () {
  window.resetBalance();
  const deleted = window.deleteLatestPendingTransfers();
  alert(
    `Balance reset to £38,000,000 and ${deleted} pending transfers deleted.`,
  );
};

// Clean all transactions - keep only successful ones
window.cleanTransactionHistory = function () {
  const deleted = window.deleteNonSuccessfulTransactions();
  alert(
    `Cleaned transaction history. Removed ${deleted} non-successful transactions.`,
  );
};

// Logout functionality
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    // Clear all user session data
    localStorage.removeItem("userData");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("isLoggedIn");

    // Redirect to login page
    window.location.href = "index.html";
  });
}

// Initialize dashboard
if (
  window.location.pathname.includes("dashboard.html") ||
  window.location.href.includes("dashboard.html")
) {
  if (checkLoginStatus()) {
    loadUserData();
  }
}

// Dark / Light mode toggle (runs on page load)
if (darkModeToggle) {
  console.log("Dark mode toggle found:", darkModeToggle); // Debug log
  // Load saved theme preference
  const savedTheme = localStorage.getItem("themeMode") || "dark";
  if (savedTheme === "light") {
    document.body.classList.add("light-mode");
    darkModeToggle.textContent = "☀️";
  }

  darkModeToggle.addEventListener("click", () => {
    console.log("Dark mode toggle clicked"); // Debug log
    document.body.classList.toggle("light-mode");
    const isLightMode = document.body.classList.contains("light-mode");
    darkModeToggle.textContent = isLightMode ? "☀️" : "🌙";
    localStorage.setItem("themeMode", isLightMode ? "light" : "dark");
  });
} else {
  console.log("Dark mode toggle not found!"); // Debug log
}

// Initialize dashboard balance from localStorage
if (balanceValue) {
  const stored = localStorage.getItem("mainBalance");
  const initial = stored ? parseFloat(stored) : 38000000;
  balanceValue.textContent = `£${initial.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Only run if dashboard exists
if (balanceValue && balanceToggle) {
  console.log("Balance toggle found:", balanceToggle); // Debug log
  // Balance toggle (hide/show)
  let balanceHidden = false;
  balanceToggle.addEventListener("click", () => {
    console.log("Balance toggle clicked"); // Debug log
    if (!balanceHidden) {
      balanceValue.textContent = "*****"; // hide balance
      balanceToggle.textContent = "🙈"; // slashed/hidden eye
      balanceHidden = true;
    } else {
      const stored = localStorage.getItem("mainBalance");
      const showVal = stored ? parseFloat(stored) : 38000000;
      balanceValue.textContent = `£${showVal.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      balanceToggle.textContent = "👁️ Show"; // show eye
      balanceHidden = false;
    }
  });
} else {
  console.log("Balance toggle not found!"); // Debug log
}

// Dashboard button functionality - ensure all buttons work as indicated
const dashboardButtons = document.querySelectorAll(".action-btn");
console.log("Dashboard buttons found:", dashboardButtons.length); // Debug log

dashboardButtons.forEach((btn) => {
  // Add click listener to ensure functionality
  btn.addEventListener("click", (e) => {
    const buttonText = btn.textContent.trim();
    console.log("Button clicked:", buttonText); // Debug log

    // Let inline onclick handle navigation, but add fallback
    switch (buttonText) {
      case "Transfer":
        if (!btn.onclick) window.location.href = "transfer.html";
        break;
      case "Deposit":
        if (!btn.onclick) window.location.href = "deposit.html";
        break;
      case "Withdraw":
        if (!btn.onclick) window.location.href = "withdraw.html";
        break;
      case "Cards":
        if (!btn.onclick) window.location.href = "cards.html";
        break;
      case "History":
        if (!btn.onclick) window.location.href = "transactions.html";
        break;
      case "Settings":
        if (!btn.onclick) window.location.href = "profile.html";
        break;
      default:
        console.log("Unknown button action:", buttonText);
    }
  });
});
