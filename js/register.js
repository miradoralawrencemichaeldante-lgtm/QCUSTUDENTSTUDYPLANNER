/*
 * register.js - registration logic
 * Tasks: form validation, duplicate-username check, unique User IDs,
 * account creation + localStorage, error/success messages, redirect to Login.
 *
 * Change the IDs in CONFIG if the form HTML uses different ones.
 */

const CONFIG = {
  formId: "registerForm",
  fields: {
    username: "username",
    email: "email",
    password: "password",
    confirmPassword: "confirmPassword",
  },
  storageKey: "users", // localStorage key holding an array of user objects
  loginPage: "login.html",
  redirectDelayMs: 1500,
};

const KEEP_SPACES = ["password", "confirmPassword"]; // do not trim these
const $ = (id) => document.getElementById(id);

/* ---------- localStorage helpers ---------- */
function getUsers() {
  try {
    const users = JSON.parse(localStorage.getItem(CONFIG.storageKey));
    return Array.isArray(users) ? users : [];
  } catch {
    return []; // empty or corrupted data
  }
}

/* ---------- Task: Check for existing usernames ---------- */
function usernameExists(username) {
  const name = username.trim().toLowerCase();
  return getUsers().some((user) => user.username.toLowerCase() === name);
}

/* ---------- Task: Generate unique User IDs ---------- */
function generateUserId(users) {
  // Integration: IDs now look like USER001, USER002, ... (still unique)
  let number = users.length + 1;
  let id;
  do {
    id = "USER" + String(number).padStart(3, "0");
    number++;
  } while (users.some((user) => user.id === id)); // make sure it is not taken
  return id;
}

/* ---------- Task: Implement form validation ---------- */
function validateForm({ username, email, password, confirmPassword }) {
  const errors = {};

  if (!username) errors.username = "Enter a username.";
  else if (!/^[A-Za-z0-9_]{3,20}$/.test(username))
    errors.username = "Use 3 to 20 letters, numbers, or underscores.";

  if (!email) errors.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Enter a valid email address, like name@example.com.";

  if (!password) errors.password = "Enter a password.";
  else if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password))
    errors.password = "Use at least 8 characters, including a letter and a number.";

  if (!confirmPassword) errors.confirmPassword = "Re-enter your password.";
  else if (password !== confirmPassword)
    errors.confirmPassword = "Passwords do not match.";

  return errors;
}

/* ---------- Task: Display error messages and success confirmation ---------- */
function showError(input, message) {
  let el = $(input.id + "Error");
  if (!el) {
    el = document.createElement("span");
    el.id = input.id + "Error";
    el.className = "error-message";
    input.insertAdjacentElement("afterend", el);
  }
  el.textContent = message;
  input.classList.add("input-error");
  input.setAttribute("aria-invalid", "true");
}

function clearError(input) {
  const el = $(input.id + "Error");
  if (el) el.textContent = "";
  input.classList.remove("input-error");
  input.removeAttribute("aria-invalid");
}

function showFormMessage(form, message, type) {
  let el = $("formMessage");
  if (!el) {
    el = document.createElement("div");
    el.id = "formMessage";
    el.setAttribute("role", "status");
    form.prepend(el);
  }
  el.className = "form-message " + type; // type: "success" or "error"
  el.textContent = message;
}

/* ---------- Task: Handle account creation and localStorage ---------- */
function createAccount(values) {
  const users = getUsers();
  users.push({
    id: generateUserId(users),
    username: values.username,
    email: values.email,
    password: values.password, // plain text: acceptable for a class project only
    createdAt: new Date().toISOString(),
  });
  localStorage.setItem(CONFIG.storageKey, JSON.stringify(users));
}

/* ---------- Task: Redirect users to the Login page ---------- */
function redirectToLogin() {
  setTimeout(() => {
    window.location.href = CONFIG.loginPage;
  }, CONFIG.redirectDelayMs);
}

/* ---------- Wire everything to the form ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const form = $(CONFIG.formId);
  if (!form) return console.error("Form not found: #" + CONFIG.formId);

  const missing = Object.values(CONFIG.fields).filter((id) => !$(id));
  if (missing.length) return console.error("Missing fields: " + missing.join(", "));

  const inputs = {};
  Object.entries(CONFIG.fields).forEach(([key, id]) => (inputs[key] = $(id)));

  // Clear a field's error as soon as the user edits it
  Object.values(inputs).forEach((input) =>
    input.addEventListener("input", () => clearError(input))
  );

  // Check for a taken username when the user leaves the field
  inputs.username.addEventListener("blur", () => {
    const name = inputs.username.value.trim();
    if (name && usernameExists(name))
      showError(inputs.username, "That username is taken. Choose a different one.");
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const values = {};
    Object.keys(inputs).forEach((key) => {
      const raw = inputs[key].value;
      values[key] = KEEP_SPACES.includes(key) ? raw : raw.trim();
    });

    Object.values(inputs).forEach(clearError);
    const errors = validateForm(values);
    if (!errors.username && usernameExists(values.username))
      errors.username = "That username is taken. Choose a different one.";

    const invalid = Object.keys(inputs).filter((key) => errors[key]);
    if (invalid.length) {
      invalid.forEach((key) => showError(inputs[key], errors[key]));
      showFormMessage(form, "Fix the highlighted fields and try again.", "error");
      inputs[invalid[0]].focus();
      return;
    }

    try {
      createAccount(values);
    } catch {
      showFormMessage(form, "The account could not be saved. Turn on browser storage and try again.", "error");
      return;
    }

    form.reset();
    showFormMessage(form, "Account created. Redirecting to the login page.", "success");
    const button = form.querySelector('[type="submit"]');
    if (button) button.disabled = true; // stop double submits during the redirect
    redirectToLogin();
  });
});
