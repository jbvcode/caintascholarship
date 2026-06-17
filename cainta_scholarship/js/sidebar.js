// ============================================================
// sidebar.js — Renders sidebar + topbar for staff pages
// ============================================================

function renderStaffShell(activeItem) {
  const user = requireStaffAuth();
  if (!user) return null;

  setTopbarUser(user.full_name, user.role);

  // Use relative paths so it works on any host/subdirectory
  const navConfig = {
    admin: [
      { section: 'Main' },
      { label: 'Dashboard',      icon: 'bi-speedometer2',          href: '../admin/dashboard.html' },
      { label: 'Scholars',       icon: 'bi-people-fill',            href: '../admin/scholars.html' },
      { label: 'Applications',   icon: 'bi-file-earmark-text-fill', href: '../admin/applications.html' },
      { label: 'Disbursements',  icon: 'bi-cash-stack',             href: '../admin/disbursements.html' },
      { section: 'Programs' },
      { label: 'Exam Scheduling',icon: 'bi-calendar2-check-fill',   href: '../admin/exams.html' },
      { label: 'Renewals',       icon: 'bi-arrow-clockwise',        href: '../admin/renewals.html' },
      { section: 'Admin Tools' },
      { label: 'Reports',        icon: 'bi-bar-chart-fill',          href: '../admin/reports.html' },
      { label: 'Users',          icon: 'bi-shield-fill',             href: '../admin/users.html' },
      { label: 'Manage Accounts',icon: 'bi-person-fill-gear',        href: '../admin/accounts.html' },
    ],
    officer: [
      { section: 'Officer Panel' },
      { label: 'Applications',   icon: 'bi-file-earmark-text-fill', href: '../officer/applications.html' },
      { label: 'Exam Scheduling',icon: 'bi-calendar2-check-fill',   href: '../officer/exams.html' },
      { label: 'Renewals',       icon: 'bi-arrow-clockwise',        href: '../officer/renewals.html' },
    ],
    cashier: [
      { section: 'Cashier' },
      { label: 'Counter',        icon: 'bi-cash-register',           href: '../cashier/dashboard.html' },
      { label: 'Disbursements',  icon: 'bi-cash-stack',              href: '../cashier/disbursements.html' },
    ],
  };

  const nav = navConfig[user.role] || navConfig.admin;
  const navHTML = nav.map(item => {
    if (item.section) return `<div class="nav-section-label">${item.section}</div>`;
    const isActive = item.label === activeItem ? 'active' : '';
    return `<a class="nav-item ${isActive}" href="${item.href}"><i class="bi ${item.icon}"></i> ${item.label}</a>`;
  }).join('');

  document.getElementById('sidebar').innerHTML = navHTML;
  return user;
}
