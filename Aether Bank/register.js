// register.js
const form = document.getElementById("registerForm");
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const firstName = document.getElementById("firstName").value.trim();
  const lastName = document.getElementById("lastName").value.trim();
  const email = document.getElementById("email").value.trim();
  const dob = document.getElementById("dob").value;
  const postal = document.getElementById("postal").value.trim();
  const password = document.getElementById("password").value;
  const confirm = document.getElementById("confirmPassword").value;

  // Basic validations
  if (!firstName || !lastName) {
    alert("Please provide your full name.");
    return;
  }

  if (!email.toLowerCase().endsWith("@gmail.com")) {
    alert("Registration requires a Gmail address.");
    return;
  }

  if (!dob) {
    alert("Please provide your date of birth.");
    return;
  }

  if (!postal) {
    alert("Please provide your postal code.");
    return;
  }

  if (password.length < 4) {
    alert("Password must be at least 4 characters for demo.");
    return;
  }

  if (password !== confirm) {
    alert("Passwords do not match.");
    return;
  }

  // Check if user already exists
  const existingUsers = JSON.parse(localStorage.getItem("users")) || [];
  const existingUser = existingUsers.find((u) => u.email === email);

  if (existingUser) {
    alert("An account with this email already exists. Please login instead.");
    window.location.href = "index.html";
    return;
  }

  // Create user object
  const user = {
    id: Date.now(),
    firstName,
    lastName,
    email,
    dob,
    postal,
    accountNumber: Math.floor(Math.random() * 900000000000) + 100000000000, // Generate 12-digit account number
    balance: 0.0,
    currency: "GBP",
    created: new Date().toISOString(),
  };

  // Persist user info (for demo purposes) - allow multiple users
  const users = JSON.parse(localStorage.getItem("users")) || [];
  users.push({ ...user, password });
  localStorage.setItem("users", JSON.stringify(users));

  // Set session (auto-login)
  localStorage.setItem("userData", JSON.stringify(user));
  localStorage.setItem("userEmail", email);
  localStorage.setItem("isLoggedIn", "true");

  alert("Registration successful. Redirecting to dashboard...");
  window.location.href = "dashboard.html";
});
