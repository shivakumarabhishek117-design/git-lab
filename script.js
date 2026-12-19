/* ==========================================================
   Granthalaya – Library Management System  (script.js)
   Sections:  1. Setup & storage   2. Sample data   3. Helpers
              4. Login & navigation 5. Students  6. Books
              7. Issue/Return       8. Dashboard & notifications
              9. Global search     10. Start-up
   ========================================================== */

/* ---------- 1. SETUP & STORAGE ---------- */
const KEYS = { students: 'lms_students', books: 'lms_books', issues: 'lms_issues', auth: 'lms_auth' };
const CREDENTIALS = { user: 'librarian', pass: 'library123' };   // demo only – not secure!
const $ = (s) => document.querySelector(s);

const load = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) || fallback; } catch { return fallback; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

let students = load(KEYS.students, null);
let books    = load(KEYS.books, null);
let issues   = load(KEYS.issues, null);

/* ---------- 3. HELPERS (defined early: used by sample data) ---------- */
const iso = (d) => d.toISOString().slice(0, 10);
const today = () => iso(new Date());
const addDays = (dateStr, n) => { const d = new Date(dateStr); d.setDate(d.getDate() + n); return iso(d); };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const saveAll = () => { save(KEYS.students, students); save(KEYS.books, books); save(KEYS.issues, issues); };

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.add('hidden'), 2500);
}

/* ---------- 2. SAMPLE DATA (created only on first run) ---------- */
function seedData() {
  const names = ['Aarav Sharma','Ananya Rao','Rohan Gowda','Priya Nair','Karthik Reddy','Sneha Patil','Vikram Shetty','Divya Hegde','Arjun Kulkarni','Meghana Bhat',
    'Sahil Khan','Pooja Iyer','Nikhil Joshi','Kavya Murthy','Manoj Kumar','Shruti Desai','Rahul Naik','Ishita Menon','Harsha Gowda','Nandini Prabhu'];
  const depts = [['CSE','CS'],['ISE','IS'],['ECE','EC'],['EEE','EE'],['MECH','ME'],['CIVIL','CV']];
  const areas = ['Jayanagar','Indiranagar','Malleshwaram','Hebbal','Whitefield','Banashankari','Rajajinagar','Yelahanka','BTM Layout','Vijayanagar'];
  students = names.map((n, i) => {
    const [dept, code] = depts[i % 6];
    const [first, last] = n.toLowerCase().split(' ');
    return { name: n, usn: `1KS23${code}${String(i + 1).padStart(3, '0')}`, dept, sem: 3 + (i % 4) * 1, sec: 'ABC'[i % 3],
      email: `${first}.${last}@kscollege.edu.in`, mobile: `9${String(800000000 + i * 1234567).slice(0, 9)}`,
      address: `${12 + i}, ${i + 1}th Cross, ${areas[i % 10]}, Bengaluru - 5600${String(10 + i)}` };
  });
  const b = [
    ['B001','Introduction to Algorithms','Thomas H. Cormen','MIT Press','Computer Science',4],
    ['B002','Database System Concepts','Abraham Silberschatz','McGraw Hill','Computer Science',3],
    ['B003','Operating System Concepts','Abraham Silberschatz','Wiley','Computer Science',2],
    ['B004','Computer Networks','Andrew S. Tanenbaum','Pearson','Computer Science',3],
    ['B005','Digital Design','M. Morris Mano','Pearson','Electronics',3],
    ['B006','Microelectronic Circuits','Adel Sedra','Oxford University Press','Electronics',2],
    ['B007','Higher Engineering Mathematics','B. S. Grewal','Khanna Publishers','Mathematics',5],
    ['B008','Engineering Thermodynamics','P. K. Nag','McGraw Hill','Mechanical',2],
    ['B009','Strength of Materials','R. K. Bansal','Laxmi Publications','Mechanical',1],
    ['B010','Clean Code','Robert C. Martin','Prentice Hall','Computer Science',2],
    ['B011','Wings of Fire','A. P. J. Abdul Kalam','Universities Press','Literature',3],
    ['B012','The Discovery of India','Jawaharlal Nehru','Penguin','Literature',1]
  ];
  books = b.map(([id, title, author, publisher, category, copies]) => ({ id, title, author, publisher, category, copies }));
  // Sample issue records: offsets are relative to today so overdue/due-soon examples always appear
  const t = today();
  const rec = [[0,'B001',-20,-6,-8],[1,'B002',-18,-4,null],[2,'B004',-25,-11,null],[3,'B010',-10,4,null],
    [4,'B005',-12,2,null],[5,'B007',-5,9,null],[6,'B011',-30,-16,-17],[7,'B003',-13,1,null]];
  issues = rec.map(([si, bid, iss, due, ret], i) => ({ id: 'T' + (i + 1), usn: students[si].usn, bookId: bid,
    issueDate: addDays(t, iss), dueDate: addDays(t, due), returnDate: ret === null ? '' : addDays(t, ret) }));
  issues.filter((x) => !x.returnDate).forEach((x) => { books.find((bk) => bk.id === x.bookId).copies--; });
  saveAll();
}
if (!students || !books || !issues) seedData();

