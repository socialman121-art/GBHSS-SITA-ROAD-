/* =============================================================
   GBHSS SITA ROAD — script.js
   Vanilla JavaScript only. No frameworks, no backend, no APIs.
   ============================================================= */

document.addEventListener('DOMContentLoaded', function () {

  /* -----------------------------------------------------------
     1. MOBILE NAVIGATION TOGGLE
     ----------------------------------------------------------- */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = mainNav.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    // Close mobile menu after a link is tapped
    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mainNav.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* -----------------------------------------------------------
     2. ACTIVE NAV LINK ON SCROLL
     ----------------------------------------------------------- */
  var sections = document.querySelectorAll('main section[id]');
  var navLinks = document.querySelectorAll('.main-nav a');
  if ('IntersectionObserver' in window && sections.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.getAttribute('id');
          navLinks.forEach(function (link) {
            link.classList.toggle('active', link.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (sec) { observer.observe(sec); });
  }

  /* -----------------------------------------------------------
     3. BACK TO TOP BUTTON
     ----------------------------------------------------------- */
  var backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', function () {
      backToTop.classList.toggle('show', window.scrollY > 500);
    });
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* -----------------------------------------------------------
     4. GENERIC LIVE SEARCH
     Works for both the Staff directory and the Notices list.
     Add data-search-target="CSS_SELECTOR" and data-search-fields
     ("comma,separated,css,selectors,inside,each,card") on any
     input to reuse this for a new section later.
     ----------------------------------------------------------- */
  function setupSearch(inputId, cardSelector, fieldSelectors, emptyStateId) {
    var input = document.getElementById(inputId);
    if (!input) return;
    var emptyState = emptyStateId ? document.getElementById(emptyStateId) : null;

    function runFilter() {
      var query = input.value.trim().toLowerCase();
      var cards = document.querySelectorAll(cardSelector);
      var visibleCount = 0;
      cards.forEach(function (card) {
        var haystack = fieldSelectors.map(function (sel) {
          var el = card.querySelector(sel);
          return el ? el.textContent.toLowerCase() : '';
        }).join(' ');
        var match = query === '' || haystack.indexOf(query) !== -1;
        card.style.display = match ? '' : 'none';
        if (match) visibleCount++;
      });
      if (emptyState) emptyState.classList.toggle('show', visibleCount === 0);
    }
    input.addEventListener('input', runFilter);
  }

  setupSearch('staffSearchInput', '.staff-card', ['.staff-name', '.designation', '.staff-subject'], 'staffNoResults');
  setupSearch('noticeSearchInput', '.notice-card', ['.notice-title', '.notice-desc'], 'noticeNoResults');

  /* -----------------------------------------------------------
     5. TIMETABLE — day tabs + class filter
     Every row in the table has data-day="Monday" and
     data-class="VI" (etc). To add more schedule rows, just
     copy a <tr> in index.html and edit the text + data attributes.
     ----------------------------------------------------------- */
  var dayTabs = document.querySelectorAll('.day-tab');
  var classFilter = document.getElementById('ttClassFilter');
  var ttRows = document.querySelectorAll('#timetableBody tr');
  var ttEmpty = document.getElementById('ttEmpty');
  var currentDay = 'Monday';

  function applyTimetableFilter() {
    var selectedClass = classFilter ? classFilter.value : 'all';
    var visible = 0;
    ttRows.forEach(function (row) {
      var dayMatch = row.getAttribute('data-day') === currentDay;
      var classMatch = selectedClass === 'all' || row.getAttribute('data-class') === selectedClass;
      var show = dayMatch && classMatch;
      row.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    if (ttEmpty) ttEmpty.classList.toggle('show', visible === 0);
  }

  dayTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      dayTabs.forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      currentDay = tab.getAttribute('data-day');
      applyTimetableFilter();
    });
  });
  if (classFilter) classFilter.addEventListener('change', applyTimetableFilter);
  if (ttRows.length) applyTimetableFilter();

  /* -----------------------------------------------------------
     6. NOTICES — Read More / Read Less toggle
     ----------------------------------------------------------- */
  document.querySelectorAll('.read-more-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var full = btn.closest('.notice-card').querySelector('.notice-full');
      if (!full) return;
      var isOpen = full.classList.toggle('show');
      btn.textContent = isOpen ? 'Read Less ▲' : 'Read More ▼';
    });
  });

  /* -----------------------------------------------------------
     7. GALLERY — category filter + lightbox
     ----------------------------------------------------------- */
  var galleryFilters = document.querySelectorAll('.g-filter');
  var galleryItems = document.querySelectorAll('.gallery-item');

  function applyGalleryFilter(category) {
    galleryItems.forEach(function (item) {
      var show = category === 'all' || item.getAttribute('data-category') === category;
      item.classList.toggle('show', show);
    });
  }
  galleryFilters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      galleryFilters.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      applyGalleryFilter(btn.getAttribute('data-filter'));
    });
  });
  if (galleryItems.length) applyGalleryFilter('all');

  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var lightboxClose = document.getElementById('lightboxClose');

  function openLightbox(item) {
    if (!lightbox) return;
    var img = item.querySelector('img');
    var caption = item.querySelector('.gallery-cap');
    lightboxImg.innerHTML = '';
    if (img && img.getAttribute('src')) {
      var clone = img.cloneNode(true);
      clone.style.width = '100%';
      clone.style.height = '100%';
      clone.style.objectFit = 'cover';
      lightboxImg.appendChild(clone);
    }
    lightboxCaption.textContent = caption ? caption.textContent : '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }
  galleryItems.forEach(function (item) {
    item.addEventListener('click', function () { openLightbox(item); });
  });
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
  });

  /* -----------------------------------------------------------
     8. CONTACT FORM — client-side only (no backend / no paid API)
     This validates the form and shows a success message.
     To actually receive messages by email for free, connect this
     form's "action" to a free service such as Formspree or
     Getform (both have free tiers) — see the comment in index.html
     above the <form> tag for the exact spot to edit.
     ----------------------------------------------------------- */
  var contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('cfName');
      var email = document.getElementById('cfEmail');
      var message = document.getElementById('cfMessage');
      var msgBox = document.getElementById('contactFormMsg');

      if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
        msgBox.textContent = 'Please fill in your name, email, and message.';
        msgBox.className = 'form-msg error';
        return;
      }
      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email.value.trim())) {
        msgBox.textContent = 'Please enter a valid email address.';
        msgBox.className = 'form-msg error';
        return;
      }

      msgBox.textContent = 'Thank you! Your message has been prepared. (This demo form does not send email yet — connect it to a free service like Formspree to receive real messages.)';
      msgBox.className = 'form-msg success';
      contactForm.reset();
    });
  }

  /* -----------------------------------------------------------
     9. SET FOOTER YEAR AUTOMATICALLY
     ----------------------------------------------------------- */
  var yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

});
