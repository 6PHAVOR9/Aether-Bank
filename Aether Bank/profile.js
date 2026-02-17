// profile.js

const profileForm = document.getElementById("profileForm");
const securityForm = document.getElementById("securityForm");
const preferencesForm = document.getElementById("preferencesForm");

// Load user data from localStorage
function loadUserData() {
  const userData = JSON.parse(localStorage.getItem("userData")) || {
    email: "david.ammons@aetherbank.com",
  };

  document.getElementById("email").value = userData.email;
  document.getElementById("phone").value = userData.phone;

  const preferences = JSON.parse(localStorage.getItem("preferences")) || {
    notifications: true,
    twoFactor: true,
  };

  document.getElementById("notifications").checked = preferences.notifications;
  document.getElementById("twoFactor").checked = preferences.twoFactor;
}

// Save profile information
profileForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const userData = {
    email: document.getElementById("email").value,
    phone: document.getElementById("phone").value,
  };

  localStorage.setItem("userData", JSON.stringify(userData));
  alert("Profile updated successfully!");
});

// Change password
securityForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const oldPassword = document.getElementById("oldPassword").value;
  const newPassword = document.getElementById("newPassword").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  if (newPassword !== confirmPassword) {
    alert("Passwords do not match!");
    return;
  }

  if (newPassword.length < 8) {
    alert("Password must be at least 8 characters long!");
    return;
  }

  alert("Password changed successfully!");
  securityForm.reset();
});

// Enable real-time toggle for notifications
document.getElementById("notifications").addEventListener("change", (e) => {
  const preferences = JSON.parse(localStorage.getItem("preferences")) || {
    notifications: true,
    twoFactor: true,
  };
  preferences.notifications = e.target.checked;
  localStorage.setItem("preferences", JSON.stringify(preferences));
});

// Enable real-time toggle for two-factor authentication
document.getElementById("twoFactor").addEventListener("change", (e) => {
  const preferences = JSON.parse(localStorage.getItem("preferences")) || {
    notifications: true,
    twoFactor: true,
  };
  preferences.twoFactor = e.target.checked;
  localStorage.setItem("preferences", JSON.stringify(preferences));
});

// Save preferences (form submit)
preferencesForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const preferences = {
    notifications: document.getElementById("notifications").checked,
    twoFactor: document.getElementById("twoFactor").checked,
  };

  localStorage.setItem("preferences", JSON.stringify(preferences));
  alert("Preferences saved successfully!");
});

// Load user data on page load
loadUserData();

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
