// welcome.js
const form = document.getElementById("welcomeForm");

// Make "Create an account" link interactive
const createAccountLink = document.querySelector('a[href="register.html"]');
if (createAccountLink) {
  createAccountLink.addEventListener("click", (e) => {
    console.log("Create account link clicked"); // Debug log
    // Link already works with href, but add smooth transition
    e.preventDefault();
    window.location.href = "register.html";
  });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!email.toLowerCase().endsWith("@gmail.com")) {
    alert("Please enter a valid Gmail address (example@gmail.com).");
    return;
  }

  if (!password || password.length < 1) {
    alert("Please enter a password.");
    return;
  }

  // Strict demo-only authentication: only accept the specified demo credentials
  if (email === "davidammons@gmail.com" && password === "123456") {
    const user = {
      id: Date.now(),
      firstName: "David",
      lastName: "Ammons",
      phone: "",
      email,
      dob: "",
      postal: "",
      created: new Date().toISOString(),
    };
    const users = JSON.parse(localStorage.getItem("users")) || [];
    if (!users.find((u) => u.email === email)) {
      users.push({ ...user, password });
      localStorage.setItem("users", JSON.stringify(users));
    }
    localStorage.setItem("userData", JSON.stringify(user));
    localStorage.setItem("userEmail", email);
    localStorage.setItem("isLoggedIn", "true");
    window.location.href = "dashboard.html";
    return;
  }

  alert("Incorrect email or password.");
});
