// tasks.js
// Subject folder page: add, show, edit, delete, search, and sort tasks

// The id of the subject we opened (from the link)
const subjectId = getUrlId();

// The id of the task being edited. Empty "" means we are adding a new task.
let editingId = "";

// Two small functions that tell sort() how to compare two tasks
function sortEarliest(a, b) {
  return a.deadline.localeCompare(b.deadline);
}

function sortLatest(a, b) {
  return b.deadline.localeCompare(a.deadline);
}

// Show the tasks of this subject on the page
function showTasks() {
  const searchText = document.getElementById("taskSearch").value.toLowerCase();
  const sortType = document.getElementById("taskSort").value;
  const allTasks = getTasks();

  // 1. Keep only the tasks of this subject that match the search
  const tasks = [];
  for (let i = 0; i < allTasks.length; i++) {
    if (allTasks[i].subjectId === subjectId && allTasks[i].title.toLowerCase().includes(searchText)) {
      tasks.push(allTasks[i]);
    }
  }

  // 2. SORT by deadline
  if (sortType === "latest") {
    tasks.sort(sortLatest);
  } else {
    tasks.sort(sortEarliest);
  }

  // 3. SHOW: build the html for each task
  let html = "";
  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i];

    // the text of the status button
    let buttonText = "Mark as Completed";
    if (task.status === "Completed") {
      buttonText = "Mark as Pending";
    }

    html = html + "<div>";
    html = html + "<h3><a href='task.html?id=" + task.id + "'>" + clean(task.title) + "</a></h3>";
    html = html + "<p>Deadline: " + task.deadline + " | Status: " + task.status + " | Priority: " + task.priority + "</p>";
    html = html + "<p><b>" + getWarning(task) + "</b></p>";
    html = html + "<button onclick=\"changeStatus('" + task.id + "')\">" + buttonText + "</button> ";
    html = html + "<button onclick=\"editTask('" + task.id + "')\">Edit</button> ";
    html = html + "<button onclick=\"deleteTask('" + task.id + "')\">Delete</button>";
    html = html + "<hr>";
    html = html + "</div>";
  }

  if (html === "") {
    html = "No tasks found.";
  }

  document.getElementById("taskList").innerHTML = html;
}

// Save a task (runs when the form is submitted)
// This either adds a new task or saves changes to an old one
function saveTask(event) {
  // stop the page from refreshing
  event.preventDefault();

  // get what the student typed
  const title = removeSeparators(document.getElementById("taskTitle").value.trim());
  const description = removeSeparators(document.getElementById("taskDescription").value.trim());
  const deadline = document.getElementById("taskDeadline").value;
  const priority = document.getElementById("taskPriority").value;

  if (title === "" || deadline === "") {
    return;
  }

  const tasks = getTasks();

  if (editingId === "") {
    // ADD a new task
    const task = {
      id: newId(),
      subjectId: subjectId,
      title: title,
      description: description,
      deadline: deadline,
      status: "Pending",
      priority: priority
    };
    tasks.push(task);
  } else {
    // EDIT an old task: find it and change its information
    for (let i = 0; i < tasks.length; i++) {
      if (tasks[i].id === editingId) {
        tasks[i].title = title;
        tasks[i].description = description;
        tasks[i].deadline = deadline;
        tasks[i].priority = priority;
      }
    }
  }

  saveTasks(tasks);
  stopEditing();
  showTasks();
}

// Put the task's information into the form so it can be edited
function editTask(id) {
  const task = findTask(id);

  editingId = id;
  document.getElementById("taskTitle").value = task.title;
  document.getElementById("taskDescription").value = task.description;
  document.getElementById("taskDeadline").value = task.deadline;
  document.getElementById("taskPriority").value = task.priority;

  // change the form to "edit mode"
  document.getElementById("formTitle").textContent = "Edit Task";
  document.getElementById("saveButton").textContent = "Save Changes";
  document.getElementById("cancelButton").hidden = false;
}

// Go back to "add mode"
function stopEditing() {
  editingId = "";
  document.getElementById("taskForm").reset();

  document.getElementById("formTitle").textContent = "Add Task";
  document.getElementById("saveButton").textContent = "Add Task";
  document.getElementById("cancelButton").hidden = true;
}

// Switch a task between Pending and Completed
function changeStatus(id) {
  toggleTaskStatus(id);
  showTasks();
}

// Delete a task
function deleteTask(id) {
  // ask first
  const sure = confirm("Delete this task?");
  if (sure === false) {
    return;
  }

  // keep every task EXCEPT the one being deleted
  const oldTasks = getTasks();
  const newTasks = [];
  for (let i = 0; i < oldTasks.length; i++) {
    if (oldTasks[i].id !== id) {
      newTasks.push(oldTasks[i]);
    }
  }
  saveTasks(newTasks);

  // if we were editing this task, reset the form
  if (editingId === id) {
    stopEditing();
  }

  showTasks();
}

// Connect the form and buttons to their functions
document.getElementById("taskForm").addEventListener("submit", saveTask);
document.getElementById("cancelButton").addEventListener("click", stopEditing);
document.getElementById("taskSearch").addEventListener("input", showTasks);
document.getElementById("taskSort").addEventListener("change", showTasks);

// When the page opens: show the subject name and its tasks
const subject = findSubject(subjectId);

if (subject !== null) {
  document.getElementById("subjectTitle").textContent = subject.name;
  showTasks();
} else {
  // the subject does not exist, so hide the form
  document.getElementById("subjectTitle").textContent = "Subject not found";
  document.getElementById("formTitle").hidden = true;
  document.getElementById("taskForm").hidden = true;
}
