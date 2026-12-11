/*
 * The Unit 1 Math Toolkit on every game page, in place of a calculator (Unit 1 is calculator-free).
 * A "Toolkit" button in the top bar opens a panel with the same three resources as the printed
 * U1 Toolkit: the 12 × 12 multiplication chart (perfect squares shaded on the diagonal),
 * the perfect squares and square roots table (1 to 15), and the factors of 1 to 100.
 * Every number is worked out here, so it can't have a typo.
 *
 * TO TURN THE TOOLKIT OFF FOR THE WHOLE SITE (for example before the test):
 * change ENABLED to false below, commit, and push. GitHub Pages updates within a few minutes.
 */
(function () {
  'use strict';
  var ENABLED = true;

  // ---------- The data ----------
  var chart = [], squares = [], factors = [], r, c, n, d;
  for (r = 1; r <= 12; r++) { var row = []; for (c = 1; c <= 12; c++) row.push(r * c); chart.push(row); }
  for (n = 1; n <= 15; n++) squares.push([n, n * n]);
  for (n = 1; n <= 100; n++) { var list = []; for (d = 1; d <= n; d++) if (n % d === 0) list.push(d); factors.push([n, list]); }
  // Exposed for automated checks; the page does not need it.
  window.U1Toolkit = { chart: chart, squares: squares, factors: factors };

  var bar = typeof document !== 'undefined' && document.querySelector ? document.querySelector('.topbar') : null;
  if (!ENABLED || !bar || document.body.classList.contains('teacher-page')) return;

  // ---------- The three pages ----------
  function chartHtml() {
    var h = '<table class="tk-chart"><caption class="sr-only">Multiplication chart from 1 × 1 to 12 × 12. The perfect squares are on the diagonal.</caption>' +
      '<thead><tr><th scope="col"><span aria-hidden="true">×</span><span class="sr-only">times</span></th>';
    for (c = 1; c <= 12; c++) h += '<th scope="col">' + c + '</th>';
    h += '</tr></thead><tbody>';
    for (r = 1; r <= 12; r++) {
      h += '<tr><th scope="row">' + r + '</th>';
      for (c = 1; c <= 12; c++) h += '<td' + (r === c ? ' class="tk-square"' : '') + '>' + chart[r - 1][c - 1] + '</td>';
      h += '</tr>';
    }
    return h + '</tbody></table><p class="tk-note">The shaded diagonal shows the perfect squares: 7 × 7 = 49, so √49 = 7.</p>';
  }
  function squaresHtml() {
    var h = '<table class="tk-squares"><caption>Perfect Squares and Square Roots</caption><thead><tr><th scope="col">n</th><th scope="col">n²</th><th scope="col">√(n²)</th></tr></thead><tbody>';
    squares.forEach(function (s) { h += '<tr><td>' + s[0] + '</td><td>' + s[1] + '</td><td>√' + s[1] + ' = ' + s[0] + '</td></tr>'; });
    return h + '</tbody></table>';
  }
  function factorsHtml() {
    return '<h3 class="tk-sub">Factors of 1 to 100</h3><ul class="tk-factors">' + factors.map(function (fct) {
      var sq = Math.round(Math.sqrt(fct[0]));
      return '<li' + (sq * sq === fct[0] ? ' class="tk-square"' : '') + '><strong>' + fct[0] + ':</strong> ' + fct[1].join(', ') + '</li>';
    }).join('') + '</ul><p class="tk-note">Shaded numbers are perfect squares. They have an odd number of factors.</p>';
  }
  var PAGES = [['chart', '× Chart', chartHtml], ['squares', 'Squares', squaresHtml], ['factors', 'Factors', factorsHtml]];

  // ---------- The panel ----------
  var toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'calc-toggle tk-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'tk-panel');
  toggle.setAttribute('aria-label', 'Toolkit');
  toggle.innerHTML = '<span aria-hidden="true">📋</span><span class="calc-toggle-text"> Toolkit</span>';
  bar.insertBefore(toggle, bar.querySelector('.score'));

  var panel = document.createElement('section');
  panel.id = 'tk-panel';
  panel.className = 'calc-panel tk-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'false');
  panel.setAttribute('aria-label', 'Math Toolkit');
  panel.innerHTML =
    '<div class="calc-head"><span class="calc-title">Math Toolkit</span>' +
    '<button type="button" class="calc-close" aria-label="Close the toolkit">✕</button></div>' +
    '<div class="tk-tabs">' + PAGES.map(function (p, i) {
      return '<button type="button" class="tk-tab" data-page="' + i + '" aria-pressed="' + (i === 0) + '">' + p[1] + '</button>';
    }).join('') + '</div>' +
    '<div class="tk-body" tabindex="0" aria-live="polite"></div>';
  document.body.appendChild(panel);

  var body = panel.querySelector('.tk-body');
  var tabs = panel.querySelectorAll('.tk-tab');
  function show(i) {
    body.innerHTML = PAGES[i][2]();
    body.scrollTop = 0;
    for (var k = 0; k < tabs.length; k++) tabs[k].setAttribute('aria-pressed', String(k === i));
  }
  function open() {
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.classList.add('on');
    // Leave room so the question can scroll up above the panel (it covers the bottom of the screen).
    document.body.style.paddingBottom = (panel.offsetHeight + 16) + 'px';
    panel.querySelector('.tk-tab[aria-pressed="true"]').focus({ preventScroll: true });
  }
  function close() {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.classList.remove('on');
    document.body.style.paddingBottom = '';
    toggle.focus({ preventScroll: true });
  }

  show(0);
  toggle.addEventListener('click', function () { if (panel.hidden) open(); else close(); });
  panel.querySelector('.calc-close').addEventListener('click', close);
  panel.querySelector('.tk-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('.tk-tab');
    if (b) show(+b.getAttribute('data-page'));
  });
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
