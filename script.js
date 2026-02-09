let tasksData = {};
let draggedElement = null;

const columns = {
    todo: document.querySelector("#todo"),
    progress: document.querySelector("#progress"),
    done: document.querySelector("#done"),
};

const openModalBtn = document.querySelector("#toggle-modal");
const modal = document.querySelector(".modal");
const modalCloseBtn = document.querySelector("#cancel-task");
const addTaskBtn = document.querySelector("#add-new-task");

/* -------------------- UTILITIES -------------------- */

function createTask({ title, description }) {
    const task = document.createElement("div");
    task.className = "task";
    task.draggable = true;
    task.innerHTML = `
        <h2>${title}</h2>
        <p>${description}</p>
        <button>Delete</button>
    `;
    return task;
}

function updateCountsAndStorage() {
    Object.entries(columns).forEach(([id, col]) => {
        const tasks = [...col.querySelectorAll(".task")];
        col.querySelector(".right").textContent = tasks.length;

        tasksData[id] = tasks.map(task => ({
            title: task.querySelector("h2").textContent,
            description: task.querySelector("p").textContent,
        }));
    });

    localStorage.setItem("tasks", JSON.stringify(tasksData));
}

/* -------------------- LOAD FROM STORAGE -------------------- */

if (localStorage.getItem("tasks")) {
    tasksData = JSON.parse(localStorage.getItem("tasks"));

    Object.entries(tasksData).forEach(([columnId, tasks]) => {
        tasks.forEach(taskData => {
            columns[columnId].appendChild(createTask(taskData));
        });
    });

    updateCountsAndStorage();
}

/* -------------------- DRAG & DROP -------------------- */

Object.values(columns).forEach(column => {
    column.addEventListener("dragover", e => {
        e.preventDefault();
        column.classList.add("hover-over");
    });

    column.addEventListener("dragleave", e => {
        if (!column.contains(e.relatedTarget)) {
            column.classList.remove("hover-over");
        }
    });

    column.addEventListener("drop", e => {
        e.preventDefault();
        column.classList.remove("hover-over");

        if (draggedElement) {
            column.appendChild(draggedElement);
            updateCountsAndStorage();
        }
    });
});

/* -------------------- GLOBAL TASK EVENTS -------------------- */

document.addEventListener("dragstart", e => {
    if (e.target.classList.contains("task")) {
        draggedElement = e.target;
    }
});

document.addEventListener("click", e => {
    if (e.target.tagName === "BUTTON" && e.target.parentElement.classList.contains("task")) {
        e.target.parentElement.remove();
        updateCountsAndStorage();
    }
});

/* -------------------- MODAL -------------------- */

openModalBtn.addEventListener("click", () => {
    document.querySelector("#task-title").value = "";
    document.querySelector("#task-desc").value = "";
    modal.classList.add("active");
});

modalCloseBtn.addEventListener("click", () => {
    modal.classList.remove("active");
});

modal.addEventListener("click", e => {
    if (e.target === modal) modal.classList.remove("active");
});

/* -------------------- ADD TASK -------------------- */

addTaskBtn.addEventListener("click", () => {
    const title = document.querySelector("#task-title").value.trim();
    const description = document.querySelector("#task-desc").value;

    if (!title) {
        alert("Task title cannot be empty");
        return;
    }

    columns.todo.appendChild(createTask({ title, description }));
    updateCountsAndStorage();
    modal.classList.remove("active");
});
