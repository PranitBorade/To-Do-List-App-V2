const PALETTES = [
  { bg: '#eeedfe', text: '#534ab7', av: '#6c63ff' },
  { bg: '#e1f5ee', text: '#0f6e56', av: '#1d9e75' },
  { bg: '#faece7', text: '#993c1d', av: '#d85a30' },
  { bg: '#fbeaf0', text: '#993556', av: '#d4537e' },
  { bg: '#e6f1fb', text: '#185fa5', av: '#378add' },
  { bg: '#eaf3de', text: '#3b6d11', av: '#639922' },
  { bg: '#faeeda', text: '#854f0b', av: '#ef9f27' },
  { bg: '#fcebeb', text: '#a32d2d', av: '#e24b4a' },
];

function palette(index) { return PALETTES[index % PALETTES.length]; }

function initials(name) {
  return name.trim().split(/\s+/).map(w => w[0].toUpperCase()).slice(0, 2).join('');
}

let members = [
  { id: 1, name: 'Pranit' },
  { id: 2, name: 'Rohit' },
  { id: 3, name: 'Anurag' },
];
let tasks = [
  { id: 1, text: 'Buy groceries',       done: false, assigneeId: 1 },
  { id: 2, text: 'Read for 30 minutes', done: false, assigneeId: 2 },
  { id: 3, text: 'Reply to emails',     done: true,  assigneeId: 3 },
];
let filter = 'all';
let memberFilter = null;
let nextTaskId = 4;
let nextMemberId = 4;

function addMember() {
  const input = document.getElementById('memberInput');
  const name = input.value.trim();
  if (!name) return;
  if (members.find(m => m.name.toLowerCase() === name.toLowerCase())) { input.value = ''; return; }
  members.push({ id: nextMemberId++, name });
  input.value = '';
  renderMembers(); renderMemberFilter(); renderAssignDropdown();
}

function removeMember(id) {
  if (tasks.some(t => t.assigneeId === id && !t.done)) {
    alert('Cannot remove a member who has incomplete tasks. Complete or reassign their tasks first.');
    return;
  }
  members = members.filter(m => m.id !== id);
  tasks.forEach(t => { if (t.assigneeId === id) t.assigneeId = null; });
  if (memberFilter === id) memberFilter = null;
  renderMembers(); renderMemberFilter(); renderAssignDropdown(); render();
}

function renderMembers() {
  const el = document.getElementById('memberChips');
  if (members.length === 0) { el.innerHTML = '<span class="no-members-note">No members yet.</span>'; return; }
  el.innerHTML = members.map((m, i) => {
    const p = palette(i);
    return `<div class="member-chip" style="background:${p.bg};color:${p.text};">
      <div class="avatar" style="background:${p.av};color:#fff;">${initials(m.name)}</div>
      ${m.name}
      <button class="remove-member" onclick="removeMember(${m.id})">×</button>
    </div>`;
  }).join('');
}

function renderMemberFilter() {
  const el = document.getElementById('memberFilter');
  if (members.length === 0) { el.innerHTML = ''; return; }
  const allBtn = `<button id="mf-all" class="${memberFilter === null ? 'active' : ''}" onclick="setMemberFilter(null)">All</button>`;
  const btns = members.map((m, i) => {
    const p = palette(i);
    return `<button class="${memberFilter === m.id ? 'active' : ''}" onclick="setMemberFilter(${m.id})">
      <div class="avatar" style="background:${p.av};color:#fff;">${initials(m.name)}</div>
      ${m.name}
    </button>`;
  }).join('');
  el.innerHTML = allBtn + btns;
}

function renderAssignDropdown() {
  const sel = document.getElementById('assignSelect');
  const cur = sel.value;
  sel.innerHTML = '<option value="">— Unassigned —</option>' +
    members.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
  if (cur) sel.value = cur;
}

function setMemberFilter(id) { memberFilter = id; renderMemberFilter(); render(); }

function addTask() {
  const input = document.getElementById('taskInput');
  const text = input.value.trim();
  if (!text) return;
  const sel = document.getElementById('assignSelect');
  const assigneeId = sel.value ? parseInt(sel.value) : null;
  tasks.unshift({ id: nextTaskId++, text, done: false, assigneeId });
  input.value = '';
  render();
}

function toggle(id) {
  const t = tasks.find(t => t.id === id);
  if (t) t.done = !t.done;
  render();
}

function remove(id) {
  const t = tasks.find(t => t.id === id);
  if (!t || !t.done) return;
  tasks = tasks.filter(t => t.id !== id);
  render();
}

function clearDone() { tasks = tasks.filter(t => !t.done); render(); }

function setFilter(f) {
  filter = f;
  ['all', 'active', 'done'].forEach(k => {
    document.getElementById('btn-' + k).classList.toggle('active', k === f);
  });
  render();
}

function render() {
  const list     = document.getElementById('taskList');
  const empty    = document.getElementById('emptyState');
  const counter  = document.getElementById('counter');
  const clearRow = document.getElementById('clearRow');

  const visible = tasks.filter(t => {
    const statusMatch = filter === 'all' ? true : filter === 'active' ? !t.done : t.done;
    const memberMatch = memberFilter === null ? true : t.assigneeId === memberFilter;
    return statusMatch && memberMatch;
  });

  counter.textContent = tasks.filter(t => !t.done).length + ' remaining';
  clearRow.style.display = tasks.filter(t => t.done).length > 0 ? 'block' : 'none';

  if (visible.length === 0) { list.innerHTML = ''; empty.style.display = 'block'; return; }

  empty.style.display = 'none';
  list.innerHTML = visible.map(t => {
    const member = t.assigneeId ? members.find(m => m.id === t.assigneeId) : null;
    const mIdx   = member ? members.indexOf(member) : -1;
    const p      = mIdx >= 0 ? palette(mIdx) : null;

    const badge = member
      ? `<div class="task-assignee">
           <div class="av" style="background:${p.av};color:#fff;">${initials(member.name)}</div>
           <span style="color:${p.text};background:${p.bg};padding:1px 7px;border-radius:10px;">${member.name}</span>
         </div>`
      : `<div class="task-assignee" style="color:#bbb;">Unassigned</div>`;

    const action = t.done
      ? `<button class="del-btn" onclick="remove(${t.id})" title="Delete">×</button>`
      : `<span class="lock-icon" title="Complete this task to delete it">🔒</span>`;

    return `<div class="task-item ${t.done ? 'done' : ''}">
      <button class="check-btn ${t.done ? 'checked' : ''}" onclick="toggle(${t.id})"></button>
      <div class="task-body">
        <div class="task-text">${t.text.replace(/</g, '&lt;')}</div>
        ${badge}
      </div>
      ${action}
    </div>`;
  }).join('');
}

renderMembers();
renderMemberFilter();
renderAssignDropdown();
render();
