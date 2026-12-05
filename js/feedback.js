// Get form and elements
const feedbackForm = document.getElementById("feedbackForm");
const clearBtn = document.getElementById("clearBtn");
const confirmationBox = document.getElementById("confirmationBox");
const feedbackList = document.getElementById("feedbackList");

// Input fields
const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const categoryInput = document.getElementById("category");
const messageInput = document.getElementById("message");

// Error display elements
const nameError = document.getElementById("nameError");
const emailError = document.getElementById("emailError");
const phoneError = document.getElementById("phoneError");
const categoryError = document.getElementById("categoryError");
const messageError = document.getElementById("messageError");

const STORAGE_KEY = "studyplanner_feedback_records";

// Integration: make typed text safe to show on the page (so <b> shows as text)
function escapeHtml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// 1. Generate a unique Feedback ID (e.g., FB-2026-4821)
function generateFeedbackId() {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `FB-${year}-${randomNum}`;
}

// 2. Clear all error messages
function clearErrors() {
  nameError.textContent = "";
  emailError.textContent = "";
  phoneError.textContent = "";
  categoryError.textContent = "";
  messageError.textContent = "";
}

// 3. Clear form function (used by Clear button and after submission)
function clearForm() {
  feedbackForm.reset();
  clearErrors();
}

// 4. Validate form inputs
function validateForm() {
  clearErrors();
  let isValid = true;

  const nameVal = fullNameInput.value.trim();
  const emailVal = emailInput.value.trim();
  const phoneVal = phoneInput.value.trim();
  const categoryVal = categoryInput.value;
  const messageVal = messageInput.value.trim();

  // Name check
  if (nameVal === "") {
    nameError.textContent = "Please enter your name.";
    isValid = false;
  }

  // Email format check
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (emailVal === "") {
    emailError.textContent = "Please enter your email address.";
    isValid = false;
  } else if (!emailPattern.test(emailVal)) {
    emailError.textContent = "Please enter a valid email (e.g., name@qcu.edu.ph).";
    isValid = false;
  }

  // Philippine mobile/phone format check
  const phonePattern = /^(09|\+639)\d{9}$/;
  if (phoneVal === "") {
    phoneError.textContent = "Please enter your phone number.";
    isValid = false;
  } else if (!phonePattern.test(phoneVal)) {
    phoneError.textContent = "Enter a valid PH number (e.g., 09171234567 or +639171234567).";
    isValid = false;
  }

  // Category check
  if (categoryVal === "") {
    categoryError.textContent = "Please select a feedback category.";
    isValid = false;
  }

  // Message check
  if (messageVal === "") {
    messageError.textContent = "Please enter your message.";
    isValid = false;
  }

  return isValid;
}

// 5. Get saved records from localStorage
function getSavedFeedback() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

// 6. Save a new feedback object to localStorage
function saveFeedbackToStorage(record) {
  const records = getSavedFeedback();
  records.unshift(record);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

// 7. Display saved feedback on the page
function renderFeedbackList() {
  const records = getSavedFeedback();
  feedbackList.innerHTML = "";

  if (records.length === 0) {
    feedbackList.innerHTML = "<p>No feedback submitted yet.</p>";
    return;
  }

  records.forEach((item) => {
    const card = document.createElement("div");
    card.className = "feedback-card";
    card.innerHTML = `
      <strong>ID: ${escapeHtml(item.id)}</strong> | <span>${escapeHtml(item.category)}</span><br>
      <small>From: ${escapeHtml(item.name)} (${escapeHtml(item.email)} | ${escapeHtml(item.phone)}) &bull; ${escapeHtml(item.date)}</small>
      <p>${escapeHtml(item.message)}</p>
    `;
    feedbackList.appendChild(card);
  });
}

// Event: Form Submit
feedbackForm.addEventListener("submit", function (event) {
  event.preventDefault();

  if (!validateForm()) {
    confirmationBox.classList.add("hidden");
    return;
  }

  const newFeedback = {
    id: generateFeedbackId(),
    name: fullNameInput.value.trim(),
    email: emailInput.value.trim(),
    phone: phoneInput.value.trim(),
    category: categoryInput.value,
    message: messageInput.value.trim(),
    date: new Date().toLocaleString()
  };

  saveFeedbackToStorage(newFeedback);

  confirmationBox.innerHTML = `
    <strong>Thank you, ${escapeHtml(newFeedback.name)}!</strong><br>
    Your feedback for the Student Study Planner has been saved. Your Feedback ID is <strong>${newFeedback.id}</strong>.
  `;
  confirmationBox.classList.remove("hidden");

  clearForm();
  renderFeedbackList();
});

// Event: Clear Form Button
clearBtn.addEventListener("click", function () {
  clearForm();
  confirmationBox.classList.add("hidden");
});

// Load saved feedback when page opens
renderFeedbackList();
