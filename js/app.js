'use strict';

const key = 'taskmind.tasks.v1';
const courses = [
  'Pemrograman Web Lanjutan', 'Jaringan Komputer', 'Statistika',
  'Sistem Informasi Manajemen', 'Pemrograman Berorientasi Objek', 'Bisnis Informasi'
];
const $ = id => document.getElementById(id);
const form = $('editor');
const course = $('course');
const choices = $('choices');
const filter = $('filter');
const fields = [$('title'), course, $('dueDate')];
const formatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
});
const displayDate = value => formatter.format(new Date(value + 'T00:00:00Z'));
let tasks = [];
let snapshot;
let editing = null;
let opener;
let active = -1;

function validTask(task) {
  return task && ['id','course','title'].every(k => typeof task[k] === 'string' && task[k].trim())
    && typeof task.completed === 'boolean' && typeof task.dueDate === 'string'
    && /^\d{4}-\d\d-\d\d$/.test(task.dueDate) && task.dueDate >= '0001-01-01'
    && Number.isFinite(Date.parse(task.dueDate))
    && new Date(task.dueDate).toISOString().slice(0,10) === task.dueDate;
}

function load() {
  try {
    snapshot = localStorage.getItem(key);
    const stored = snapshot === null ? [] : JSON.parse(snapshot);
    if (!Array.isArray(stored) || !stored.every(validTask)
        || new Set(stored.map(t => t.id)).size !== stored.length) throw new Error('Data tidak valid');
    tasks = stored;
    render();
  } catch {
    $('overview').hidden = true;
    $('warning').textContent = 'Data TaskMind tidak dapat dibaca. Jangan hapus data situs. Periksa izin penyimpanan dan data lama sebelum memuat ulang.';
  }
}

function commit(next) {
  $('notice').textContent = '';
  try {
    // Hindari menimpa perubahan dari tab lain.
    if (localStorage.getItem(key) !== snapshot) {
      $('warning').textContent = 'Data telah berubah di tab lain. Salin isianmu lalu muat ulang halaman.';
      return false;
    }
    const data = JSON.stringify(next);
    localStorage.setItem(key, data);
    snapshot = data;
    tasks = next;
    $('warning').textContent = '';
    return true;
  } catch {
    $('warning').textContent = 'Perubahan belum tersimpan. Periksa izin dan ruang penyimpanan, lalu coba lagi.';
    return false;
  }
}

function updateProgress() {
  showCourseInfo();
  const done = tasks.filter(t => t.completed).length;
  $('summary').textContent = tasks.length
    ? done + ' dari ' + tasks.length + ' tugas selesai'
    : 'Catat tugas dan tenggatmu di sini.';
  $('progress').hidden = !tasks.length;
  $('progress').max = tasks.length || 1;
  $('progress').value = done;
}

