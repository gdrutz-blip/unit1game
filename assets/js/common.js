/*
 * Shared code for every game at Roz's Moon Base (Grade 8 Unit 1: Number Sense).
 * - Random helpers and a rotating name list (never "Theo").
 * - Answer checking for numbers, scientific notation (a × 10ⁿ in two boxes) and choices.
 * - Number formatting the unit's way: 60 000 000, 0.00045, 4.5 × 10⁻⁴.
 * - Pictures for hints: tables and a number line.
 * - Progress saved in localStorage on this device only.
 * - A round engine: instant feedback, a hint after one wrong try,
 *   the worked solution after a second wrong try.
 * Unit 1 is calculator-free: numbers are kept friendly, and squaring a decimal comes with a tip
 * like the handouts give (72 × 72 = 5184).
 */
(function () {
  'use strict';

  // ---------- Names ----------
  var NAMES = [
    'Sunil', 'Freya', 'Sofia', 'Tavish', 'Marcus', 'Lena', 'Mateo', 'Greta', 'Pablo', 'Isaac',
    'Anwar', 'Juno', 'Wren', 'Odalys', 'Ottilie', 'Bram', 'Zara', 'Jordan', 'Priya', 'Nadia',
    'Leo', 'Kai', 'Amara', 'Kofi', 'Dane', 'Mina', 'Beau', 'Cyrus', 'Rhys', 'Orla', 'Kaito',
    'Aiyana', 'Fatima', 'Omar', 'Mei', 'Ravi', 'Esi', 'Hiro', 'Ayesha', 'Diego'
  ].filter(function (n) { return !/^theo/i.test(n); }); // never use "Theo"

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function pick(arr) { return arr[randInt(0, arr.length - 1)]; }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = randInt(0, i);
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /** Returns a function that hands out names with no repeats until the list runs out. */
  function namePicker() {
    var queue = [];
    return function () {
      if (!queue.length) queue = shuffle(NAMES);
      return queue.pop();
    };
  }

  // ---------- Numbers ----------
  /** Rounds away floating-point noise (0.1 + 0.2 → 0.3) without rounding real digits. */
  function clean(n) { return parseFloat(n.toPrecision(12)); }

  /** A number written out in full, the unit's way: 7100, 60 000 000, 0.00045, 6.2. */
  function num(n) {
    n = clean(n);
    var neg = n < 0, s = Math.abs(n).toFixed(12);
    s = s.replace(/0+$/, '').replace(/\.$/, '');
    var parts = s.split('.');
    if (parts[0].length >= 5) parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (neg ? '−' : '') + parts.join('.');
  }
  /** Short alias used everywhere for small numbers too. */
  var fmt = num;

  var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  /** An exponent in superscript: sup(-4) → ⁻⁴. */
  function sup(n) { return String(n).split('').map(function (c) { return SUP[c] || c; }).join(''); }
  /** 10 to a power, written 10⁵ or 10⁻⁴. */
  function ten(n) { return '10' + sup(n); }
  /** Scientific notation for display: sci(4.5, 5) → 4.5 × 10⁵. */
  function sci(a, n) { return num(a) + ' × ' + ten(n); }
  /** The value of a × 10ⁿ, as exactly as floating point allows. */
  function val(a, n) { return n >= 0 ? clean(a * Math.pow(10, n)) : clean(a / Math.pow(10, -n)); }
  /** Puts a × 10ⁿ in proper form (1 ≤ a < 10). Returns { a, n }. */
  function proper(a, n) {
    if (a === 0) return { a: 0, n: 0 };
    a = clean(a);
    while (Math.abs(a) >= 10) { a = clean(a / 10); n++; }
    while (Math.abs(a) < 1) { a = clean(a * 10); n--; }
    return { a: a, n: n };
  }
  /** A positive number in proper scientific notation: toSci(450000) → { a: 4.5, n: 5 }. */
  function toSci(x) { return proper(x, 0); }

  /** Common typing fixes: real minus signs, spaces, ½. */
  function tidy(raw) {
    return String(raw == null ? '' : raw).toLowerCase()
      .replace(/[−–—]/g, '-').replace(/½/g, '0.5').replace(/¼/g, '0.25').replace(/¾/g, '0.75')
      .replace(/[   ]/g, ' ')
      .trim();
  }

  /**
   * Turns what a student typed into a number, or null if it isn't one.
   * Accepts: 12  −3  0.5  .5  7/2  3 1/2  x = 5  60 000 000  60,000,000  9.0  1,5 (decimal comma)
   */
  function parseNum(raw) {
    var s = tidy(raw);
    if (!s) return null;
    s = s.replace(/^[a-z]+\s*=\s*/, '');                 // "x = 5" → "5"
    s = s.replace(/\s*(m²|m2|cm²|cm2|km|cm|mm|m|kg|g|mg|l|ml|s|min|hours?|times|grains|bacteria|posts|lamps|tiles|areas?)\.?$/, '');
    var mixed = /^(-?)(\d+)\s+(\d+)\/(\d+)$/.exec(s);    // 3 1/2
    if (mixed) return +mixed[4] === 0 ? null : (mixed[1] ? -1 : 1) * (+mixed[2] + mixed[3] / mixed[4]);
    s = s.replace(/\s+/g, '').replace(/^\$/, '');
    s = s.replace(/^(-?\d+),(\d{1,2})$/, '$1.$2');       // 1,5 → 1.5
    s = s.replace(/,(?=\d{3}(?:\D|$))/g, '');            // 1,200 → 1200
    var f = /^(-?)(\d+\.?\d*|\.\d+)\/(\d+\.?\d*)$/.exec(s);
    if (f) return +f[3] === 0 ? null : (f[1] ? -1 : 1) * (f[2] / f[3]);
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
    return parseFloat(s);
  }

  /** Same value, with a tolerance that works for 60 000 000 and for 0.0000006 alike. */
  function same(a, b) {
    if (a == null || b == null) return false;
    var d = Math.abs(a - b), m = Math.max(Math.abs(a), Math.abs(b));
    return d <= 1e-9 * m || d < 1e-12;
  }

  /** Reads the two boxes of a × 10ⁿ (["4.5", "-4"]) into { a, n }, or null. */
  function parseSci(pair) {
    if (!pair || pair.length !== 2) return null;
    var a = parseNum(pair[0]);
    var e = tidy(pair[1]).replace(/\s+/g, '').replace(/^\+/, '');
    if (a === null || !/^-?\d+$/.test(e)) return null;
    return { a: a, n: parseInt(e, 10) };
  }
  function sciSame(x, y) { return !!(x && y) && same(x.a, y.a) && x.n === y.n; }
  function sciValueSame(x, y) {
    if (!x || !y) return false;
    var p = proper(x.a, x.n), q = proper(y.a, y.n);
    return sciSame(p, q);
  }
  function isProper(x) { return x.a >= 1 && x.a < 10; }

  // ---------- Squares and roots (whole numbers) ----------
  function isSquare(n) { var r = Math.round(Math.sqrt(n)); return r * r === n; }
  /** The perfect squares on each side of n: below(40) → 36 (6²), above(40) → 49 (7²). */
  function rootBelow(n) { var r = Math.floor(Math.sqrt(n)); while (r * r > n) r--; while ((r + 1) * (r + 1) <= n) r++; return r; }
  /** Which whole number √n is closer to, by area distance (40 is 4 from 36, 9 from 49 → 6). */
  function closerRoot(n) {
    var lo = rootBelow(n), hi = lo + 1;
    return (n - lo * lo) < (hi * hi - n) ? lo : hi;
  }
  /**
   * The nearest tenth to √n, for a whole number n, worked out with whole numbers only.
   * Returns null when √n sits too close to halfway between two tenths to estimate fairly without a calculator.
   */
  function rootTenth(n) {
    var t = Math.floor(Math.sqrt(n * 100)); // tenths: t/10 ≤ √n
    while (t * t > n * 100) t--;
    while ((t + 1) * (t + 1) <= n * 100) t++;
    if (t * t === n * 100) return t / 10;
    // Midpoint test with hundredths of tenths: compare n with (t + 0.5)² / 100 → 4n·100 vs (2t + 1)²
    var mid2 = (2 * t + 1) * (2 * t + 1); // = 400·(midpoint)²
    var n400 = n * 400;
    // Skip when √n is within 0.015 of the midpoint (the two neighbouring squares are nearly the same distance away).
    var lowEdge = (2 * t + 0.7) * (2 * t + 0.7), highEdge = (2 * t + 1.3) * (2 * t + 1.3);
    if (n400 > lowEdge && n400 < highEdge) return null;
    return n400 < mid2 ? t / 10 : (t + 1) / 10;
  }
  /** The digits tip for squaring a tenth, as the handouts write it: tip(7.2) → "72 × 72 = 5184". */
  function tip(d) {
    var k = Math.round(d * 10);
    return k + ' × ' + k + ' = ' + num(k * k);
  }
  /** A tenth squared, exactly: sq(7.2) → 51.84. */
  function sq(d) { var k = Math.round(d * 10); return k * k / 100; }

  function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }

  // ---------- Progress (this device only) ----------
  var KEY = 'roz-moon-base-u1-progress';
  function loadProgress() {
    try {
      var data = JSON.parse(window.localStorage.getItem(KEY));
      return data && typeof data === 'object' ? data : {};
    } catch (e) {
      return {};
    }
  }
  function saveResult(gameId, stars) {
    var data = loadProgress();
    var prev = data[gameId] || {};
    data[gameId] = {
      done: true,
      best: Math.max(prev.best || 0, stars),
      plays: (prev.plays || 0) + 1
    };
    try { window.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* storage blocked: still playable */ }
    return data[gameId];
  }
  function resetProgress() {
    try { window.localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
  }

  // ---------- Small DOM helpers ----------
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function starsText(n, max) {
    var s = '';
    for (var i = 0; i < max; i++) s += i < n ? '★' : '☆';
    return s;
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function disableAll(root) {
    Array.prototype.forEach.call(root.querySelectorAll('input, button, select'), function (e) { e.disabled = true; });
  }
  /** Shows ✓ or ✗ on an input (or a pair of inputs) and the field's mark span. */
  function markField(i, ok) {
    ['f-' + i, 'f-' + i + '-e'].forEach(function (id) {
      var input = document.getElementById(id);
      if (!input) return;
      input.classList.toggle('right', ok);
      input.classList.toggle('wrong', !ok);
    });
    var mark = document.getElementById('mark-f-' + i);
    if (mark) {
      mark.textContent = ok ? '✓ Right' : '✗ Check this one';
      mark.className = 'mark ' + (ok ? 'right' : 'wrong');
    }
  }

  // ---------- Pictures used in questions and hints ----------
  /** A table: heads = ['Area (m²)', 'Side (m)'], rows = [[36, 6], [49, 7]]. Cells can be HTML. */
  function table(heads, rows) {
    var html = '<table class="ratio-table"><thead><tr>' +
      heads.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>';
    rows.forEach(function (r) {
      html += '<tr>' + r.map(function (c, j) { return j === 0 ? '<th scope="row">' + c + '</th>' : '<td>' + c + '</td>'; }).join('') + '</tr>';
    });
    return html + '</tbody></table>';
  }

  /** Three squares in a row, like the handout's picture: 36 m² (6 m), 40 m² (?), 49 m² (7 m). */
  function sandwich(lo, area, hi, unknown) {
    return table(['Area (m²)', num(lo * lo), num(area), num(hi * hi)],
      [['Side (m)', num(lo), unknown || ('√' + num(area)), num(hi)]]);
  }

  /**
   * Roz's wall number line.
   * o = { min, max, step (labelled ticks), points: [{ x, label, above }] }
   */
  function numberLine(o) {
    var L = 24, R = 456, Yl = 70, W = 480, H = 120;
    var span = o.max - o.min;
    function X(v) { return +(L + 12 + ((v - o.min) / span) * (R - L - 24)).toFixed(1); }
    var s = '<line class="nl-axis" x1="' + L + '" y1="' + Yl + '" x2="' + R + '" y2="' + Yl + '"/>' +
      '<path class="nl-axis-head" d="M' + R + ' ' + Yl + ' l-9 -6 v12 z"/><path class="nl-axis-head" d="M' + L + ' ' + Yl + ' l9 -6 v12 z"/>';
    var small = o.small || 0.1, k;
    for (k = 0; k <= Math.round(span / small); k++) {
      var v = clean(o.min + k * small);
      var major = Math.abs(v / (o.step || 1) - Math.round(v / (o.step || 1))) < 1e-9;
      s += '<line class="dnl-tick' + (major ? '' : ' minor') + '" x1="' + X(v) + '" y1="' + (Yl - (major ? 8 : 4)) + '" x2="' + X(v) + '" y2="' + (Yl + (major ? 8 : 4)) + '"/>';
      if (major) s += '<text class="dnl-text" x="' + X(v) + '" y="' + (Yl + 30) + '" text-anchor="middle">' + num(v) + '</text>';
    }
    (o.points || []).forEach(function (p) {
      s += '<circle class="nl-dot closed" cx="' + X(p.x) + '" cy="' + Yl + '" r="7"/>' +
        '<text class="dot-label" x="' + X(p.x) + '" y="' + (Yl - 16) + '" text-anchor="middle">' + esc(p.label) + '</text>';
    });
    var label = o.aria || ('Number line from ' + num(o.min) + ' to ' + num(o.max) +
      ((o.points || []).length ? ' with points ' + o.points.map(function (p) { return p.label; }).join(', ') : ''));
    return '<figure class="dnl numline"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + s + '</svg>' +
      (o.caption ? '<figcaption>' + o.caption + '</figcaption>' : '') + '</figure>';
  }

  // ---------- A question made of answer boxes and choices ----------
  /**
   * o = {
   *   prompt: HTML, before: HTML under the prompt (a table or a number line),
   *   fields: [{
   *     label: HTML, kind: 'num' | 'sci' | 'choice',
   *     answer: number | { a, n } (sci: a × 10ⁿ, proper form) | index of the right option,
   *     options: ['…', '…'] (choice only),
   *     accept: [other answers that also count],
   *     mistakes: [{ value, msg } or { test(parsed), msg }]   // a spotted wrong answer gets its own feedback
   *     wrong: 'message when no mistake matched',
   *     prefix, suffix: text beside the box,
   *     okTest: function (parsed) → true for other answers that count (like any irrational root between 6 and 7)
   *   }],
   *   success: 'message', hint: HTML, solution: HTML,
   *   verify: function () → true when a second, independent calculation agrees with the stored answers (used by the tests)
   * }
   */
  var KIND_HELP = {
    num: 'Type a number, like 12, 0.075 or 3 400 000.',
    sci: 'Fill in both boxes: the front number, then the exponent (the small raised number), like 4.5 and −4.'
  };

  function Q(o) {
    this.o = o;
    // Parse the stored answers once, so checking is the same every time.
    o.fields.forEach(function (f) {
      f._ans = parseKind(f.kind, f.answer);
      f._accept = (f.accept || []).map(function (a) { return parseKind(f.kind, a); });
      (f.mistakes || []).forEach(function (m) { if (m.value != null) m._v = parseKind(f.kind, m.value); });
    });
  }
  function parseKind(kind, v) {
    if (kind === 'choice') return v;
    if (kind === 'num') return typeof v === 'number' ? v : parseNum(v);
    if (kind === 'sci') {
      if (v && typeof v === 'object' && !Array.isArray(v)) return { a: v.a, n: v.n };
      return parseSci(v);
    }
    return null;
  }
  function matches(kind, a, b) {
    if (kind === 'choice') return a === b;
    if (kind === 'num') return same(a, b);
    if (kind === 'sci') return sciSame(a, b);
    return false;
  }
  Q.parseKind = parseKind;
  Q.matches = matches;

  Q.prototype.render = function (c) {
    var self = this, o = this.o;
    var html = '<p class="prompt">' + o.prompt + '</p>' + (o.before || '') + '<div class="answer-list">';
    o.fields.forEach(function (f, i) {
      var id = 'f-' + i;
      if (f.kind === 'choice') {
        html += '<div class="answer-line choice-line"><span class="choice-label" id="lbl-' + id + '">' + f.label + '</span>' +
          '<div class="options" role="group" aria-labelledby="lbl-' + id + '">' +
          f.options.map(function (opt, k) {
            return '<button type="button" class="option" data-field="' + i + '" data-k="' + k + '">' + opt + '</button>';
          }).join('') + '</div><span class="mark" id="mark-' + id + '"></span></div>';
        return;
      }
      if (f.kind === 'sci') {
        html += '<div class="answer-line"><label for="' + id + '">' + f.label + '</label>' +
          '<div class="input-row sci-row">' + (f.prefix ? '<span class="affix">' + f.prefix + '</span>' : '') +
          '<input id="' + id + '" class="sci-a" type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Front number">' +
          '<span class="affix times">× 10</span>' +
          '<label class="sr-only" for="' + id + '-e">Exponent</label>' +
          '<input id="' + id + '-e" class="sci-e" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false">' +
          (f.suffix ? '<span class="affix">' + f.suffix + '</span>' : '') + '</div>' +
          '<div class="sym-row"><button type="button" class="sym" data-for="' + id + '-e" data-sym="−" aria-label="Insert a minus sign in the exponent">−</button>' +
          '<span class="small">The exponent goes in the small raised box.</span></div>' +
          '<span class="mark" id="mark-' + id + '"></span></div>';
        return;
      }
      html += '<div class="answer-line"><label for="' + id + '">' + f.label + '</label>' +
        '<div class="input-row">' + (f.prefix ? '<span class="affix">' + f.prefix + '</span>' : '') +
        '<input id="' + id + '" class="' + (f.wide ? 'wide' : '') + '" type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false">' +
        (f.suffix ? '<span class="affix">' + f.suffix + '</span>' : '') + '</div>' +
        '<span class="mark" id="mark-' + id + '"></span></div>';
    });
    html += '</div>';
    c.innerHTML = html;
    this.root = c;
    this.picks = {};
    Array.prototype.forEach.call(c.querySelectorAll('button.option'), function (btn) {
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', function () {
        var fi = btn.getAttribute('data-field');
        Array.prototype.forEach.call(c.querySelectorAll('button.option[data-field="' + fi + '"]'), function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        self.picks[fi] = +btn.getAttribute('data-k');
      });
    });
    Array.prototype.forEach.call(c.querySelectorAll('button.sym'), function (btn) {
      btn.addEventListener('click', function () {
        var inp = document.getElementById(btn.getAttribute('data-for'));
        var at = inp.selectionStart == null ? inp.value.length : inp.selectionStart;
        var end = inp.selectionEnd == null ? at : inp.selectionEnd;
        var sym = btn.getAttribute('data-sym');
        inp.value = inp.value.slice(0, at) + sym + inp.value.slice(end);
        inp.focus();
        try { inp.setSelectionRange(at + 1, at + 1); } catch (e) { /* ignore */ }
      });
    });
  };

  /** Reads the boxes. Returns { values } or { incomplete }. */
  Q.prototype.read = function () {
    var self = this, values = [];
    for (var i = 0; i < this.o.fields.length; i++) {
      var f = this.o.fields[i];
      if (f.kind === 'choice') {
        if (self.picks[i] == null) return { incomplete: 'Pick an answer for every question before you check.' };
        values.push(self.picks[i]);
        continue;
      }
      var raw = document.getElementById('f-' + i).value;
      if (!raw.trim()) return { incomplete: 'Fill in every box before you check.' };
      if (f.kind === 'sci') {
        var e = document.getElementById('f-' + i + '-e').value;
        if (!e.trim()) return { incomplete: 'Fill in the exponent too: the small raised box after × 10.' };
        values.push([raw, e]);
        continue;
      }
      values.push(raw);
    }
    return { values: values };
  };

  /**
   * Checks typed values (strings for boxes, [front, exponent] for scientific notation, indexes for choices).
   * Used by the game and by the automated tests. Returns { incomplete } or { ok, message, results }.
   */
  Q.prototype.checkValues = function (values) {
    var o = this.o, notes = [], results = [], allOk = true;
    for (var i = 0; i < o.fields.length; i++) {
      var f = o.fields[i], v = parseKind(f.kind, values[i]);
      if (v === null || v === undefined) {
        if (f.kind === 'sci' && Array.isArray(values[i]) && parseNum(values[i][0]) !== null) {
          return { incomplete: 'The exponent is a whole number, like 5 or −4.' };
        }
        return { incomplete: KIND_HELP[f.kind] || 'Check your answer.' };
      }
      var ok = (f.okTest ? !!f.okTest(v) : false) || matches(f.kind, v, f._ans) || f._accept.some(function (a) { return matches(f.kind, v, a); });
      var note = null;
      if (!ok && f.kind === 'sci' && !f.noFormCheck && sciValueSame(v, f._ans) && !isProper(v)) {
        note ='That’s the right size, but it isn’t in proper form yet: the front number must be at least 1 and less than 10.' +
          (v.a >= 10 ? ' The front number gets smaller, so the exponent goes up.' : ' The front number gets bigger, so the exponent goes down.');
      }
      if (!ok && !note) {
        var hit = (f.mistakes || []).filter(function (m) {
          return m.test ? m.test(v) : matches(f.kind, v, m._v);
        })[0];
        note = hit ? hit.msg : (f.wrong || (o.fields.length > 1 ? 'Check ' + (f.label ? '“' + String(f.label).replace(/<[^>]+>/g, '') + '”' : 'that answer') + '.' : ''));
      }
      results.push(ok);
      if (!ok) { allOk = false; if (note && notes.indexOf(note) === -1) notes.push(note); }
    }
    return allOk ? { ok: true, message: o.success || '', results: results } : { ok: false, message: notes.join(' '), results: results };
  };

  Q.prototype.check = function () {
    var read = this.read();
    if (read.incomplete) return read;
    var r = this.checkValues(read.values);
    if (r.incomplete) return r;
    this.o.fields.forEach(function (f, i) { markField(i, r.results[i]); });
    this.lastOk = r.ok;
    return r;
  };
  Q.prototype.hint = function () { return this.o.hint; };
  Q.prototype.solution = function () { return this.o.solution; };
  Q.prototype.lock = function () {
    var root = this.root;
    disableAll(root);
    this.o.fields.forEach(function (f, i) {
      if (f.kind !== 'choice') return;
      var btn = root.querySelector('button.option[data-field="' + i + '"][data-k="' + f.answer + '"]');
      if (btn) btn.classList.add('answer');
    });
  };
  /** The right answers as a student would type them (used by the automated tests). */
  Q.prototype.answers = function () {
    return this.o.fields.map(function (f) {
      if (f.kind === 'num') return num(f.answer);
      if (f.kind === 'sci') return [num(f.answer.a), String(f.answer.n)];
      return f.answer;
    });
  };

  /** A worked solution from a list of lines. */
  function steps(lines) {
    return '<ol>' + lines.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ol>';
  }
  /** A choice question's field, with the right option's index found by its text. */
  function choice(label, options, right, mistakes) {
    return { label: label, kind: 'choice', options: options, answer: options.indexOf(right), mistakes: mistakes || [] };
  }
  /** The <, > or = choice used for comparing. */
  var SIGNS = ['<', '>', '='];
  function sign(a, b) { return same(a, b) ? '=' : a < b ? '<' : '>'; }

  // ---------- Round engine ----------
  var PRAISE = ['Nice work!', 'Yes!', 'Correct!', 'You got it!', 'Great thinking!', 'Spot on!'];

  /**
   * cfg = {
   *   id: 'between-the-squares', questions: 6,
   *   makeQuestion(index, nextName) → question object:
   *     render(container)       draw the question
   *     check() → { incomplete: 'message' } (no try used)
   *             | { ok: true, message } | { ok: false, message }
   *     hint() → HTML string     shown after the first wrong try
   *     solution() → HTML string shown after the second wrong try
   *     lock()                   disable inputs when the question is over
   * }
   */
  function runRound(cfg) {
    var total = cfg.questions || 6;
    var $ = function (id) { return document.getElementById(id); };
    var els = {
      play: $('play'), summary: $('summary'), form: $('qform'),
      question: $('question'), feedback: $('feedback'),
      check: $('check'), next: $('next'),
      progress: $('progress'), progressLabel: $('progress-label'), score: $('score')
    };
    var index, points, tries, q, finished, firstTry, nextName, practice, sawSolution;

    // "Try a similar one": after a worked solution, a fresh question of the same kind, for practice (no points).
    var similar = document.createElement('button');
    similar.type = 'button';
    similar.className = 'btn';
    similar.id = 'similar';
    similar.textContent = 'Try a similar one';
    similar.hidden = true;
    els.next.parentNode.insertBefore(similar, els.next);

    function setFeedback(kind, html) {
      els.feedback.className = 'feedback ' + kind;
      els.feedback.innerHTML = html;
    }

    function updateScore() {
      els.score.textContent = 'Points: ' + points;
    }

    function start() {
      index = 0; points = 0; firstTry = 0;
      nextName = namePicker();
      els.summary.hidden = true;
      els.play.hidden = false;
      els.progress.max = total;
      updateScore();
      showQuestion();
    }

    function showQuestion(isPractice) {
      tries = 0; finished = false; sawSolution = false;
      practice = !!isPractice;
      q = cfg.makeQuestion(index, nextName, practice);
      U1.current = q; // lets automated tests read the question; the game does not use it
      els.question.innerHTML = '';
      q.render(els.question);
      setFeedback('', '');
      els.check.hidden = false;
      els.next.hidden = true;
      similar.hidden = true;
      els.progress.value = index;
      els.progressLabel.textContent = 'Question ' + (index + 1) + ' of ' + total + (practice ? ' · practice (no points)' : '');
      if (practice) els.question.insertAdjacentHTML('afterbegin', '<p class="practice-tag">Practice: same kind of question, new numbers. It doesn’t change your points.</p>');
      var first = els.question.querySelector('input, button, select');
      if (first && (index > 0 || practice)) first.focus({ preventScroll: true });
    }

    function onCheck(evt) {
      evt.preventDefault();
      if (finished) { goNext(); return; }
      var r = q.check();
      if (r.incomplete) {
        setFeedback('info', r.incomplete);
        return;
      }
      tries++;
      if (r.ok) {
        if (!practice) {
          points += tries === 1 ? 2 : 1;
          if (tries === 1) firstTry++;
        }
        setFeedback('good', '<p><strong>' + pick(PRAISE) + '</strong> ' + (r.message || '') + '</p>');
        endQuestion();
      } else if (tries === 1) {
        setFeedback('try',
          '<p><strong>Not quite.</strong> ' + (r.message || '') + '</p>' +
          '<div class="hint"><h2>Hint</h2>' + q.hint() + '</div>' +
          '<p class="small">Fix your answer and press Check again. The 📋 Toolkit button at the top has the multiplication chart and the perfect squares.</p>');
      } else {
        setFeedback('show',
          '<p><strong>Let’s look at it together.</strong></p>' +
          '<div class="solution"><h2>Worked solution</h2>' + q.solution() + '</div>' +
          '<p class="small">Want to try the method yourself? Press <strong>Try a similar one</strong> for new numbers, just for practice.</p>');
        sawSolution = true;
        endQuestion();
      }
    }

    function endQuestion() {
      finished = true;
      q.lock();
      updateScore();
      els.check.hidden = true;
      els.next.hidden = false;
      els.next.textContent = index + 1 >= total ? 'See my stars →' : 'Next →';
      similar.hidden = !sawSolution;
      els.next.focus({ preventScroll: true });
    }

    function goNext() {
      index++;
      if (index >= total) showSummary();
      else showQuestion();
    }

    function showSummary() {
      var max = total * 2;
      var stars = points >= Math.ceil(max * 0.8) ? 3 : points >= Math.ceil(max * 0.5) ? 2 : 1;
      var record = saveResult(cfg.id, stars);
      els.progress.value = total;
      els.play.hidden = true;
      els.summary.hidden = false;
      els.summary.innerHTML =
        '<h2>Mission complete!</h2>' +
        '<p class="big-stars" role="img" aria-label="' + stars + ' out of 3 stars">' + starsText(stars, 3) + '</p>' +
        '<p>You scored <strong>' + points + ' of ' + max + '</strong> points. ' +
        firstTry + ' of ' + total + ' right on the first try.</p>' +
        (record.best > stars ? '<p class="small">Your best is ' + record.best + ' stars.</p>' : '') +
        '<p class="small">2 points for a first-try answer, 1 point for a second-try answer. Practice questions don’t change your points.</p>' +
        '<div class="actions">' +
        '<button type="button" class="btn primary" id="again">Play again</button>' +
        '<a class="btn" href="../">Back to the base</a></div>';
      document.getElementById('again').addEventListener('click', start);
      els.summary.querySelector('h2').setAttribute('tabindex', '-1');
      els.summary.querySelector('h2').focus();
    }

    els.form.addEventListener('submit', onCheck);
    els.next.addEventListener('click', goNext);
    similar.addEventListener('click', function () { showQuestion(true); });
    start();
  }

  /** Each lesson file adds its question maker here: U1.BANK['l1'] = function (index, nextName, practice) { … }. */
  var BANK = {};

  var U1 = window.U1 = {
    randInt: randInt, pick: pick, shuffle: shuffle, namePicker: namePicker,
    clean: clean, num: num, fmt: fmt, sup: sup, ten: ten, sci: sci, val: val, proper: proper, toSci: toSci,
    parseNum: parseNum, parseSci: parseSci, same: same, sciSame: sciSame, sciValueSame: sciValueSame, isProper: isProper,
    isSquare: isSquare, rootBelow: rootBelow, closerRoot: closerRoot, rootTenth: rootTenth, tip: tip, sq: sq, gcd: gcd,
    loadProgress: loadProgress, saveResult: saveResult, resetProgress: resetProgress,
    el: el, esc: esc, starsText: starsText, disableAll: disableAll,
    table: table, sandwich: sandwich, numberLine: numberLine,
    Q: Q, steps: steps, choice: choice, SIGNS: SIGNS, sign: sign,
    runRound: runRound, NAMES: NAMES, BANK: BANK
  };
})();
