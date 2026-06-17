// ============================================================
// config.js — Supabase client + shared utilities
// Loaded AFTER supabase UMD CDN on every page
// ============================================================

// ── YOUR SUPABASE CREDENTIALS ─────────────────────────────────
// Update these 2 values with your actual Supabase credentials
var SUPABASE_URL      = 'https://jioykjrecggkwepkxpug.supabase.co';
var SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imppb3lranJlY2dna3dlcGt4cHVnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzODIzNDMsImV4cCI6MjA5NTk1ODM0M30.cT7h826scBlq-c3z-e8ruSiZsVG51aVoZUoeabOGJ3M';
var GROQ_API_KEY      = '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';

// ── Lazy Supabase client (created once, reused) ───────────────
var _sbClient = null;
function getClient() {
  if (!_sbClient) {
    _sbClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return _sbClient;
}
// Alias so existing code using `sb.from(...)` still works
var sb = { 
  from: function(table) { return getClient().from(table); },
  storage: { from: function(b) { return getClient().storage.from(b); } }
};

// ── Path-aware root ───────────────────────────────────────────
var _pathParts    = window.location.pathname.split('/').filter(Boolean);
var _inSubfolder  = _pathParts.length >= 2;
var _root         = _inSubfolder ? '../' : './';

// ── Auth guards ───────────────────────────────────────────────
function requireStaffAuth(allowedRoles) {
  allowedRoles = allowedRoles || ['admin','officer','cashier'];
  var user = JSON.parse(sessionStorage.getItem('staff_user') || 'null');
  if (!user || allowedRoles.indexOf(user.role) === -1) {
    window.location.href = _root + 'login.html';
    return null;
  }
  return user;
}

function requireStudentAuth() {
  var student = JSON.parse(sessionStorage.getItem('student_user') || 'null');
  if (!student) {
    window.location.href = _root + 'student/login.html';
    return null;
  }
  return student;
}

function staffLogout() {
  sessionStorage.removeItem('staff_user');
  window.location.href = _root + 'login.html';
}

function studentLogout() {
  sessionStorage.removeItem('student_user');
  window.location.href = _root + 'student/login.html?logout=1';
}

// ── Password hashing (SHA-256) ────────────────────────────────
async function hashPassword(pass) {
  var enc = new TextEncoder().encode(pass);
  var buf = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf)).map(function(b){
    return b.toString(16).padStart(2,'0');
  }).join('');
}

// ── Toast notification ────────────────────────────────────────
function showToast(msg, type) {
  type = type || 'success';
  var t = document.getElementById('_toast');
  if (!t) {
    t = document.createElement('div');
    t.id = '_toast';
    t.style.cssText = [
      'position:fixed','bottom:24px','left:50%','transform:translateX(-50%)',
      'padding:11px 22px','border-radius:30px','font-size:13px','font-weight:500',
      'z-index:99999','display:none','align-items:center','gap:8px',
      'box-shadow:0 4px 20px rgba(0,0,0,.22)','font-family:inherit',
      'white-space:nowrap','max-width:90vw'
    ].join(';');
    document.body.appendChild(t);
  }
  var colors = { success:'#16a34a', danger:'#dc2626', warning:'#d97706', info:'#1A3A6B' };
  var icons  = { success:'bi-check-circle-fill', danger:'bi-exclamation-circle-fill', warning:'bi-exclamation-triangle-fill', info:'bi-info-circle-fill' };
  t.style.background = colors[type] || colors.info;
  t.style.color = '#fff';
  t.innerHTML = '<i class="bi ' + (icons[type]||icons.info) + '"></i> ' + msg;
  t.style.display = 'flex';
  clearTimeout(t._timer);
  t._timer = setTimeout(function(){ t.style.display = 'none'; }, 3500);
}

// ── Modal helpers ─────────────────────────────────────────────
function openModal(id) {
  var el = document.getElementById(id);
  if (el) el.classList.add('show');
}
function closeModal(id) {
  var el = document.getElementById(id);
  if (el) el.classList.remove('show');
}

// ── Format helpers ────────────────────────────────────────────
function fmt(n) {
  return '₱' + parseFloat(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 });
}
function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-PH', { year:'numeric', month:'short', day:'numeric' });
}
function fmtDateTime(d) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-PH', { year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });
}

// ── Status badge ──────────────────────────────────────────────
function statusBadge(status) {
  var map = {
    pending:    ['badge-pending',   'Pending'],
    for_review: ['badge-review',    'For Review'],
    approved:   ['badge-approved',  'Approved'],
    rejected:   ['badge-rejected',  'Rejected'],
    incomplete: ['badge-incomplete','Incomplete'],
    active:     ['badge-active',    'Active'],
    inactive:   ['badge-inactive',  'Inactive'],
    released:   ['badge-released',  'Released'],
    passed:     ['badge-approved',  'Passed'],
    failed:     ['badge-rejected',  'Failed']
  };
  var entry = map[status] || ['badge-inactive', status || '—'];
  return '<span class="badge ' + entry[0] + '">' + entry[1] + '</span>';
}

// ── Topbar user display ───────────────────────────────────────
function setTopbarUser(name, role) {
  var el = document.getElementById('topbar-user');
  if (el) el.textContent = name + (role ? ' · ' + role.charAt(0).toUpperCase() + role.slice(1) : '');
}

// ── Close modal on backdrop click ────────────────────────────
document.addEventListener('click', function(e) {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('show');
  }
});
