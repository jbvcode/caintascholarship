// ============================================================
// student-sidebar.js — Renders sidebar + topbar for student pages
// ============================================================
function renderStudentShell(activeItem) {
  const student = requireStudentAuth();
  if (!student) return null;

  const name = student.first_name + ' ' + student.last_name;
  const el = document.getElementById('topbar-user');
  if (el) el.textContent = name;

  const nav = [
    { section: 'Student Portal' },
    { label: 'Dashboard',     icon: 'bi-speedometer2',          href: 'dashboard.html' },
    { label: 'Apply',         icon: 'bi-file-earmark-plus-fill', href: 'apply.html' },
    { label: 'My Status',     icon: 'bi-clock-history',          href: 'status.html' },
    { label: 'Disbursements', icon: 'bi-cash-stack',             href: 'disbursements.html' },
    { label: 'Renewal',       icon: 'bi-arrow-clockwise',        href: 'renewal.html' },
  ];

  const sidebar = document.getElementById('sidebar');
  if (sidebar) {
    sidebar.innerHTML = nav.map(item => {
      if (item.section) return `<div class="nav-section-label">${item.section}</div>`;
      return `<a class="nav-item ${item.label === activeItem ? 'active' : ''}" href="${item.href}">
        <i class="bi ${item.icon}"></i> ${item.label}
      </a>`;
    }).join('');
  }
  return student;
}
