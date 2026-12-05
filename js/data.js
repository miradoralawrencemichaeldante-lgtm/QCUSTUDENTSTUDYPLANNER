// data.js (originally storage.js)
// Functions used by ALL pages.
// subjects and tasks are saved per user, using the logged-in user ID
// (example keys: subjects_USER001 and tasks_USER001), so users never see each other's data.
// localStorage can only save text, so we save our data as plain text:
//   - fields of one record are separated by  |
//   - records are separated by               ~
// (tasks also save a priority at the end: ...|Pending|Medium)
// Example subjects text:  "101|Math|1700000000000~102|Science|1700000005000"

// ---------------------------------------------------------
// USER ACCOUNTS AND SESSION 
// ---------------------------------------------------------

// All registered accounts
function getAllUsers() {
  try {
    const users = JSON.parse(localStorage.getItem("users"));
    return Array.isArray(users) ? users : [];
  } catch (error) {
    return [];
  }
}

// The user ID saved by the login page for this browser tab
function getCurrentUserId() {
  return sessionStorage.getItem("currentUser");
}

// The full account (id, username, email) of the logged-in user, or null
function getCurrentUser() {
  const id = getCurrentUserId();
  const users = getAllUsers();

  for (let i = 0; i < users.length; i++) {
    if (users[i].id === id) {
      return users[i];
    }
  }
  return null;
}

// Log out: clear the session
function logoutUser() {
  sessionStorage.removeItem("currentUser");
}

// The localStorage keys of the logged-in user's own data
function subjectsKey() {
  return "subjects_" + getCurrentUserId();
}

function tasksKey() {
  return "tasks_" + getCurrentUserId();
}

// ---------------------------------------------------------
// SUBJECTS
// ---------------------------------------------------------

// Read the saved text and turn it into a list of subjects
function getSubjects() {
  const subjects = [];
  const text = localStorage.getItem(subjectsKey());

  // nothing saved yet
  if (text === null || text === "") {
    return subjects;
  }

  const records = text.split("~");
  for (let i = 0; i < records.length; i++) {
    const parts = records[i].split("|");

    const subject = {
      id: parts[0],
      name: parts[1],
      createdAt: Number(parts[2])
    };
    subjects.push(subject);
  }

  return subjects;
}

// Turn the list of subjects into text and save it
function saveSubjects(subjects) {
  let text = "";

  for (let i = 0; i < subjects.length; i++) {
    if (i > 0) {
      text = text + "~";
    }
    text = text + subjects[i].id + "|" + subjects[i].name + "|" + subjects[i].createdAt;
  }

  localStorage.setItem(subjectsKey(), text);
}

// Find one subject using its id (returns null if not found)
function findSubject(id) {
  const subjects = getSubjects();

  for (let i = 0; i < subjects.length; i++) {
    if (subjects[i].id === id) {
      return subjects[i];
    }
  }
  return null;
}

// ---------------------------------------------------------
// TASKS
// ---------------------------------------------------------

// Read the saved text and turn it into a list (array) of tasks
function getTasks() {
  const tasks = [];
  const text = localStorage.getItem(tasksKey());

  // nothing saved yet
  if (text === null || text === "") {
    return tasks;
  }

  const records = text.split("~");
  for (let i = 0; i < records.length; i++) {
    const parts = records[i].split("|");

    const task = {
      id: parts[0],
      subjectId: parts[1],
      title: parts[2],
      description: parts[3],
      deadline: parts[4],
      status: parts[5],
      priority: parts[6] || "Medium"
    };
    tasks.push(task);
  }

  return tasks;
}

// Turn the list of tasks into text and save it
function saveTasks(tasks) {
  let text = "";

  for (let i = 0; i < tasks.length; i++) {
    if (i > 0) {
      text = text + "~";
    }
    text = text + tasks[i].id + "|" + tasks[i].subjectId + "|" + tasks[i].title + "|" +
      tasks[i].description + "|" + tasks[i].deadline + "|" + tasks[i].status + "|" + tasks[i].priority;
  }

  localStorage.setItem(tasksKey(), text);
}

// Find one task using its id (returns null if not found)
function findTask(id) {
  const tasks = getTasks();

  for (let i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) {
      return tasks[i];
    }
  }
  return null;
}

// Switch a task between Pending and Completed, then save
function toggleTaskStatus(id) {
  const tasks = getTasks();

  for (let i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) {
      if (tasks[i].status === "Pending") {
        tasks[i].status = "Completed";
      } else {
        tasks[i].status = "Pending";
      }
    }
  }

  saveTasks(tasks);
}

// ---------------------------------------------------------
// SMALL HELPERS
// ---------------------------------------------------------

// Make a new id from the current time plus a random number
function newId() {
  return Date.now().toString() + Math.floor(Math.random() * 1000);
}

// Get the id from the page link, like subject.html?id=123
function getUrlId() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

// Remove the | and ~ symbols from typed text,
// because we use them to separate our saved data
function removeSeparators(text) {
  return text.replace(/[|~]/g, " ");
}

// Make typed text safe to show on the page (so <b> shows as text)
function clean(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Check the deadline of a task. Returns "OVERDUE", "DUE SOON", or "" (nothing)
function getWarning(task) {
  // finished tasks don't need a warning
  if (task.status === "Completed") {
    return "";
  }

  // today's date at midnight
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // the deadline date at midnight
  const deadline = new Date(task.deadline + "T00:00:00");

  // how many days are left (negative means already late)
  const daysLeft = Math.round((deadline - today) / 86400000);

  if (daysLeft < 0) {
    return "OVERDUE";
  }
  if (daysLeft <= 3) {
    return "DUE SOON";
  }
  return "";
}
