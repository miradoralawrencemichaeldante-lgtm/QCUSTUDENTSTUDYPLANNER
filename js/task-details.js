// task-details.js
// Task details page: shows all the information of one task

// The id of the task we opened (from the link)
const taskId = getUrlId();

// Show the task information on the page
function showTask() {
  const task = findTask(taskId);

  // task does not exist
  if (task === null) {
    document.getElementById("taskDetails").textContent = "Task not found.";
    return;
  }

  // the back link goes to the subject folder of this task
  document.getElementById("backLink").href = "subject.html?id=" + task.subjectId;

  // get the subject name
  let subjectName = "Unknown";
  const subject = findSubject(task.subjectId);
  if (subject !== null) {
    subjectName = subject.name;
  }

  // the text of the status button
  let buttonText = "Mark as Completed";
  if (task.status === "Completed") {
    buttonText = "Mark as Pending";
  }

  // build the html
  let html = "";
  html = html + "<p><b>Title:</b> " + clean(task.title) + "</p>";
  html = html + "<p><b>Subject:</b> " + clean(subjectName) + "</p>";
  html = html + "<p><b>Description:</b> " + clean(task.description) + "</p>";
  html = html + "<p><b>Deadline:</b> " + task.deadline + "</p>";
  html = html + "<p><b>Priority:</b> " + task.priority + "</p>";
  html = html + "<p><b>Status:</b> " + task.status + "</p>";
  html = html + "<p><b>" + getWarning(task) + "</b></p>";
  html = html + "<button onclick='changeStatus()'>" + buttonText + "</button>";

  document.getElementById("taskDetails").innerHTML = html;
}

// Switch the task between Pending and Completed
function changeStatus() {
  toggleTaskStatus(taskId);
  showTask();
}

// Show the task when the page opens
showTask();
