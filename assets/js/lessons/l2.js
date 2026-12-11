/*
 * Rational or Not? (Lesson 2: Rational vs Irrational Numbers, B1.2 and B1.3)
 * Key move: rational means it can be written as a fraction, so its decimal ends or repeats.
 * Irrational means the decimal never ends and never repeats: π, or the root of a non-perfect square.
 * The root rule: a perfect square under the root is rational (√25 = 5 = 5/1).
 * Traps from the handout: "goes on forever" alone is not enough (0.4545… is a fraction),
 * and a root sign alone is not enough (√36 = 6).
 */
(function () {
  'use strict';
  var U = window.U1, f = U.num;
  var RI = ['Rational', 'Irrational'];

  function nonSquare(lo, hi) { var n; do { n = U.randInt(lo, hi); } while (U.isSquare(n)); return n; }
  function why(n) {
    if (U.isSquare(n)) return '√' + f(n) + ' = ' + f(Math.sqrt(n)) + ', and ' + f(Math.sqrt(n)) + ' = ' + f(Math.sqrt(n)) + '/1, so it’s rational.';
    var lo = U.rootBelow(n);
    return f(lo * lo) + ' < ' + f(n) + ' < ' + f((lo + 1) * (lo + 1)) + ', so ' + f(n) + ' is not a perfect square. √' + f(n) + ' never ends and never repeats: irrational.';
  }
  function d2() { var a, b; do { a = U.randInt(0, 9); b = U.randInt(1, 9); } while (a === b); return '' + a + b; }

  // 0. Root rule: √n rational or irrational?
  function rootQ() {
    var n = U.randInt(0, 1) ? U.pick([1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169, 196, 225]) : nonSquare(2, 230);
    var rational = U.isSquare(n);
    return new U.Q({
      prompt: 'Rational or irrational? √' + f(n),
      fields: [U.choice('√' + f(n) + ' is', RI, rational ? 'Rational' : 'Irrational',
        [{ value: rational ? 1 : 0, msg: rational ? 'A root sign is not automatically irrational. Is ' + f(n) + ' a perfect square?' : f(n) + ' is a whole number, but √' + f(n) + ' is not. Is ' + f(n) + ' a perfect square?' }])],
      success: why(n),
      hint: '<p>The root rule: a perfect square under the root → rational. A non-perfect square → irrational. Check the 📋 Toolkit’s perfect squares.</p>',
      solution: U.steps([why(n)]),
      verify: function () { return Number.isInteger(Math.sqrt(n)) === rational; }
    });
  }

  // 1. Decimals, fractions and π
  function decimalQ(name) {
    var items = [
      function () { var p = d2(); return { show: '0.' + p + p + p + '…', r: true, why: 'The ' + p + ' repeats in a pattern, so it can be written as a fraction. A repeating decimal is rational, even though it never ends.' }; },
      function () { var d = U.randInt(1, 9); return { show: '0.' + d + d + d + '…', r: true, why: 'The ' + d + ' repeats forever in a pattern, so it’s a fraction (' + d + '/9). Rational.' }; },
      function () { var x = U.pick(['0.75', '0.375', '0.8', '0.25', '1.5', '0.125', '2.6']); return { show: x, r: true, why: 'The decimal ends, so it can be written as a fraction. Rational.' }; },
      function () { var b = U.pick([3, 4, 5, 7, 8, 9]), a = U.randInt(1, b - 1); return { show: a + '/' + b, r: true, why: 'It’s already a fraction, so it’s rational.' }; },
      function () { return { show: 'π (3.14159…)', r: false, why: 'π never ends and never repeats. Irrational.' }; },
      function () { return { show: '0.101001000100001… (one more 0 each time)', r: false, why: 'There’s a rule, but no block of digits repeats exactly, so it can’t be written as a fraction. Irrational.' }; },
      function () { var w = U.randInt(2, 15); return { show: f(w), r: true, why: 'Every whole number is rational: ' + f(w) + ' = ' + f(w) + '/1.' }; }
    ];
    var it = U.pick(items)();
    return new U.Q({
      prompt: 'Roz’s decoder shows a number. Rational or irrational? <strong>' + it.show + '</strong>',
      fields: [U.choice('It is', RI, it.r ? 'Rational' : 'Irrational',
        [{ value: it.r ? 1 : 0, msg: it.r ? 'Going on forever is not enough. Does it end, or repeat in a pattern?' : 'Does any block of digits repeat exactly? If not, it can’t be a fraction.' }])],
      success: it.why,
      hint: '<p>Rational: it can be written as a fraction, so its decimal ends or repeats. Irrational: it never ends and never repeats.</p>',
      solution: U.steps([it.why])
    });
  }

  // 2. Which one is irrational (or rational)?
  function pickOneQ() {
    var findIrr = U.randInt(0, 1);
    var sqs = U.shuffle([4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144]);
    var rationals = ['√' + f(sqs[0]), '√' + f(sqs[1]), U.pick(['3/4', '2/5', '5/8', '1/7']), '0.' + (function () { var p = d2(); return p + p + '…'; })()];
    var irrs = ['√' + f(nonSquare(2, 150)), '√' + f(nonSquare(2, 150)), 'π'];
    var opts, right;
    if (findIrr) { right = U.pick(irrs); opts = U.shuffle(rationals.slice(0, 3).concat([right])); }
    else { right = rationals[U.randInt(0, 1)]; opts = [right]; irrs.forEach(function (x) { if (opts.indexOf(x) < 0 && opts.length < 4) opts.push(x); }); while (opts.length < 4) { var z = '√' + f(nonSquare(2, 150)); if (opts.indexOf(z) < 0) opts.push(z); } opts = U.shuffle(opts); }
    var rn = right.charAt(0) === '√' ? +right.slice(1).replace(/\s/g, '') : null;
    var expl = right === 'π' ? 'π never ends and never repeats.' : rn != null ? why(rn) : 'It’s a fraction or a repeating decimal.';
    return new U.Q({
      prompt: findIrr ? 'Roz’s decoder found one irrational number. Which one is it?' : 'Only one of these is rational. Which one?',
      fields: [U.choice(findIrr ? 'The irrational number' : 'The rational number', opts, right,
        [{ test: function () { return true; }, msg: findIrr ? 'Check each root: is the number under it a perfect square? A fraction or a repeating decimal is rational.' : 'Look for a perfect square under a root.' }])],
      success: expl,
      hint: '<p>Perfect square under the root → rational. Fractions and repeating decimals → rational. π and roots of non-perfect squares → irrational.</p>',
      solution: U.steps(opts.map(function (o) {
        var n = o.charAt(0) === '√' ? +o.slice(1).replace(/\s/g, '') : null;
        var isR = o === 'π' ? false : n != null ? U.isSquare(n) : true;
        return o + ': ' + (isR ? 'rational' : 'irrational') + (n != null && isR ? ' (= ' + f(Math.sqrt(n)) + ')' : '') + (o === right ? ' ← <strong>this one</strong>' : '');
      })),
      verify: function () {
        var count = opts.filter(function (o) { var n = o.charAt(0) === '√' ? +o.slice(1).replace(/\s/g, '') : null; var isR = o === 'π' ? false : n != null ? U.isSquare(n) : true; return findIrr ? !isR : isR; }).length;
        return count === 1;
      }
    });
  }

  // 3. The number sandwich: count the gap, or write an irrational root between n and n + 1
  function gapQ() {
    var n = U.randInt(2, 12), lo = n * n, hi = (n + 1) * (n + 1);
    if (U.randInt(0, 1)) {
      return new U.Q({
        prompt: 'Number sandwich: ' + f(n) + ' = √' + f(lo) + ' and ' + f(n + 1) + ' = √' + f(hi) + '. How many square roots of whole numbers sit between them? (They are all irrational.)',
        fields: [{ label: 'Irrational roots between ' + f(n) + ' and ' + f(n + 1), kind: 'num', answer: 2 * n,
          mistakes: [
            { value: 2 * n + 1, msg: 'Don’t count √' + f(lo) + ' or √' + f(hi) + ': they are ' + f(n) + ' and ' + f(n + 1) + ', not between.' },
            { value: 2 * n - 1, msg: 'Count from √' + f(lo + 1) + ' to √' + f(hi - 1) + ': last − first + 1.' },
            { value: 2 * n + 2, msg: 'Leave out the two perfect squares.' }
          ] }],
        success: '√' + f(lo + 1) + ' to √' + f(hi - 1) + ': ' + f(hi - 1) + ' − ' + f(lo + 1) + ' + 1 = ' + f(2 * n) + ' roots.',
        hint: '<p>List them: √' + f(lo + 1) + ', √' + f(lo + 2) + ', … √' + f(hi - 1) + '. Count from the first to the last.</p>',
        solution: U.steps(['The roots are √' + f(lo + 1) + ' to √' + f(hi - 1) + '.', f(hi - 1) + ' − ' + f(lo + 1) + ' + 1 = <strong>' + f(2 * n) + '</strong>']),
        verify: function () { var c = 0; for (var x = lo + 1; x < hi; x++) if (!U.isSquare(x)) c++; return c === 2 * n; }
      });
    }
    return new U.Q({
      prompt: 'Write an irrational number between ' + f(n) + ' and ' + f(n + 1) + ' as a square root.',
      fields: [{ label: 'Irrational number', kind: 'num', prefix: '√', answer: lo + 1,
        okTest: function (v) { return Number.isInteger(v) && v > lo && v < hi; },
        mistakes: [
          { test: function (v) { return v === lo || v === hi; }, msg: '√' + f(lo) + ' = ' + f(n) + ' and √' + f(hi) + ' = ' + f(n + 1) + '. Those are rational, and not between.' },
          { test: function (v) { return v > n && v < n + 1; }, msg: 'That number is between ' + f(n) + ' and ' + f(n + 1) + ', but it ends, so it’s rational. Use a root of a non-perfect square.' },
          { test: function (v) { return v < lo || v > hi; }, msg: 'Square the ends: ' + f(n) + '² = ' + f(lo) + ' and ' + f(n + 1) + '² = ' + f(hi) + '. The number under the root must be between them.' }
        ],
        wrong: 'Use a whole number under the root, between ' + f(lo) + ' and ' + f(hi) + '.' }],
      success: 'Any of √' + f(lo + 1) + ' to √' + f(hi - 1) + ' works: ' + f(lo) + ' < the number < ' + f(hi) + ', and it’s not a perfect square.',
      hint: '<p>' + f(n) + ' = √' + f(lo) + ' and ' + f(n + 1) + ' = √' + f(hi) + '. Pick a whole number between ' + f(lo) + ' and ' + f(hi) + '.</p>',
      solution: U.steps([f(n) + ' = √' + f(lo) + ' and ' + f(n + 1) + ' = √' + f(hi) + '.', 'Any whole number from ' + f(lo + 1) + ' to ' + f(hi - 1) + ' works, for example <strong>√' + f(lo + 1) + '</strong>. None of them is a perfect square, so the root is irrational.'])
    });
  }

  // 4. Make it rational: the smallest number to add so √(a + x) is rational
  function makeQ() {
    var r = U.randInt(4, 14), a = U.randInt((r - 1) * (r - 1) + 1, r * r - 1), add = r * r - a;
    return new U.Q({
      prompt: 'Roz’s decoder shows √(' + f(a) + ' + ?). What is the smallest whole number she can add to ' + f(a) + ' to make the root rational? What is the root then?',
      fields: [
        { label: 'Number to add', kind: 'num', answer: add,
          mistakes: [{ value: r, msg: 'Add to the number under the root until it’s a perfect square. What is the next perfect square after ' + f(a) + '?' }] },
        { label: 'The root is', kind: 'num', answer: r, prefix: '√(' + f(a) + ' + ' + f(add) + ') =',
          mistakes: [{ value: r * r, msg: 'That’s the number under the root. Take its square root.' }] }
      ],
      success: f(a) + ' + ' + f(add) + ' = ' + f(r * r) + ', a perfect square, and √' + f(r * r) + ' = ' + f(r) + '.',
      hint: '<p>Work inside the root first. Find the next perfect square after ' + f(a) + ' on the 📋 Toolkit’s perfect squares.</p>',
      solution: U.steps(['The next perfect square after ' + f(a) + ' is ' + f(r * r) + ' (' + f(r) + ' × ' + f(r) + ').', f(r * r) + ' − ' + f(a) + ' = <strong>' + f(add) + '</strong>', '√(' + f(a) + ' + ' + f(add) + ') = √' + f(r * r) + ' = <strong>' + f(r) + '</strong>, which is rational.']),
      verify: function () { return Number.isInteger(Math.sqrt(a + add)) && !Number.isInteger(Math.sqrt(a + add - 1)) && Math.sqrt(a + add) === r; }
    });
  }

  // 5. Traps: is the student right? (and Roz's cutter)
  function trapQ(name) {
    var kind = U.randInt(0, 4), q;
    if (kind === 0) {
      var p = d2();
      q = { say: name + ' says 0.' + p + p + p + '… is irrational, “because it goes on forever.”', right: false,
        why: 'The ' + p + ' repeats in a pattern, so it’s a fraction: rational. Going on forever is not enough.' };
    } else if (kind === 1) {
      var n = nonSquare(10, 99);
      q = { say: name + ' says √' + f(n) + ' is rational, “because ' + f(n) + ' is a whole number and whole numbers are rational.”', right: false,
        why: f(n) + ' is a whole number, but √' + f(n) + ' is not. ' + why(n) };
    } else if (kind === 2) {
      var a = U.randInt(2, 6), b = U.randInt(2, 6);
      q = { say: name + ' says √' + f(a * a) + ' + √' + f(b * b) + ' is irrational, “because it has two root signs.”', right: false,
        why: '√' + f(a * a) + ' + √' + f(b * b) + ' = ' + f(a) + ' + ' + f(b) + ' = ' + f(a + b) + ', which is rational. Work out each root before you decide.' };
    } else if (kind === 3) {
      var m = nonSquare(20, 99);
      q = { say: name + ' says √' + f(m) + ' is irrational, “because ' + f(m) + ' is not a perfect square.”', right: true,
        why: why(m) };
    } else {
      var s = U.randInt(5, 12), other = s * s + U.pick([-2, -1, 1, 2]);
      q = { say: 'Roz’s cutter makes square panels with areas of ' + f(s * s) + ' m² and ' + f(other) + ' m². ' + name + ' says only the ' + f(s * s) + ' m² panel has a side length that can be written as a fraction.', right: true,
        why: 'Side = √' + f(s * s) + ' = ' + f(s) + ' = ' + f(s) + '/1. ' + f(other) + ' is not a perfect square, so √' + f(other) + ' is irrational.' };
    }
    var opts = ['Right', 'Wrong'];
    return new U.Q({
      prompt: q.say + ' Is ' + (kind === 4 ? 'that' : name) + ' right?',
      fields: [U.choice('The claim is', opts, q.right ? 'Right' : 'Wrong',
        [{ value: q.right ? 1 : 0, msg: q.right ? 'Check it with the root rule: is the number under the root a perfect square?' : 'Look closer. Work out any root, and look for a repeating pattern.' }])],
      success: q.why,
      hint: '<p>A root sign is not automatically irrational (√36 = 6). A decimal that goes on forever is not automatically irrational (0.4545… repeats).</p>',
      solution: U.steps([q.why])
    });
  }

  var MAKERS = [rootQ, decimalQ, pickOneQ, gapQ, makeQ, trapQ];
  U.BANK.l2 = function (index, nextName) { return MAKERS[index](nextName()); };
})();
