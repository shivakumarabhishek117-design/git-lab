# 📚 Granthalaya – Library Management System

A web-based library management system built with **HTML, CSS and JavaScript** for a college GitLab group project.
All data is stored in the browser using **Local Storage**, so no server or database is needed.

## 🎯 Objectives
- Replace paper registers with a simple digital system for the college library.
- Track students, books, issuing, returning and availability in one place.
- Give students hands-on practice with Git/GitLab collaboration.

## ✨ Features
| Area | What it does |
|------|--------------|
| Login | Librarian login (demo: `librarian` / `library123`) |
| Dashboard | Total students, total books, issued books, available books, alerts, recent transactions |
| Students | 20 sample students; add, edit, delete, search (Name, USN, Dept, Sem, Sec, Email, Mobile, Address) |
| Books | Book ID, Title, Author, Publisher, Category, Available Copies; add, edit, delete, search |
| Issue & Return | Select student USN + book; records issue date, due date (default 14 days) and return date |
| Status | Colour-coded badges: Issued, Due soon, Overdue, Returned, Available, Low stock, Not available |
| Notifications | Overdue books and books due within 2 days |
| Global search | Top search bar finds students and books together |
| Persistence | Data survives page refresh (Local Storage) |

## 🛠 Technologies
HTML5 · CSS3 (Grid/Flexbox, responsive) · Vanilla JavaScript (ES6) · Local Storage

## 📁 Project structure
```
library-management-system/
├── index.html   # Page layout: login, sections, modals
├── style.css    # Theme, layout, responsive rules
├── script.js    # All logic (numbered sections with comments)
└── README.md
```

## 🚀 Installation
1. Clone: `git clone <your-gitlab-repo-url>`
2. Open the folder: `cd library-management-system`
3. Double-click `index.html` (or use VS Code *Live Server*).
4. Sign in with `librarian` / `library123`.

**Reset sample data:** open browser DevTools → Application → Local Storage → delete keys starting with `lms_`, then refresh.

## 🤝 Contribution guidelines (for 20 students)
1. **Pick an issue** from the GitLab Issue Board and assign it to yourself.
2. **Branch** from `main`: `feature/<short-name>` or `fix/<short-name>` (e.g. `feature/book-export`).
3. **Commit** small and often with clear messages: `Add: fine calculation for overdue books`.
4. **Keep to your area** – script.js is split into numbered sections; edit only the section your issue covers to avoid merge conflicts.
5. **Test** in the browser (add/edit/delete, refresh, mobile width) before pushing.
6. **Open a Merge Request** to `main`, describe the change, and request review from at least one teammate.
7. Never commit directly to `main`. Resolve conflicts locally with `git pull --rebase origin main`.
8. Comment your code and follow the existing style (2-space indent, `camelCase`, sentence-case UI text).

### Suggested team split
Login & security · Student module · Book module · Issue/Return · Dashboard · Notifications · Search · UI/CSS · Responsive testing · Documentation.

### Ideas for future work
Fine calculation, CSV export, student-wise history, barcode scanning, backend with a real database.

## 📄 License
For educational use.
