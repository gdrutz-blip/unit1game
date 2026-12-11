/*
 * Automated check of every question generator and the Toolkit. Run from the repo folder:
 *   node tests/check-questions.js
 * For each game it builds many random questions and checks that:
 * - the stored right answers pass the game's own checker,
 * - each question's verify() (a second, independent calculation) agrees with the stored answers,
 * - scientific notation answers are in proper form (1 ≤ a < 10, whole-number exponent),
 * - no text shows NaN, undefined, null, Infinity or "Theo",
 * - every spotted-mistake answer that differs from the right answer is really wrong: typed in its place, it is not accepted
 *   (by an okTest or another accepted answer),
 * - choice answers are in range with no duplicate options.
 * It also checks the Toolkit's multiplication chart, perfect squares and factors against a separate calculation.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var root = path.join(__dirname, '..');
var ctx = { window: {}, document: {}, Math: Math, console: console };
ctx.window = ctx;
vm.createContext(ctx);
function load(rel) { vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel }); }
load('assets/js/common.js');
load('assets/js/toolkit.js');
for (var i = 1; i <= 7; i++) load('assets/js/lessons/l' + i + '.js');
load('assets/js/lessons/boss.js');
var U = ctx.U1;

var RUNS = +(process.argv[2] || 400);
var banks = Object.keys(U.BANK);
var failures = 0, checked = 0;
function fail(bank, idx, msg, q) {
  failures++;
  if (failures <= 30) console.log('FAIL ' + bank + ' q' + idx + ': ' + msg + (q ? '\n   prompt: ' + q.o.prompt.replace(/<[^>]+>/g, '') : ''));
}

// ---------- The Toolkit ----------
(function () {
  var T = ctx.U1Toolkit, r, c, n, d;
  if (!T) { fail('toolkit', 0, 'toolkit data missing'); return; }
  for (r = 1; r <= 12; r++) for (c = 1; c <= 12; c++) {
    var sum = 0; for (d = 0; d < c; d++) sum += r; // repeated addition, not ×
    if (T.chart[r - 1][c - 1] !== sum) fail('toolkit', 0, 'chart ' + r + ' × ' + c);
  }
  if (T.squares.length !== 15) fail('toolkit', 0, 'squares table should have 15 rows');
  T.squares.forEach(function (s, k) {
    var sq = 0; for (d = 0; d <= k; d++) sq += k + 1;
    if (s[0] !== k + 1 || s[1] !== sq) fail('toolkit', 0, 'square of ' + (k + 1));
  });
  if (T.factors.length !== 100) fail('toolkit', 0, 'factors should cover 1 to 100');
  for (n = 1; n <= 100; n++) {
    var list = []; for (d = 1; d * d <= n; d++) if (n % d === 0) { list.push(d); if (d * d !== n) list.push(n / d); }
    list.sort(function (a, b) { return a - b; });
    if (T.factors[n - 1][0] !== n || T.factors[n - 1][1].join(',') !== list.join(',')) fail('toolkit', 0, 'factors of ' + n);
  }
  if (T.factors[35][1].join(', ') !== '1, 2, 3, 4, 6, 9, 12, 18, 36') fail('toolkit', 0, 'factors of 36');
})();

// ---------- The games ----------
function typed(f, value) {
  if (f.kind === 'sci') { var p = U.Q.parseKind('sci', value); return p ? [U.num(p.a), String(p.n)] : null; }
  return U.num(value);
}
banks.forEach(function (bank) {
  var n = U.BANK[bank].questions || 6;
  for (var idx = 0; idx < n; idx++) {
    for (var r = 0; r < RUNS; r++) {
      var q;
      try { q = U.BANK[bank](idx, U.namePicker()); } catch (e) { fail(bank, idx, 'threw ' + e.stack); break; }
      checked++;
      var text = [q.o.prompt, q.o.before || '', q.o.hint, q.o.solution, q.o.success || ''].concat(q.o.fields.map(function (f) {
        return f.label + ' ' + (f.options || []).join(' ') + ' ' + (f.wrong || '') + ' ' + (f.mistakes || []).map(function (m) { return m.msg; }).join(' ');
      })).join(' ');
      var bad = text.match(/.{0,40}(NaN|undefined|\bnull\b|Infinity|\bTheo\b|\[object).{0,40}/);
      if (bad) fail(bank, idx, 'bad text: ' + bad[0], q);
      var right = q.answers();
      var res = q.checkValues(right);
      if (!res.ok) fail(bank, idx, 'right answer rejected: ' + JSON.stringify(right) + ' → ' + JSON.stringify(res), q);
      if (q.o.verify && !q.o.verify()) fail(bank, idx, 'verify() disagrees with the stored answer', q);
      q.o.fields.forEach(function (f, fi) {
        if (f.kind === 'choice') {
          if (!(f.answer >= 0 && f.answer < f.options.length)) fail(bank, idx, 'choice answer out of range: ' + f.label, q);
          var seen = {};
          f.options.forEach(function (o) { if (seen[o]) fail(bank, idx, 'duplicate option ' + o, q); seen[o] = 1; });
          return;
        }
        if (f.kind === 'num' && !isFinite(f.answer)) fail(bank, idx, 'answer not a number', q);
        if (f.kind === 'sci' && !(U.isProper(f.answer) && Math.round(f.answer.n) === f.answer.n)) fail(bank, idx, 'sci answer not in proper form: ' + JSON.stringify(f.answer), q);
        (f.mistakes || []).forEach(function (m) {
          if (m.value == null) return;
          var t = typed(f, m.value);
          if (t === null) return; // a mistake that can't be typed is harmless
          // A mistake that equals the right answer is never shown (the answer is checked first), so it's harmless.
          var parsed = U.Q.parseKind(f.kind, m.value);
          if (U.Q.matches(f.kind, parsed, f._ans)) return;
          var vals = right.slice(); vals[fi] = t;
          var rr = q.checkValues(vals);
          if (rr.ok || (rr.results && rr.results[fi])) fail(bank, idx, 'a spotted mistake is accepted as right: ' + JSON.stringify(t) + ' in “' + String(f.label).replace(/<[^>]+>/g, '') + '”', q);
        });
      });
    }
  }
});
console.log(banks.length + ' games, ' + checked + ' questions checked, ' + failures + ' failures.');
process.exit(failures ? 1 : 0);