/* ---------- Status logic ---------- */
function txStatus(i) {
  if (i.returnDate) return 'returned';
  if (i.dueDate < today()) return 'overdue';
  if (i.dueDate <= addDays(today(), 2)) return 'due-soon';
  return 'issued';
}
const BADGES = { returned: ['b-ok', 'Returned'], overdue: ['b-red', 'Overdue'], 'due-soon': ['b-warn', 'Due soon'], issued: ['b-blue', 'Issued'] };
const badge = (cls, text) => `<span class="badge ${cls}">${text}</span>`;
const txBadge = (i) => badge(...BADGES[txStatus(i)]);
const studentOf = (usn) => students.find((s) => s.usn === usn);
const bookOf = (id) => books.find((b) => b.id === id);
const activeIssues = (key, val) => issues.filter((i) => !i.returnDate && i[key] === val);

/* ---------- 4. LOGIN & NAVIGATION ---------- */
function showApp() {
  $('#loginPage').classList.add('hidden'); $('#app').classList.remove('hidden');
  renderAll();
}
$('#loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if ($('#loginUser').value.trim() === CREDENTIALS.user && $('#loginPass').value === CREDENTIALS.pass) {
    localStorage.setItem(KEYS.auth, '1'); $('#loginError').textContent = ''; showApp();
  } else $('#loginError').textContent = 'Incorrect username or password.';
});
$('#logoutBtn').addEventListener('click', () => {
  localStorage.removeItem(KEYS.auth); $('#app').classList.add('hidden'); $('#loginPage').classList.remove('hidden');
  $('#loginForm').reset();
});

function go(page) {
  document.querySelectorAll('.page').forEach((p) => p.classList.add('hidden'));
  $('#page-' + page).classList.remove('hidden');
  document.querySelectorAll('#nav button').forEach((b) => b.classList.toggle('active', b.dataset.page === page));
}
$('#nav').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  $('#globalSearch').value = ''; go(b.dataset.page);
});

/* Modal helpers */
const openModal = (id) => $(id).classList.remove('hidden');
const closeModals = () => document.querySelectorAll('.modal').forEach((m) => m.classList.add('hidden'));
document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModals));

/* ---------- 5. STUDENTS (add / edit / search / delete) ---------- */
let editingUsn = null;
$('#sSem').innerHTML = [1,2,3,4,5,6,7,8].map((n) => `<option>${n}</option>`).join('');

const studentRow = (s, actions = true) => `<tr><td><b>${esc(s.name)}</b></td><td>${esc(s.usn)}</td><td>${esc(s.dept)}</td><td>${s.sem}</td><td>${esc(s.sec)}</td>
  <td>${esc(s.email)}</td><td>${esc(s.mobile)}</td><td>${esc(s.address)}</td>
  ${actions ? `<td><button class="btn sm" onclick="editStudent('${s.usn}')">Edit</button><button class="btn sm danger" onclick="deleteStudent('${s.usn}')">Delete</button></td>` : ''}</tr>`;

