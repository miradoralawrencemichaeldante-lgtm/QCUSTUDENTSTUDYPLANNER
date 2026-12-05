// ===============================
// QCU STUDENT TASK DASHBOARD
// ===============================
// Integration: this page no longer keeps its own tasks. It reads the logged-in user's
// subjects and tasks from data.js (the same data the task manager uses), so every
// change made in the task manager shows up here. Load data.js before this file.

// ---------- 1. VARIABLES ----------
var tasks = [];              // array that stores all task objects
var currentFilter = "All";   // All, Pending, or Completed

// ---------- 2. GET HTML ELEMENTS ----------
var allTasksList = document.getElementById("allTasksList");
var upcomingList = document.getElementById("upcomingList");
var overdueList = document.getElementById("overdueList");

var totalSubjects = document.getElementById("totalSubjects");
var totalTasks = document.getElementById("totalTasks");
var completedTasks = document.getElementById("completedTasks");
var pendingTasks = document.getElementById("pendingTasks");

var progressPercent = document.getElementById("progressPercent");
var progressFill = document.getElementById("progressFill");
var progressCaption = document.getElementById("progressCaption");

var filterButtons = document.querySelectorAll(".filter-btn");


// ---------- 3. DATE FUNCTIONS ----------

// Show today's date in the welcome section
function showCurrentDate() {
    var today = new Date();
    var months = ["January", "February", "March", "April", "May", "June",
                  "July", "August", "September", "October", "November", "December"];
    var days = ["Sunday", "Monday", "Tuesday", "Wednesday",
                "Thursday", "Friday", "Saturday"];

    var text = days[today.getDay()] + ", " +
               months[today.getMonth()] + " " +
               today.getDate() + ", " +
               today.getFullYear();

    document.getElementById("currentDate").innerHTML = text;
}

// Get today's date as text in the format YYYY-MM-DD
function getTodayString() {
    var today = new Date();
    var year = today.getFullYear();
    var month = today.getMonth() + 1;
    var day = today.getDate();

    if (month < 10) {
        month = "0" + month;
    }
    if (day < 10) {
        day = "0" + day;
    }

    return year + "-" + month + "-" + day;
}

// How many days from today until the due date?
// Negative = already late, 0 = due today
function getDaysLeft(dueDate) {
    var today = new Date(getTodayString());
    var due = new Date(dueDate);
    var difference = due - today;                  // in milliseconds
    return Math.round(difference / (1000 * 60 * 60 * 24));
}

// Make the date easier to read: 2026-11-25 -> Nov 25, 2026
function formatDate(dateString) {
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var parts = dateString.split("-");
    var monthName = months[Number(parts[1]) - 1];
    return monthName + " " + Number(parts[2]) + ", " + parts[0];
}


// ---------- 4. SAVE AND LOAD (localStorage) ----------

// Read the logged-in user's tasks from the task manager and keep them in the
// shape the rest of this file already uses (subject name, dueDate, completed)
function loadTasks() {
    var saved = getTasks();
    tasks = [];

    for (var i = 0; i < saved.length; i++) {
        var subjectName = "Unknown";
        var subject = findSubject(saved[i].subjectId);
        if (subject !== null) {
            subjectName = subject.name;
        }

        tasks.push({
            id: saved[i].id,
            title: saved[i].title,
            subject: subjectName,
            dueDate: saved[i].deadline,
            priority: saved[i].priority,
            completed: saved[i].status === "Completed"
        });
    }
}


// ---------- 5. HELPER: PREVENT HTML FROM BEING TYPED IN ----------

function cleanText(text) {
    text = text.replace(/&/g, "&amp;");
    text = text.replace(/</g, "&lt;");
    text = text.replace(/>/g, "&gt;");
    return text;
}

// ---------- 7. COMPLETE / DELETE ----------

function toggleComplete(id) {
    toggleTaskStatus(id);      // from data.js (same function the task manager uses)
    loadTasks();
    updateEverything();
}

function deleteTask(id) {
    var sure = confirm("Are you sure you want to delete this task?");
    if (sure === false) {
        return;
    }

    var oldTasks = getTasks();
    var newTasks = [];
    for (var i = 0; i < oldTasks.length; i++) {
        if (oldTasks[i].id !== id) {
            newTasks.push(oldTasks[i]);
        }
    }
    saveTasks(newTasks);       // from data.js
    loadTasks();
    updateEverything();
}


// ---------- 8. FILTER BUTTONS ----------

for (var i = 0; i < filterButtons.length; i++) {
    filterButtons[i].addEventListener("click", function () {
        // remove "active" from all buttons
        for (var j = 0; j < filterButtons.length; j++) {
            filterButtons[j].classList.remove("active");
        }
        // add "active" to the clicked button
        this.classList.add("active");

        currentFilter = this.getAttribute("data-filter");
        showTasks();
    });
}


// ---------- 9. SHOW THE TASK LIST ----------

