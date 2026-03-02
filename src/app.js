const STORAGE_KEY = 'yaosamo-task-items';

const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const taskStats = document.getElementById('task-stats');
const emptyState = document.getElementById('empty-state');
const taskTemplate = document.getElementById('task-item-template');
const filterButtons = Array.from(document.querySelectorAll('.filter'));
const clearDoneButton = document.getElementById('clear-done');

let filter = 'all';
let tasks = loadTasks();

function loadTasks() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function filteredTasks() {
  if (filter === 'open') return tasks.filter((task) => !task.done);
  if (filter === 'done') return tasks.filter((task) => task.done);
  return tasks;
}

function statsLabel() {
  const openCount = tasks.filter((task) => !task.done).length;
  return `${openCount} open / ${tasks.length} total`;
}

function render() {
  const visibleTasks = filteredTasks();

  taskStats.textContent = statsLabel();
  taskList.innerHTML = '';
  emptyState.classList.toggle('is-hidden', visibleTasks.length > 0);
  clearDoneButton.hidden = !tasks.some((task) => task.done);

  visibleTasks.forEach((task, index) => {
    const node = taskTemplate.content.firstElementChild.cloneNode(true);
    node.classList.toggle('is-done', task.done);
    node.querySelector('.task-index').textContent = `${index + 1}.`;

    const toggle = node.querySelector('.task-toggle');
    toggle.checked = task.done;
    toggle.addEventListener('change', () => {
      task.done = toggle.checked;
      persistTasks();
      render();
    });

    node.querySelector('.task-title').textContent = task.title;
    node.querySelector('.task-delete').addEventListener('click', () => {
      tasks = tasks.filter((entry) => entry.id !== task.id);
      persistTasks();
      render();
    });

    taskList.appendChild(node);
  });

  filterButtons.forEach((button) => {
    button.classList.toggle('is-active', button.dataset.filter === filter);
  });
}

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = taskInput.value.trim();
  if (!title) return;

  tasks.unshift({
    id: String(Date.now()),
    title,
    done: false,
    createdAt: new Date().toISOString()
  });

  persistTasks();
  taskForm.reset();
  taskInput.focus();
  render();
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    if (!button.dataset.filter) return;
    filter = button.dataset.filter;
    render();
  });
});

clearDoneButton.addEventListener('click', () => {
  tasks = tasks.filter((task) => !task.done);
  persistTasks();
  render();
});

render();
