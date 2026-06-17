// ================================================================
// mobile-nav.js — Hamburger menu for mobile
// Uses plain HTML spans for the icon (no font dependency)
// ================================================================

(function () {

  function initMobileNav() {
    var sidebar = document.getElementById('sidebar');
    var topbar  = document.querySelector('.topbar');
    if (!sidebar || !topbar) return;

    // ── Create overlay ──────────────────────────────────────────
    var overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    overlay.id = 'sidebar-overlay';
    document.body.appendChild(overlay);

    // ── Create hamburger button (uses spans, NOT icon font) ─────
    var btn = document.createElement('button');
    btn.className = 'hamburger-btn';
    btn.id = 'hamburger-btn';
    btn.setAttribute('aria-label', 'Toggle menu');
    btn.innerHTML = '<span></span><span></span><span></span>';

    // Insert as FIRST child of topbar (left side)
    topbar.insertBefore(btn, topbar.firstChild);

    // ── Open / Close ────────────────────────────────────────────
    function openSidebar() {
      sidebar.classList.add('open');
      overlay.classList.add('show');
      btn.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeSidebar() {
      sidebar.classList.remove('open');
      overlay.classList.remove('show');
      btn.classList.remove('open');
      document.body.style.overflow = '';
    }

    btn.addEventListener('click', function() {
      if (sidebar.classList.contains('open')) {
        closeSidebar();
      } else {
        openSidebar();
      }
    });

    // Close on overlay click
    overlay.addEventListener('click', closeSidebar);

    // Close when nav item clicked (page navigation)
    sidebar.addEventListener('click', function(e) {
      var navItem = e.target.closest('.nav-item');
      if (navItem) closeSidebar();
    });

    // Close on ESC key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') closeSidebar();
    });

    // Close when resized to desktop
    window.addEventListener('resize', function() {
      if (window.innerWidth > 768) closeSidebar();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMobileNav);
  } else {
    initMobileNav();
  }

})();
