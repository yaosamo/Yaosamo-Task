const STORAGE_KEY = 'yaosamo-task-items';
const SEED_TITLES = [
  'Games: Economic game with printing machine mechanic',
  'Games: "Only a billion?!" where buying too many cars kills you',
  'Games: Buy a solar system, build rockets, discover the universe, final button',
  'Games: Resource toggle game with metal, gold, tree, crops one at a time',
  'Games: Tree cutting game with tracked cuts and multi-hit trees',
  'Games: Mushroom hunting game in a forest setting',
  'Games: Microchip-focused game',
  'Games: Puzzle and tiny web games in Godot',
  'Games: RPG "Root Access" with Russian hacker vibe',
  'Games: Pushup habit tracker game',
  'Games: Deployment gatekeeper agent controlling what Codex deploys',
  'Apps/Tools: Gong app with 3D gong and strike position sensitivity',
  'Apps/Tools: Timezone app for time.yaosamo.com and Mac app',
  'Apps/Tools: IP detection website',
  'Apps/Tools: "What is my IP" site',
  'Apps/Tools: QR code generator',
  'Apps/Tools: Whitepaper writing tool with PDF/MD export, drawing, multi-cursor',
  'Apps/Tools: Image effect editor',
  'Apps/Tools: Family email SaaS with family domain and 1-click setup',
  'Apps/Tools: Continuous noise app for baby white noise on web and Android',
  'Apps/Tools: Creative interactive course for kids with world/lab/experiments',
  'Apps/Tools: Historical UI experiment',
  'Apps/Tools: Democratized design project',
  'Apps/Tools: Skill to digital agent service',
  'Apps/Tools: Library of designer agents: Clean, Rich, Graphic, B2B',
  'Hardware/Watch: Apple Watch Ultimate Frisbee metrics',
  'Hardware/Watch: Detect forehand and backhand',
  'Hardware/Watch: Track throw speed',
  'Hardware/Watch: Custom workout',
  'Hardware/Watch: Sensor data logging JSON',
  'Business/Growth: Frysbeterian Etsy sales growth',
  'Business/Growth: Research small commercially successful apps under $10k/mo',
  'Business/Growth: Research modern credentialing and compliance companies',
  'Business/Growth: Turn skill into agent framework',
  'Business/Growth: Agent communicating with Codex continuously'
];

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
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return seedTasks();
  } catch {
    return seedTasks();
  }
}

function seedTasks() {
  const now = Date.now();
  return SEED_TITLES.map((title, index) => ({
    id: String(now + index),
    title,
    done: false,
    createdAt: new Date(now + index).toISOString()
  }));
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