function showTasks() {
    var html = "";
    var count = 0;

    for (var i = 0; i < tasks.length; i++) {
        var task = tasks[i];

        // Apply the filter
        if (currentFilter === "Pending" && task.completed === true) {
            continue;
        }
        if (currentFilter === "Completed" && task.completed === false) {
            continue;
        }

        count++;

        // Decide status text and style
        var statusText = "Pending";
        var statusClass = "pending";
        var itemClass = "task-item";
        var titleClass = "";

        if (task.completed === true) {
            statusText = "Completed";
            statusClass = "completed";
            itemClass = "task-item done";
            titleClass = "completed-title";
        } else if (getDaysLeft(task.dueDate) < 0) {
            statusText = "Overdue";
            statusClass = "overdue";
        }

        var buttonText = task.completed ? "Undo" : "Complete";

        html += '<div class="' + itemClass + '">';
        html += '  <div class="task-info">';
        html += '    <h3 class="' + titleClass + '"><a href="task.html?id=' + task.id + '">' + cleanText(task.title) + '</a></h3>';
        html += '    <p>Subject: ' + cleanText(task.subject) + ' | Due: ' + formatDate(task.dueDate) + '</p>';
        html += '    <p class="priority">Priority: ' + task.priority + '</p>';
        html += '  </div>';
        html += '  <div class="task-actions">';
        html += '    <span class="status ' + statusClass + '">' + statusText + '</span>';
        html += '    <button class="action-btn complete-btn" onclick="toggleComplete(\'' + task.id + '\')">' + buttonText + '</button>';
        html += '    <button class="action-btn delete-btn" onclick="deleteTask(\'' + task.id + '\')">Delete</button>';
        html += '  </div>';
        html += '</div>';
    }

    if (count === 0) {
        if (tasks.length === 0) {
            html = '<div class="empty">No tasks yet. Add your first academic task!</div>';
        } else {
            html = '<div class="empty">No ' + currentFilter.toLowerCase() + ' tasks to show.</div>';
        }
    }

    allTasksList.innerHTML = html;
}


// ---------- 10. STATISTICS ----------

function updateStats() {
    var total = tasks.length;
    var done = 0;
    var subjectNames = [];   // to count unique subjects

    for (var i = 0; i < tasks.length; i++) {
        if (tasks[i].completed === true) {
            done++;
        }

        // only add the subject if it is not in the list yet
        var name = tasks[i].subject.toLowerCase();
        if (subjectNames.indexOf(name) === -1) {
            subjectNames.push(name);
        }
    }

    var pending = total - done;

    totalSubjects.innerHTML = getSubjects().length;   // real subject folders
    totalTasks.innerHTML = total;
    completedTasks.innerHTML = done;
    pendingTasks.innerHTML = pending;

    // Progress bar
    var percent = 0;
    if (total > 0) {
        percent = Math.round((done / total) * 100);
    }

    progressPercent.innerHTML = percent + "%";
    progressFill.style.width = percent + "%";

    // Caption message
    if (total === 0) {
        progressCaption.innerHTML = "Start completing your tasks to track your progress!";
    } else if (percent === 100) {
        progressCaption.innerHTML = "Congratulations! You completed all your tasks!";
    } else if (percent >= 50) {
        progressCaption.innerHTML = "Great work! You are more than halfway there.";
    } else if (percent > 0) {
        progressCaption.innerHTML = "Good start! Keep going.";
    } else {
        progressCaption.innerHTML = "You have tasks waiting. Let's get started!";
    }
}


// ---------- 11. UPCOMING AND OVERDUE ----------

function updateDeadlines() {
    var upcomingHTML = "";
    var overdueHTML = "";

    // Sort a copy of the tasks by due date (earliest first)
    var sorted = tasks.slice();
    sorted.sort(function (a, b) {
        if (a.dueDate < b.dueDate) {
            return -1;
        }
        if (a.dueDate > b.dueDate) {
            return 1;
        }
        return 0;
    });

    for (var i = 0; i < sorted.length; i++) {
        var task = sorted[i];

        if (task.completed === true) {
            continue;     // finished tasks are not shown here
        }

        var daysLeft = getDaysLeft(task.dueDate);

        if (daysLeft < 0) {
            // Overdue
            var lateDays = Math.abs(daysLeft);
            var dayWord = lateDays === 1 ? "day" : "days";
            overdueHTML += "<li><strong>" + cleanText(task.title) + "</strong> (" +
                           cleanText(task.subject) + ")<br>Was due " +
                           formatDate(task.dueDate) + " - " + lateDays + " " + dayWord + " late</li>";
        } else if (daysLeft <= 7) {
            // Due within the next 7 days
            var message = "";
            if (daysLeft === 0) {
                message = "Due TODAY";
            } else if (daysLeft === 1) {
                message = "Due tomorrow";
            } else {
                message = "Due in " + daysLeft + " days";
            }
            upcomingHTML += "<li><strong>" + cleanText(task.title) + "</strong> (" +
                            cleanText(task.subject) + ")<br>" +
                            formatDate(task.dueDate) + " - " + message + "</li>";
        }
    }

    if (upcomingHTML === "") {
        upcomingHTML = "<li>No upcoming deadlines.</li>";
    }
    if (overdueHTML === "") {
        overdueHTML = "<li>No overdue tasks. Great job!</li>";
    }

    upcomingList.innerHTML = upcomingHTML;
    overdueList.innerHTML = overdueHTML;
}


// ---------- 12. UPDATE EVERYTHING ----------

function updateEverything() {
    showTasks();
    updateStats();
    updateDeadlines();
}


// ---------- 13. START THE PROGRAM ----------

showCurrentDate();
loadTasks();
updateEverything();
