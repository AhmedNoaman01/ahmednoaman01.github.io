// Ahmed Noaman — personal site behaviour
// Small and dependency-free: portrait swap, role ticker, lane tabs, scroll reveal.

(function () {
  'use strict';

  /* ---------- portrait: show the photo when the file exists ---------- */
  var portraitImg = document.getElementById('portraitImg');
  var portraitFrame = document.getElementById('portrait');
  if (portraitImg && portraitFrame) {
    var showPortrait = function () {
      if (portraitImg.naturalWidth > 0) portraitFrame.classList.add('is-loaded');
    };
    if (portraitImg.complete) {
      showPortrait();
    } else {
      portraitImg.addEventListener('load', showPortrait);
      portraitImg.addEventListener('error', function () {
        portraitFrame.classList.remove('is-loaded');
      });
    }
  }

  /* ---------- hero role ticker ---------- */
  var roles = ['Data Analyst', 'Data Engineer', 'BI Developer'];
  var roleText = document.getElementById('roleText');
  var roleCount = document.getElementById('roleCount');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (roleText) {
    if (reduceMotion) {
      roleText.textContent = roles[0];
    } else {
      var roleIndex = 0;
      var charIndex = roles[0].length;
      var deleting = false;

      var tick = function () {
        var word = roles[roleIndex];
        if (!deleting) {
          charIndex++;
          roleText.textContent = word.slice(0, charIndex);
          if (charIndex >= word.length) {
            deleting = true;
            return setTimeout(tick, 2100);
          }
          return setTimeout(tick, 78);
        }
        charIndex--;
        roleText.textContent = word.slice(0, Math.max(charIndex, 0));
        if (charIndex <= 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          if (roleCount) roleCount.textContent = String(roleIndex + 1).padStart(2, '0');
          return setTimeout(tick, 320);
        }
        return setTimeout(tick, 40);
      };
      setTimeout(tick, 2400);
    }
  }

  /* ---------- lane tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.lane-tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.lane-panel'));

  var selectTab = function (index, focus) {
    tabs.forEach(function (tab, i) {
      var active = i === index;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.setAttribute('tabindex', active ? '0' : '-1');
      if (panels[i]) panels[i].hidden = !active;
      if (panels[i]) panels[i].classList.toggle('is-active', active);
    });
    if (focus && tabs[index]) tabs[index].focus();
  };

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(i); });
    tab.addEventListener('keydown', function (event) {
      var next = null;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (i + 1) % tabs.length;
      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== null) {
        event.preventDefault();
        selectTab(next, true);
      }
    });
  });
  if (tabs.length) selectTab(0);


  /* ---------- pull cord: light / dark ---------- */
  var cord = document.getElementById('cord');
  var root = document.documentElement;

  var applyTheme = function (theme) {
    root.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f4f1ea' : '#0a0b0a');
    if (cord) {
      cord.setAttribute('aria-checked', theme === 'light' ? 'true' : 'false');
      cord.setAttribute('aria-label', theme === 'light' ? 'Pull the cord for dark mode' : 'Pull the cord for light mode');
    }
  };

  if (cord) {
    applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
    cord.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try { localStorage.setItem('an-theme', next); } catch (e) {}
      cord.classList.remove('is-pulling');
      void cord.offsetWidth;
      cord.classList.add('is-pulling');
      setTimeout(function () { cord.classList.remove('is-pulling'); }, 220);
    });
  }

  /* ---------- scroll reveal (content is never left hidden) ---------- */
  var targets = document.querySelectorAll('.section-head, .stat, .project, .tl-item, .edu-card, .contact-inner');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealed = [];
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    targets.forEach(function (el) {
      var box = el.getBoundingClientRect();
      // only hide what starts below the fold; anything already on screen stays put
      if (box.top > window.innerHeight * 0.9) {
        el.classList.add('reveal');
        observer.observe(el);
        revealed.push(el);
      }
    });

    // safety net: anything on screen that the observer somehow missed still shows
    setTimeout(function () {
      revealed.forEach(function (el) {
        var box = el.getBoundingClientRect();
        if (box.top < window.innerHeight && box.bottom > 0) {
          el.classList.add('is-in');
          observer.unobserve(el);
        }
      });
    }, 2500);
  }
})();
