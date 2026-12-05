const storageKey = 'todo-list.tasks.v1';
const form = document.querySelector('#task-form');
const input = document.querySelector('#task-input');
const list = document.querySelector('#tasks');
const filters = [...document.querySelectorAll('[data-filter]')];
const warning = document.querySelector('#storage-warning');
const empty = document.querySelector('#empty');
const emptyMessages = {
  all: '清单还是空的，添加一条任务开始吧。',
  active: '没有待完成的任务。',
  completed: '还没有已完成的任务。',
};

let tasks = loadTasks();
let activeFilter = 'all';

function loadTasks() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (!Array.isArray(stored)) return [];
    return stored.filter(task => task && typeof task.text === 'string' && typeof task.done === 'boolean');
  } catch {
    warning.hidden = false;
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    warning.hidden = true;
  } catch {
    warning.hidden = false;
  }
}

function updateSummary() {
  const finished = tasks.filter(task => task.done).length;
  const completion = tasks.length ? Math.round(finished / tasks.length * 100) : 0;
  document.querySelector('#summary').textContent = `已完成 ${finished} / ${tasks.length} 项`;
  document.querySelector('#percentage').textContent = `${completion}%`;
  document.querySelector('#progress').style.setProperty('--completion', `${completion}%`);
}

function createTaskRow(task, index) {
  const row = document.createElement('li');
  row.className = 'task';

  const label = document.createElement('label');
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = task.done;
  const title = document.createElement('span');
  title.textContent = task.text;
  label.append(checkbox, title);

  checkbox.addEventListener('change', () => {
    task.done = checkbox.checked;
    saveTasks();
    if (activeFilter === 'all') {
      updateSummary();
    } else {
      render();
      focusTaskControl(index, 'input');
    }
  });

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'delete-button';
  remove.textContent = '×';
  remove.setAttribute('aria-label', `删除任务：${task.text}`);
  remove.addEventListener('click', () => {
    tasks.splice(tasks.indexOf(task), 1);
    saveTasks();
    render();
    focusTaskControl(index, 'button');
  });
  row.append(label, remove);
  return row;
}

function focusTaskControl(index, selector) {
  const row = list.children[Math.min(index, list.children.length - 1)];
  const control = row?.querySelector(selector) ?? filters.find(button => button.dataset.filter === activeFilter);
  control.focus();
}

function render() {
  const visible = tasks.filter(task => activeFilter === 'all' || task.done === (activeFilter === 'completed'));
  list.replaceChildren(...visible.map(createTaskRow));
  empty.textContent = emptyMessages[activeFilter];
  empty.hidden = visible.length > 0;
  document.querySelector('#count').textContent = `${visible.length} 项任务`;
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === activeFilter)));
  updateSummary();
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    input.setCustomValidity('请输入任务内容。');
    input.reportValidity();
    return;
  }
  tasks.unshift({ text, done: false });
  if (activeFilter === 'completed') activeFilter = 'all';
  saveTasks();
  render();
  form.reset();
  input.focus();
});

input.addEventListener('input', () => input.setCustomValidity(''));
filters.forEach(button => button.addEventListener('click', () => {
  activeFilter = button.dataset.filter;
  render();
}));

document.querySelector('#date').textContent = new Intl.DateTimeFormat('zh-CN', {
  month: 'long', day: 'numeric', weekday: 'long',
}).format(new Date());
render();