function render() {
  updateProgress();
  const date = filter.value;
  const visible = tasks.filter(t => matchesCourse(t) && (!date || t.dueDate === date))
    .sort((a,b) => a.dueDate.localeCompare(b.dueDate));
  $('dateText').textContent = date ? displayDate(date) : 'Semua tanggal';
  $('clear').hidden = !date;
  $('count').textContent = visible.length + ' tugas';
  $('labels').hidden = !visible.length;
  $('empty').hidden = visible.length > 0;
  $('empty').querySelector('h2').textContent = date ? 'Tidak ada tugas dengan tenggat ini' :
    selected >= 0 ? 'Belum ada tugas untuk ' + courses[selected] : 'Belum ada tugas';
  $('empty').querySelector('p').textContent = selected >= 0 ? 'Klik lagi ikon mata kuliah untuk melepas filter mata kuliah.' :
    date ? 'Hapus filter untuk melihat semua tugas.' : 'Pilih Tambah tugas untuk mulai.';
  $('tasks').replaceChildren();
  for (const t of visible) {
    const row = $('item').content.firstElementChild.cloneNode(true);
    const checkbox = row.querySelector('input');
    const edit = row.querySelector('button');
    const name = t.title + ', ' + t.course;
    row.querySelector('strong').textContent = t.title;
    const subject = row.querySelector('.subject');
    subject.textContent = t.course;
    const index = courses.indexOf(t.course);
    subject.dataset.tone = index;
    if (index >= 0) row.querySelector('strong').before(art[index].cloneNode(true));
    row.querySelector('time').dateTime = t.dueDate;
    row.querySelector('time').textContent = displayDate(t.dueDate);
    checkbox.checked = t.completed;
    checkbox.setAttribute('aria-label', 'Selesai: ' + name);
    checkbox.onchange = () => {
      const next = tasks.map(item => item.id === t.id ? {...item, completed:checkbox.checked} : item);
      if (commit(next)) updateProgress();
      else checkbox.checked = !checkbox.checked;
    };
    edit.textContent = 'Edit';
    edit.dataset.id = t.id;
    edit.setAttribute('aria-label','Edit ' + name);
    edit.onclick = () => openForm(tasks.find(item => item.id === t.id), edit);
    $('tasks').append(row);
  }
}

function error(field, message) {
  field.setAttribute('aria-invalid', String(Boolean(message)));
  $(field.id + 'Error').textContent = message;
}
function openForm(task, trigger) {
  opener = trigger;
  editing = task;
  $('warning').textContent = $('notice').textContent = '';
  $('overview').hidden = true;
  form.hidden = false;
  $('formTitle').textContent = task ? 'Edit tugas' : 'Tambah tugas';
  $('save').textContent = task ? 'Simpan perubahan' : 'Simpan tugas';
  for (const field of fields) {
    field.value = task ? task[field.id] : '';
    error(field,'');
  }
  fields[0].focus();
}
function closeForm() {
  closeChoices();
  form.hidden = true;
  $('overview').hidden = false;
  editing = null;
  (opener.isConnected ? opener : $('add')).focus();
}
$('add').onclick = () => openForm(null,$('add'));
$('cancel').onclick = () => {
  $('warning').textContent = '';
  closeForm();
};
fields.forEach(field => field.addEventListener('input', () => error(field,'')));
form.onsubmit = event => {
  event.preventDefault();
  closeChoices();
  const title = $('title').value.trim();
  const subject = course.value.trim();
  const dueDate = $('dueDate').value;
  error(fields[0],title ? '' : 'Isi judul tugas.');
  error(course,subject ? '' : 'Pilih atau ketik mata kuliah.');
  error(fields[2],fields[2].validity.valid ? '' : 'Pilih tanggal tenggat yang valid.');
  const invalid = fields.find(f => f.getAttribute('aria-invalid') === 'true');
  if (invalid) return invalid.focus();
  const task = {...(editing || {id:crypto.randomUUID(), completed:false}), title,course:subject,dueDate};
  const next = editing ? tasks.map(t => t.id === editing.id ? task : t) : [...tasks,task];
  if (!commit(next)) return;
  render();
  if (!editing) {
    const added = Array.from($('tasks').querySelectorAll('button')).find(b => b.dataset.id === task.id);
    added?.closest('li').classList.add('new-task');
  }
  if (editing) opener = Array.from($('tasks').querySelectorAll('button')).find(b => b.dataset.id === task.id) || $('add');
  closeForm();
  $('notice').textContent = !matchesCourse(task) ? 'Tugas tersimpan di mata kuliah lain.' :
    filter.value && filter.value !== dueDate
    ? 'Tugas tersimpan di tanggal lain. Hapus filter untuk melihatnya.' : 'Tugas tersimpan.';
};
filter.onchange = () => {
  $('notice').textContent = '';
  render();
};
$('clear').onclick = () => {
  filter.value = '';
  filter.onchange();
  filter.focus();
};

