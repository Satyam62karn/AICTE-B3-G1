let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

const taskForm = document.getElementById('task-form');
const taskNameInput = document.getElementById('task-name');
const taskDeadlineInput = document.getElementById('task-deadline');
const taskPriorityInput = document.getElementById('task-priority');
const taskList = document.getElementById('task-list');

const searchTaskInput = document.getElementById('search-task');
const filterStatusSelect = document.getElementById('filter-status');
const sortBySelect = document.getElementById('sort-by');

const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');

const ctx = document.getElementById('statusChart').getContext('2d');
let statusChart;

const STATUSES = ['Pending', 'In Progress', 'Completed'];

let editingTaskId = null;

taskForm.addEventListener('submit', e => {
  e.preventDefault();
  if (!taskNameInput.value || !taskDeadlineInput.value) return;

  const newTask = {
    id: editingTaskId || Date.now(),
    name: taskNameInput.value.trim(),
    deadline: taskDeadlineInput.value,
    priority: taskPriorityInput.value,
    status: 'Pending'
  };

  if (editingTaskId) {
    tasks = tasks.map(task => task.id === editingTaskId ? newTask : task);
    editingTaskId = null;
  } else {
    tasks.push(newTask);
  }

  saveTasks();
  resetForm();
  renderTasks();
});

searchTaskInput.addEventListener('input', renderTasks);
filterStatusSelect.addEventListener('change', renderTasks);
sortBySelect.addEventListener('change', renderTasks);

function renderTasks() {
  let filtered = tasks.slice();

  const search = searchTaskInput.value.toLowerCase();
  if (search) filtered = filtered.filter(t => t.name.toLowerCase().includes(search));

  const statusFilter = filterStatusSelect.value;
  if (statusFilter !== 'all') filtered = filtered.filter(t => t.status === statusFilter);

  const sortBy = sortBySelect.value;
  if (sortBy === 'deadline') {
    filtered.sort((a,b) => new Date(a.deadline) - new Date(b.deadline));
  } else {
    const priorityOrder = { high: 1, medium: 2, low: 3 };
    filtered.sort((a,b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  }

  taskList.innerHTML = '';
  if (filtered.length === 0) {
    taskList.innerHTML = '<p style="text-align:center; color:#666;">No tasks found.</p>';
    updateProgress();
    updateChart();
    return;
  }

  filtered.forEach(task => {
    const el = document.createElement('div');
    el.className = 'task ' + task.priority;

    const today = new Date();
    const deadline = new Date(task.deadline);
    if (task.status !== 'Completed' && deadline < today) el.classList.add('overdue');

    el.innerHTML = `
      <div class="task-info">
        <strong>${task.name}</strong>
        <span style="margin-left:10px; font-size:13px; color:#555;">(Due: ${deadline.toLocaleDateString()})</span>
        <span class="status-badge status-${task.status.replace(' ', '\\ ')}">${task.status}</span>
      </div>
      <div class="task-actions">
        <button onclick="editTask(${task.id})">Edit</button>
        <button onclick="deleteTask(${task.id})">Delete</button>
        <button onclick="changeStatus(${task.id})">Change Status</button>
      </div>
    `;

    taskList.appendChild(el);
  });

  updateProgress();
  updateChart();
  checkReminders();
}

function updateStatus(id, status) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.status = status;
    saveTasks();
    renderTasks();
  }
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}

function editTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    taskNameInput.value = task.name;
    taskDeadlineInput.value = task.deadline;
    taskPriorityInput.value = task.priority;
    editingTaskId = id;
  }
}

function resetForm() {
  taskNameInput.value = '';
  taskDeadlineInput.value = '';
  taskPriorityInput.value = 'medium';
}

function changeStatus(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    const statuses = ['Pending', 'In Progress', 'Completed'];
    const currentStatusIndex = statuses.indexOf(task.status);
    const nextStatusIndex = (currentStatusIndex + 1) % statuses.length;
    task.status = statuses[nextStatusIndex];
    saveTasks();
    renderTasks();
  }
}

function updateProgress() {
  const total = tasks.length;
  if (total === 0) {
    progressBar.style.width = '0%';
    progressText.textContent = '0% Completed';
    return;
  }
  const done = tasks.filter(t => t.status === 'Completed').length;
  const percent = Math.round((done / total) * 100);
  progressBar.style.width = percent + '%';
  progressText.textContent = percent + '% Completed';
}

function initChart() {
  statusChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: STATUSES,
      datasets: [{
        data: [0, 0, 0],
        backgroundColor: ['#f39c12', '#3498db', '#2ecc71']
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'bottom' } }
    }
  });
}

function updateChart() {
  const counts = STATUSES.map(s => tasks.filter(t => t.status === s).length);
  statusChart.data.datasets[0].data = counts;
  statusChart.update();
}

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function checkReminders() {
  const now = new Date();
  tasks.forEach(task => {
    const deadline = new Date(task.deadline);
    if (task.status !== 'Completed' && deadline - now <= 24 * 60 * 60 * 1000 && !task.reminderSent) {
      alert(`Reminder: ${task.name} is due tomorrow!`);
      task.reminderSent = true;
      saveTasks();
    }
  });
}

initChart();
renderTasks();