function renderStudents() {
  const q = $('#studentFilter').value.toLowerCase();
  const list = students.filter((s) => Object.values(s).join(' ').toLowerCase().includes(q));
  $('#studentBody').innerHTML = list.map((s) => studentRow(s)).join('') || `<tr><td colspan="9" class="empty">No students found. Add one with “Add student”.</td></tr>`;
}
$('#studentFilter').addEventListener('input', renderStudents);

$('#addStudentBtn').addEventListener('click', () => {
  editingUsn = null; $('#studentForm').reset(); $('#studentModalTitle').textContent = 'Add student'; openModal('#studentModal');
});
function editStudent(usn) {
  const s = studentOf(usn); editingUsn = usn;
  $('#studentModalTitle').textContent = 'Edit student';
  $('#sName').value = s.name; $('#sUsn').value = s.usn; $('#sDept').value = s.dept; $('#sSem').value = s.sem; $('#sSec').value = s.sec;
  $('#sEmail').value = s.email; $('#sMobile').value = s.mobile; $('#sAddress').value = s.address; openModal('#studentModal');
}
$('#studentForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const rec = { name: $('#sName').value.trim(), usn: $('#sUsn').value.trim().toUpperCase(), dept: $('#sDept').value, sem: Number($('#sSem').value),
    sec: $('#sSec').value, email: $('#sEmail').value.trim(), mobile: $('#sMobile').value.trim(), address: $('#sAddress').value.trim() };
  if (students.some((s) => s.usn === rec.usn && s.usn !== editingUsn)) return toast('A student with this USN already exists.');
  if (editingUsn) {
    issues.forEach((i) => { if (i.usn === editingUsn) i.usn = rec.usn; });   // keep records linked if USN changed
    students[students.findIndex((s) => s.usn === editingUsn)] = rec;
  } else students.push(rec);
  saveAll(); closeModals(); renderAll(); toast(editingUsn ? 'Student updated.' : 'Student added.');
});
function deleteStudent(usn) {
  if (activeIssues('usn', usn).length) return toast('Cannot delete: this student has books to return.');
  if (!confirm('Delete this student record?')) return;
  students = students.filter((s) => s.usn !== usn); saveAll(); renderAll(); toast('Student deleted.');
}

/* ---------- 6. BOOKS (add / edit / search / delete) ---------- */
let editingBookId = null;
const bookStatus = (b) => b.copies === 0 ? badge('b-red', 'Not available') : b.copies <= 1 ? badge('b-warn', 'Low stock') : badge('b-ok', 'Available');
const bookRow = (b, actions = true) => `<tr><td>${esc(b.id)}</td><td><b>${esc(b.title)}</b></td><td>${esc(b.author)}</td><td>${esc(b.publisher)}</td>
  <td>${esc(b.category)}</td><td>${b.copies}</td><td>${bookStatus(b)}</td>
  ${actions ? `<td><button class="btn sm" onclick="editBook('${b.id}')">Edit</button><button class="btn sm danger" onclick="deleteBook('${b.id}')">Delete</button></td>` : ''}</tr>`;

function renderBooks() {
  const q = $('#bookFilter').value.toLowerCase();
  const list = books.filter((b) => Object.values(b).join(' ').toLowerCase().includes(q));
  $('#bookBody').innerHTML = list.map((b) => bookRow(b)).join('') || `<tr><td colspan="8" class="empty">No books found. Add one with “Add book”.</td></tr>`;
}
$('#bookFilter').addEventListener('input', renderBooks);

