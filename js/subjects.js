// subjects.js
// Subject page: create, show, search, sort, and delete subjects

// Two small functions that tell sort() how to compare two subjects
function sortByName(a, b) {
  return a.name.localeCompare(b.name); // A to Z
}

function sortByNewest(a, b) {
  return b.createdAt - a.createdAt; // newest first
}

// Show the subjects on the page
function showSubjects() {
  const searchText = document.getElementById("subjectSearch").value.toLowerCase();
  const sortType = document.getElementById("subjectSort").value;
  const allSubjects = getSubjects();
  const allTasks = getTasks();

  // 1. SEARCH: keep only the subjects that match the typed text
  const subjects = [];
  for (let i = 0; i < allSubjects.length; i++) {
    if (allSubjects[i].name.toLowerCase().includes(searchText)) {
      subjects.push(allSubjects[i]);
    }
  }

  // 2. SORT
  if (sortType === "alphabetical") {
    subjects.sort(sortByName);
  } else {
    subjects.sort(sortByNewest);
  }

  // 3. SHOW: build the html for each subject
  let html = "";
  for (let i = 0; i < subjects.length; i++) {
    const subject = subjects[i];

    // count the tasks of this subject and how many are completed
    let totalTasks = 0;
    let doneTasks = 0;
    for (let j = 0; j < allTasks.length; j++) {
      if (allTasks[j].subjectId === subject.id) {
        totalTasks++;
        if (allTasks[j].status === "Completed") {
          doneTasks++;
        }
      }
    }

    // completion progress in percent
    let percent = 0;
    if (totalTasks > 0) {
      percent = Math.round((doneTasks / totalTasks) * 100);
    }

    html = html + "<div>";
    html = html + "<h3><a href='subject.html?id=" + subject.id + "'>" + clean(subject.name) + "</a></h3>";
    html = html + "<p>Tasks: " + totalTasks + " | Completed: " + doneTasks + " (" + percent + "%)</p>";
    html = html + "<button onclick=\"deleteSubject('" + subject.id + "')\">Delete</button>";
    html = html + "<hr>";
    html = html + "</div>";
  }

  if (html === "") {
    html = "No subjects found.";
  }

  document.getElementById("subjectList").innerHTML = html;
}

// Create a new subject (runs when the form is submitted)
function createSubject(event) {
  // stop the page from refreshing
  event.preventDefault();

  // get the typed name
  const name = removeSeparators(document.getElementById("subjectName").value.trim());
  if (name === "") {
    return;
  }

  // make the new subject
  const subject = {
    id: newId(),
    name: name,
    createdAt: Date.now()
  };

  // add it to the saved list
  const subjects = getSubjects();
  subjects.push(subject);
  saveSubjects(subjects);

  // clear the form and show the updated list
  document.getElementById("subjectForm").reset();
  showSubjects();
}

// Delete a subject and all of its tasks
function deleteSubject(id) {
  // ask first
  const sure = confirm("Delete this subject and all its tasks?");
  if (sure === false) {
    return;
  }

  // keep every subject EXCEPT the one being deleted
  const oldSubjects = getSubjects();
  const newSubjects = [];
  for (let i = 0; i < oldSubjects.length; i++) {
    if (oldSubjects[i].id !== id) {
      newSubjects.push(oldSubjects[i]);
    }
  }

  // keep every task EXCEPT the ones that belong to the deleted subject
  const oldTasks = getTasks();
  const newTasks = [];
  for (let i = 0; i < oldTasks.length; i++) {
    if (oldTasks[i].subjectId !== id) {
      newTasks.push(oldTasks[i]);
    }
  }

  saveSubjects(newSubjects);
  saveTasks(newTasks);
  showSubjects();
}

// Connect the form, search box, and sort box to their functions
document.getElementById("subjectForm").addEventListener("submit", createSubject);
document.getElementById("subjectSearch").addEventListener("input", showSubjects);
document.getElementById("subjectSort").addEventListener("change", showSubjects);

// Show the subjects when the page opens
showSubjects();