function closeChoices() {
  active = -1;
  choices.hidden = true;
  course.setAttribute('aria-expanded','false');
  course.removeAttribute('aria-activedescendant');
}
function selectCourse(name) {
  course.value = name;
  error(course,'');
  course.focus();
  closeChoices();
}
function suggest(query = '') {
  closeChoices();
  choices.replaceChildren();
  for (const name of courses.filter(n => n.toLowerCase().includes(query.trim().toLowerCase()))) {
    const option = document.createElement('li');
    option.setAttribute('role','option');
    option.id = 'option-' + choices.childElementCount;
    option.textContent = name;
    option.onclick = () => selectCourse(name);
    choices.append(option);
  }
  choices.hidden = !choices.childElementCount;
  course.setAttribute('aria-expanded',String(!choices.hidden));
}
course.oninput = () => course.value.trim() ? suggest(course.value) : closeChoices();
course.onclick = () => suggest();
$('expand').onmousedown = e => e.preventDefault();
$('expand').onclick = () => {
  course.focus();
  if (choices.hidden || choices.childElementCount < courses.length) suggest();
  else closeChoices();
};
choices.onmousedown = e => e.preventDefault();
$('combo').onfocusout = e => {
  if (!$('combo').contains(e.relatedTarget)) closeChoices();
};
course.onkeydown = e => {
  if (e.key === 'Escape') return closeChoices();
  if (e.key === 'Enter' && !choices.hidden && active >= 0) {
    e.preventDefault();
    return selectCourse(choices.children[active].textContent);
  }
  if (!['ArrowUp','ArrowDown'].includes(e.key)) return;
  e.preventDefault();
  if (choices.hidden) suggest();
  const size = choices.childElementCount;
  active = e.key === 'ArrowDown' ? (active + 1) % size : active <= 0 ? size - 1 : active - 1;
  Array.from(choices.children).forEach((li,i) => li.setAttribute('aria-selected',String(i === active)));
  const option = choices.children[active];
  course.setAttribute('aria-activedescendant',option.id);
  option.scrollIntoView({block:'nearest'});
};
$('today').textContent = new Intl.DateTimeFormat('id-ID', {
  weekday:'long', day:'numeric', month:'long', year:'numeric'
}).format(new Date());
const art = $('art').content.children;
const labels = ['Web Lanjutan','Jaringan','Statistika','SIM','PBO','Bisnis Informasi'];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let selected = -1;

function matchesCourse(task) {
  return selected < 0 || task.course.toLowerCase() === courses[selected].toLowerCase();
}

function showCourseInfo() {
  const list = tasks.filter(matchesCourse);
  $('courseInfo').textContent = selected < 0 ? '' :
    courses[selected] + ' · ' + list.filter(t => t.completed).length + ' dari ' + list.length + ' tugas selesai';
}

function tilt(node, amount) {
  node.onpointermove = event => {
    if (reduced.matches || event.pointerType !== 'mouse') return;
    const rect = node.getBoundingClientRect();
    node.style.setProperty('--x', ((event.clientX - rect.left) / rect.width - .5) * amount);
    node.style.setProperty('--y', ((event.clientY - rect.top) / rect.height - .5) * amount);
  };
  node.onpointerleave = () => {
    node.style.removeProperty('--x');
    node.style.removeProperty('--y');
  };
}
tilt(document.querySelector('.campus'), 16);
courses.forEach((name,i) => {
  const card = document.createElement('button');
  card.type = 'button';
  card.setAttribute('aria-label','Filter tugas dan lihat progres ' + name);
  card.setAttribute('aria-pressed','false');
  card.append(art[i].cloneNode(true), labels[i]);
  tilt(card, 14);
  card.onclick = () => {
    selected = selected === i ? -1 : i;
    Array.from($('cards').children).forEach((el,j) => el.setAttribute('aria-pressed',String(j === selected)));
    $('notice').textContent = '';
    render();
  };
  $('cards').append(card);
});
load();