$('#addBookBtn').addEventListener('click', () => {
  editingBookId = null; $('#bookForm').reset(); $('#bookModalTitle').textContent = 'Add book';
  $('#bId').value = 'B' + String(books.length + 1).padStart(3, '0'); openModal('#bookModal');
});
function editBook(id) {
  const b = bookOf(id); editingBookId = id; $('#bookModalTitle').textContent = 'Edit book';
  $('#bId').value = b.id; $('#bTitle').value = b.title; $('#bAuthor').value = b.author;
  $('#bPublisher').value = b.publisher; $('#bCategory').value = b.category; $('#bCopies').value = b.copies; openModal('#bookModal');
}
$('#bookForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const rec = { id: $('#bId').value.trim().toUpperCase(), title: $('#bTitle').value.trim(), author: $('#bAuthor').value.trim(),
    publisher: $('#bPublisher').value.trim(), category: $('#bCategory').value.trim(), copies: Number($('#bCopies').value) };
  if (books.some((b) => b.id === rec.id && b.id !== editingBookId)) return toast('This Book ID already exists.');
  if (editingBookId) {
    issues.forEach((i) => { if (i.bookId === editingBookId) i.bookId = rec.id; });
    books[books.findIndex((b) => b.id === editingBookId)] = rec;
  } else books.push(rec);
  saveAll(); closeModals(); renderAll(); toast(editingBookId ? 'Book updated.' : 'Book added.');
});
function deleteBook(id) {
  if (activeIssues('bookId', id).length) return toast('Cannot delete: copies of this book are issued.');
  if (!confirm('Delete this book?')) return;
  books = books.filter((b) => b.id !== id); saveAll(); renderAll(); toast('Book deleted.');
}

/* ---------- 7. ISSUE & RETURN ---------- */
function fillIssueForm() {
  $('#issueUsn').innerHTML = students.map((s) => `<option value="${esc(s.usn)}">${esc(s.usn)} – ${esc(s.name)}</option>`).join('');
  $('#issueBook').innerHTML = books.filter((b) => b.copies > 0).map((b) => `<option value="${esc(b.id)}">${esc(b.id)} – ${esc(b.title)} (${b.copies} left)</option>`).join('');
}
$('#issueDate').value = today(); $('#dueDate').value = addDays(today(), 14);
$('#issueDate').addEventListener('change', () => { $('#dueDate').value = addDays($('#issueDate').value, 14); });

$('#issueForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const usn = $('#issueUsn').value, bookId = $('#issueBook').value, issueDate = $('#issueDate').value, dueDate = $('#dueDate').value;
  const book = bookOf(bookId);
  if (!book || book.copies < 1) return toast('No copies available for this book.');
  if (dueDate < issueDate) return toast('Due date cannot be before the issue date.');
  if (activeIssues('usn', usn).some((i) => i.bookId === bookId)) return toast('This student already has this book.');
  book.copies--;
  issues.push({ id: 'T' + Date.now(), usn, bookId, issueDate, dueDate, returnDate: '' });
  saveAll(); renderAll(); toast('Book issued.');
});
function returnBook(id) {
  const rec = issues.find((i) => i.id === id); rec.returnDate = today();
  bookOf(rec.bookId).copies++; saveAll(); renderAll(); toast('Book returned.');
}
function renderTransactions() {
  const f = $('#txFilter').value;
  const list = issues.filter((i) => f === 'all' || (f === 'pending' && !i.returnDate) || (f === 'overdue' && txStatus(i) === 'overdue') || (f === 'returned' && i.returnDate))
    .slice().reverse();
  $('#txBody').innerHTML = list.map((i) => {
    const s = studentOf(i.usn), b = bookOf(i.bookId);
    return `<tr><td>${esc(s ? s.name : i.usn)}<br><small class="muted">${esc(i.usn)}</small></td><td>${esc(b ? b.title : i.bookId)}</td>
      <td>${i.issueDate}</td><td>${i.dueDate}</td><td>${i.returnDate || '—'}</td><td>${txBadge(i)}</td>
      <td>${i.returnDate ? '' : `<button class="btn sm primary" onclick="returnBook('${i.id}')">Return</button>`}</td></tr>`;
  }).join('') || `<tr><td colspan="7" class="empty">No records match this filter.</td></tr>`;
}
$('#txFilter').addEventListener('change', renderTransactions);

