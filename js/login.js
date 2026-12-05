// Login page: checks if the name and password match a saved account

const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("loginError");
const usernameInput = document.getElementById("Username");
const passwordInput = document.getElementById("Password");

loginForm.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading

  // Remove the previous error highlight
  usernameInput.classList.remove("input-error");
  passwordInput.classList.remove("input-error");

  // Get what the user typed
  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  // Get the saved accounts
  const users = JSON.parse(localStorage.getItem("users")) || [];

  //Search for username regardless of uppercase or lowercase letters
  const savedUser = users.find(
    user => user.username.toLowerCase() === username.toLowerCase()
  );

  /* Validation */
  
  if (username === "" || password === "") {
    loginError.textContent = "Fill in all fields";
    usernameInput.classList.add("input-error");
    passwordInput.classList.add("input-error");
  } else if (!savedUser) {
    loginError.textContent = "Account not found";
    usernameInput.classList.add("input-error");
    passwordInput.classList.add("input-error");
  } else if (savedUser.password !== password) {
    // Username found, but the password doesn't match
    loginError.textContent = "Wrong password";
    passwordInput.classList.add("input-error");
  } else {
    loginError.textContent = "Login successful";

    // Remember who logged in
    sessionStorage.setItem("currentUser", savedUser.id);

    // Integration: go to the dashboard after a successful login
    window.location.href = "dashboard.html";
  }
});