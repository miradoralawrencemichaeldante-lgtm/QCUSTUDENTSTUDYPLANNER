// main.js
// Shared on every page except login and register (they keep their own design).
// It does three things:
//   1. sends logged-out visitors away from pages that need an account
//   2. builds the same header / navigation bar on each page
//   3. handles logout and the phone menu button
// Load data.js BEFORE this file (it provides getCurrentUser and logoutUser).

// The main pages of the system (About the Team will be added when its page is ready)
const NAV_LINKS = [
  { text: "Home", file: "index.html" },
  { text: "Dashboard", file: "dashboard.html" },
  { text: "Subjects", file: "subjects.html" },
  { text: "Contact", file: "contact.html" }
];

// The name of this page, like "dashboard.html"
function getCurrentPage() {
  let file = window.location.pathname.split("/").pop();
  if (file === "") {
    file = "index.html";
  }
  return file;
}

// Pages that belong to a signed-in user have data-protected="true" on <body>
function checkLogin() {
  const needsLogin = document.body.getAttribute("data-protected") === "true";

  if (needsLogin && getCurrentUser() === null) {
    window.location.replace("login.html");
  }
}

// Make typed text safe to show on the page
function cleanName(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Build the header and put it at the top of the page
function buildHeader() {
  const user = getCurrentUser();
  const page = getCurrentPage();

  // links. subject.html and task.html belong to the Subjects section
  let links = "";
  for (let i = 0; i < NAV_LINKS.length; i++) {
    const link = NAV_LINKS[i];
    let active = page === link.file;
    if (link.file === "subjects.html" && (page === "subject.html" || page === "task.html")) {
      active = true;
    }

    links = links + "<a href='" + link.file + "'";
    if (active) {
      links = links + " class='active' aria-current='page'";
    }
    links = links + ">" + link.text + "</a>";
  }

  // right side: username + logout, or login/register links
  let account = "";
  if (user !== null) {
    account = "<span class='user-name'>" + cleanName(user.username) + "</span>" +
      "<button type='button' id='logoutBtn' class='logout-btn'>Log out</button>";
  } else {
    account = "<a href='login.html'>Log in</a><a href='register.html'>Register</a>";
  }

  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML =
    "<div class='header-inner'>" +
      "<a class='brand' href='index.html'>" +
        "<img src='images/qculogo.png' alt='Quezon City University logo'>" +
        "<span>Student Study Planner</span>" +
      "</a>" +
      "<button type='button' id='navToggle' class='nav-toggle' aria-controls='siteNav' aria-expanded='false'>Menu</button>" +
      "<nav class='site-nav' id='siteNav' aria-label='Main navigation'>" +
        links +
        "<div class='user-box'>" + account + "</div>" +
      "</nav>" +
    "</div>";

  document.body.insertBefore(header, document.body.firstChild);
}

// Add a footer on pages that do not have one
function buildFooter() {
  if (document.querySelector("footer") !== null) {
    return;
  }
  const footer = document.createElement("footer");
  footer.innerHTML = "<p>&copy; 2026 Student Study Planner | WS101 Web Systems Project | Quezon City University</p>";
  document.body.appendChild(footer);
}

// Logout button and phone menu button
function connectHeaderButtons() {
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn !== null) {
    logoutBtn.addEventListener("click", function () {
      logoutUser();                          // clears the session (data.js)
      window.location.href = "login.html";
    });
  }

  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("siteNav");
  toggle.addEventListener("click", function () {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });
}

// Home page: show some parts only to guests and others only to signed-in users
function showByLoginState() {
  const loggedIn = getCurrentUser() !== null;
  const guestParts = document.querySelectorAll(".guest-only");
  const userParts = document.querySelectorAll(".user-only");

  for (let i = 0; i < guestParts.length; i++) {
    guestParts[i].hidden = loggedIn;
  }
  for (let i = 0; i < userParts.length; i++) {
    userParts[i].hidden = !loggedIn;
  }
}

checkLogin();
buildHeader();
buildFooter();
connectHeaderButtons();
showByLoginState();