/* ---------- 8. DASHBOARD & NOTIFICATIONS ---------- */
function getNotifications() {
  return issues.filter((i) => !i.returnDate && ['overdue', 'due-soon'].includes(txStatus(i))).map((i) => {
    const s = studentOf(i.usn), b = bookOf(i.bookId), late = txStatus(i) === 'overdue';
    const days = Math.round((new Date(today()) - new Date(i.dueDate)) / 864e5);
    return { late, days, text: `${b ? b.title : i.bookId} – ${s ? s.name : i.usn} (${i.usn})`,
      detail: late ? `Overdue by ${days} day${days === 1 ? '' : 's'} (was due ${i.dueDate})` : `Due ${i.dueDate === today() ? 'today' : 'on ' + i.dueDate}` };
  }).sort((a, b) => b.late - a.late || b.days - a.days);
}
const noteHtml = (n) => `<div class="note ${n.late ? 'red' : 'warn'}"><span>${n.late ? '⚠️' : '⏰'}</span><div><b>${esc(n.text)}</b><br><small>${n.detail}</small></div></div>`;

function renderDashboard() {
  const issued = issues.filter((i) => !i.returnDate).length, avail = books.reduce((t, b) => t + b.copies, 0);
  $('#stStudents').textContent = students.length; $('#stBooks').textContent = avail + issued;
  $('#stIssued').textContent = issued; $('#stAvail').textContent = avail;
  const notes = getNotifications();
  $('#dashAlerts').innerHTML = notes.slice(0, 4).map(noteHtml).join('') || '<p class="muted">Nothing is overdue or due soon.</p>';
  $('#dashRecent').innerHTML = `<table><tbody>${issues.slice(-5).reverse().map((i) => `<tr><td>${esc((bookOf(i.bookId) || {}).title || i.bookId)}<br><small class="muted">${esc(i.usn)}</small></td><td>${txBadge(i)}</td></tr>`).join('')}</tbody></table>`;
}
function renderNotifications() {
  const notes = getNotifications();
  $('#notifCount').textContent = notes.length; $('#notifCount').classList.toggle('hidden', !notes.length);
  $('#notifList').innerHTML = notes.map(noteHtml).join('') || '<p class="empty">All clear – no overdue or upcoming due dates.</p>';
}

/* ---------- 9. GLOBAL SEARCH (students + books) ---------- */
$('#globalSearch').addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  if (!q) return go(document.querySelector('#nav button.active').dataset.page);
  const ms = students.filter((s) => `${s.name} ${s.usn} ${s.dept} ${s.email}`.toLowerCase().includes(q));
  const mb = books.filter((b) => `${b.id} ${b.title} ${b.author} ${b.category}`.toLowerCase().includes(q));
  $('#searchStudents').innerHTML = ms.length ? `<div class="table-wrap"><table><thead><tr><th>Name</th><th>USN</th><th>Dept</th><th>Sem</th><th>Sec</th><th>Email</th><th>Mobile</th><th>Address</th></tr></thead><tbody>${ms.map((s) => studentRow(s, false)).join('')}</tbody></table></div>` : '<p class="muted">No matching students.</p>';
  $('#searchBooks').innerHTML = mb.length ? `<div class="table-wrap"><table><thead><tr><th>ID</th><th>Title</th><th>Author</th><th>Publisher</th><th>Category</th><th>Available</th><th>Status</th></tr></thead><tbody>${mb.map((b) => bookRow(b, false)).join('')}</tbody></table></div>` : '<p class="muted">No matching books.</p>';
  document.querySelectorAll('.page').forEach((p) => p.classList.add('hidden')); $('#page-search').classList.remove('hidden');
});

/* ---------- 10. START-UP ---------- */
function renderAll() {
  renderDashboard(); renderStudents(); renderBooks(); fillIssueForm(); renderTransactions(); renderNotifications();
}
if (localStorage.getItem(KEYS.auth)) showApp();
// Supabase Database Connection
const SUPABASE_URL = "https://frttqsskamdzwbgvaxpl.supabase.co";
const SUPABASE_KEY = "sb_publishable_4NjM4QMyDkclx70BiG5stQ_hI4UzcqR";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("Supabase connected successfully!");   // stay logged in after refresh
