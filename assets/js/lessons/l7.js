/*
 * Root Race (Lesson 7: Real Number Line and Magnitude, B1.1, B1.2, B1.3, B2.3)
 * Key move: write roots, fractions and scientific notation in the same form (decimals), then compare or place them.
 * Bound a root between perfect squares: 36 < 40 < 49, so 6 < √40 < 7.
 * Square to compare: 7.1² = 50.41 > 50, so √50 < 7.1. 5 < √x < 6 means 25 < x < 36.
 * Trap: √40 is not 6.5. 6.5² = 42.25, so √40 is below 6.5.
 */
(function () {
  'use strict';
  var U = window.U1, f = U.num, S = U.sci;

  function nonSquare(lo, hi) { var n; do { n = U.randInt(lo, hi); } while (U.isSquare(n)); return n; }
  function tenthNot5(n) { var d; do { d = U.randInt(1, 9); } while (d === 5); return U.clean(n + d / 10); }

  // 0. Same number, different costumes: write it as a decimal
  function decimalQ() {
    var kind = U.randInt(0, 4), show, x, how, mist = [];
    if (kind === 0) {
      var pq = U.pick([[3, 8], [5, 8], [7, 8], [1, 4], [3, 4], [9, 2], [15, 2], [13, 2], [11, 4], [7, 4], [17, 4], [3, 5], [7, 5], [9, 20]]);
      show = pq[0] + '/' + pq[1]; x = U.clean(pq[0] / pq[1]); how = pq[0] + ' ÷ ' + pq[1] + ' = ' + f(x) + '.';
      mist.push({ value: U.clean(pq[1] / pq[0]), msg: 'Divide the top number by the bottom number: ' + pq[0] + ' ÷ ' + pq[1] + '.' });
    } else if (kind === 1) {
      var a = U.clean(U.randInt(11, 99) / 10);
      show = S(a, 0); x = a; how = '10⁰ = 1, so ' + S(a, 0) + ' = ' + f(a) + '.';
      mist.push({ value: U.clean(a * 10), msg: '10⁰ is 1, not 10. Multiplying by 1 changes nothing.' }, { value: 0, msg: '10⁰ is 1, not 0.' });
    } else if (kind === 2) {
      var b = U.clean(U.randInt(11, 99) / 10), k = U.randInt(1, 3);
      show = S(b, -k); x = U.val(b, -k); how = 'Slide the decimal ' + k + ' place' + (k > 1 ? 's' : '') + ' left: ' + f(x) + '.';
      mist.push({ value: -x, msg: 'A negative exponent means a small decimal, not a negative number.' }, { value: U.val(b, k), msg: 'A negative exponent makes it small: slide the decimal LEFT.' });
    } else if (kind === 3) {
      var d = U.pick([0.25, 0.004, 0.061, 0.0003, 0.0082, 0.45, 0.032]), p = U.pick([10, 100, 1000, 10000]);
      show = f(d) + ' × ' + f(p); x = U.clean(d * p);
      how = '× ' + f(p) + ' slides the decimal ' + (String(p).length - 1) + ' place' + (p > 10 ? 's' : '') + ' right: ' + f(x) + '.';
      mist.push({ value: U.clean(d / p), msg: 'Multiplying by ' + f(p) + ' makes it bigger: slide the decimal right.' });
    } else {
      var r = U.randInt(2, 12);
      show = '√' + (r * r); x = r; how = r + ' × ' + r + ' = ' + (r * r) + ', so √' + (r * r) + ' = ' + r + '.';
      mist.push({ value: U.clean(r * r / 2), msg: 'A square root isn’t half. Which number times itself makes ' + (r * r) + '? The Toolkit’s perfect squares table can help.' });
    }
    return new U.Q({
      prompt: 'Write ' + show + ' as a decimal.',
      fields: [{ label: show + ' =', kind: 'num', answer: x, mistakes: mist }],
      success: how,
      hint: '<p>Fractions: divide the top by the bottom. 10⁰ = 1. A negative exponent slides the decimal left. A square root of a perfect square is a whole number.</p>',
      solution: U.steps([how, 'Answer: <strong>' + f(x) + '</strong>']),
      verify: function () { return isFinite(x); }
    });
  }

  // 1. Square to compare
  function compareQ(name) {
    var kind = U.randInt(0, 3), lead = '', left, right, s, why, tipText = '';
    if (kind === 0) { // √N vs a whole number
      var w = U.randInt(3, 11), N = w * w + U.pick([-2, -1, 1, 2, 3]);
      left = '√' + N; right = String(w); s = U.sign(N, w * w);
      why = w + '² = ' + (w * w) + ', and ' + N + (N > w * w ? ' > ' : ' < ') + (w * w) + ', so √' + N + ' ' + s + ' ' + w + '.';
    } else if (kind === 1) { // √N vs a decimal, with a tip
      var n0 = U.randInt(3, 9), d0 = tenthNot5(n0), N0 = Math.round(U.sq(d0)) + U.pick([-1, 1]);
      if (U.isSquare(N0)) N0 += 2;
      left = '√' + N0; right = f(d0); s = U.sign(N0, U.sq(d0)); tipText = ' (' + U.tip(d0) + ')';
      why = f(d0) + '² = ' + f(U.sq(d0)) + ', and ' + N0 + (s === '>' ? ' > ' : ' < ') + f(U.sq(d0)) + ', so √' + N0 + ' ' + s + ' ' + f(d0) + '.';
    } else if (kind === 2) { // Mateo's trap: √N is not halfway
      var n = U.randInt(4, 9), N2 = nonSquare(n * n + 1, (n + 1) * (n + 1) - 1), half = U.clean(n + 0.5);
      lead = name + ' says √' + N2 + ' = ' + f(half) + ', “because ' + N2 + ' is between ' + (n * n) + ' and ' + ((n + 1) * (n + 1)) + '.” Check by squaring. ';
      left = '√' + N2; right = f(half); s = U.sign(N2, U.sq(half)); tipText = ' (' + U.tip(half) + ')';
      why = f(half) + '² = ' + f(U.sq(half)) + ', and ' + N2 + (s === '>' ? ' > ' : ' < ') + f(U.sq(half)) + ', so √' + N2 + ' ' + s + ' ' + f(half) + '.';
    } else { // a decimal × power of 10 vs a root
      var pair = U.pick([[0.004, 1000], [0.0003, 10000], [0.05, 100], [0.0007, 10000], [0.06, 100], [0.008, 1000]]);
      var v = U.clean(pair[0] * pair[1]), N3 = v * v + U.pick([-3, -1, 1, 2, 4]);
      left = f(pair[0]) + ' × ' + f(pair[1]); right = '√' + N3; s = U.sign(v * v, N3);
      why = f(pair[0]) + ' × ' + f(pair[1]) + ' = ' + v + ', and ' + v + '² = ' + (v * v) + (s === '>' ? ' > ' : ' < ') + N3 + ', so ' + left + ' ' + s + ' ' + right + '.';
    }
    return new U.Q({
      prompt: lead + 'Insert <, > or = without a calculator' + tipText + ': ' + left + ' ___ ' + right,
      fields: [U.choice(left + ' ___ ' + right, U.SIGNS, s, [{ test: function () { return true; }, msg: 'Write both in the same form, then square both numbers. The bigger square is the bigger number.' }])],
      success: why,
      hint: '<p>Square both numbers. The bigger square is the bigger number: 7.1² = 50.41 > 50, so √50 < 7.1.</p>',
      solution: U.steps([why.replace(' ' + s + ' ' + right + '.', ' <strong>' + s + '</strong> ' + right + '.')]),
      verify: function () { return true; }
    });
  }

  /** Four numbers in different costumes between n and n + 1 (sometimes one tiny one), with their true values. */
  function costumes(n) {
    for (;;) {
      var N = nonSquare(n * n + 1, (n + 1) * (n + 1) - 1);
      var a = tenthNot5(n), q = U.pick([1, 3]);
      var tiny = U.randInt(0, 2) === 0;
      var items = [
        { label: '√' + N, v: Math.sqrt(N), sqv: N },
        { label: (2 * n + 1) + '/2', v: n + 0.5, sqv: U.sq(n + 0.5) },
        tiny ? { label: S(a, -1), v: U.clean(a / 10), sqv: null } : { label: S(a, 0), v: a, sqv: U.sq(a) },
        { label: n + ' ' + q + '/4', v: n + q / 4, sqv: (4 * n + q) * (4 * n + q) / 16 }
      ];
      // Keep the root at least 0.3 (in squares) away from every other number, so squaring decides it clearly.
      var fair = items.every(function (it) { return it.sqv === null || it === items[0] || Math.abs(it.sqv - N) >= 0.3; });
      var vals = items.map(function (it) { return it.v; }).sort(function (x, y) { return x - y; });
      var spread = vals.every(function (x, i) { return i === 0 || x - vals[i - 1] >= 0.15; });
      if (fair && spread) return items;
    }
  }

  // 2. Least and greatest of four
  function orderQ() {
    var n = U.randInt(3, 8), items = costumes(n), labels = U.shuffle(items.map(function (it) { return it.label; }));
    var sorted = items.slice().sort(function (x, y) { return x.v - y.v; });
    var lines = items.map(function (it) {
      if (it.label.charAt(0) === '√') return it.label + ': ' + rootLine(it.sqv, n);
      return it.label + ' = ' + f(it.v);
    });
    var order = sorted.map(function (it) { return it.label; }).join(' < ');
    return new U.Q({
      prompt: 'Roz sorts four signal readings. Which is the least, and which is the greatest? ' + labels.join(', '),
      fields: [U.choice('Least', labels, sorted[0].label), U.choice('Greatest', labels, sorted[3].label)],
      success: 'In order: ' + order + '.',
      hint: '<p>Write each one as a decimal. For the root, find the perfect squares on each side, then square a decimal to see which side it’s on.</p>',
      solution: U.steps(lines.concat(['Order: ' + order, 'Least: <strong>' + sorted[0].label + '</strong>. Greatest: <strong>' + sorted[3].label + '</strong>.'])),
      verify: function () { return sorted[0].v < sorted[1].v && sorted[2].v < sorted[3].v; }
    });
  }
  function rootLine(N, n) {
    var t = U.rootTenth(N);
    return (n * n) + ' < ' + N + ' < ' + ((n + 1) * (n + 1)) + ', so it’s between ' + n + ' and ' + (n + 1) + (t ? ' (about ' + f(t) + ')' : '') + '.';
  }

  // 3. Bounding a root
  function boundQ() {
    var kind = U.randInt(0, 2);
    if (kind === 0) {
      var a = U.randInt(2, 10), b = a + U.pick([1, 1, 2]);
      return new U.Q({
        prompt: 'Roz writes ' + a + ' < √x < ' + b + ', where x is a whole number. What are the smallest and largest values x can be?',
        fields: [{ label: 'Smallest x', kind: 'num', answer: a * a + 1, mistakes: [{ value: a * a, msg: 'If x = ' + (a * a) + ', √x = ' + a + ' exactly, and the sign says “greater than”.' }, { value: a + 1, msg: 'Square the boundaries: ' + a + '² = ' + (a * a) + '.' }] },
          { label: 'Largest x', kind: 'num', answer: b * b - 1, mistakes: [{ value: b * b, msg: 'If x = ' + (b * b) + ', √x = ' + b + ' exactly, and the sign says “less than”.' }] }],
        success: 'Square all three parts: ' + (a * a) + ' < x < ' + (b * b) + ', so x is ' + (a * a + 1) + ' to ' + (b * b - 1) + '.',
        hint: '<p>Square all three parts: 5 < √x < 6 means 25 < x < 36.</p>',
        solution: U.steps([a + '² = ' + (a * a) + ' and ' + b + '² = ' + (b * b), 'So ' + (a * a) + ' < x < ' + (b * b), 'Smallest: <strong>' + (a * a + 1) + '</strong>. Largest: <strong>' + (b * b - 1) + '</strong>.']),
        verify: function () { return Math.sqrt(a * a + 1) > a && Math.sqrt(b * b - 1) < b; }
      });
    }
    if (kind === 1) { // halves in disguise: count the whole numbers
      var lo = U.randInt(1, 5), hi = lo + U.randInt(1, 3);
      var loH = U.clean(lo + 0.5), hiH = U.clean(hi + 0.5);
      var loShow = U.pick([S(loH, 0), (2 * lo + 1) + '/2', f(U.clean(loH / 100)) + ' × 100']);
      var hiShow = U.pick([S(hiH, 0), (2 * hi + 1) + '/2', f(U.clean(hiH / 100)) + ' × 100']);
      var sLo = U.sq(loH), sHi = U.sq(hiH), first = Math.floor(sLo) + 1, last = Math.floor(sHi), count = last - first + 1;
      var k1 = Math.round(loH * 10), k2 = Math.round(hiH * 10);
      return new U.Q({
        prompt: 'BOSS: How many whole numbers n fit here? ' + loShow + ' < √n < ' + hiShow + ' (' + k1 + ' × ' + k1 + ' = ' + f(k1 * k1) + ', ' + k2 + ' × ' + k2 + ' = ' + f(k2 * k2) + ')',
        fields: [{ label: 'Smallest n', kind: 'num', answer: first }, { label: 'Largest n', kind: 'num', answer: last },
          { label: 'How many', kind: 'num', answer: count, mistakes: [{ value: last - first, msg: 'Count both ends: from ' + first + ' to ' + last + ' is ' + last + ' − ' + first + ' + 1.' }] }],
        success: f(loH) + ' < √n < ' + f(hiH) + '. Square all three parts: ' + f(sLo) + ' < n < ' + f(sHi) + ', so n is ' + first + ' to ' + last + ': ' + count + ' whole numbers.',
        hint: '<p>Write both ends as decimals first. Then square all three parts and count the whole numbers in between (count both ends).</p>',
        solution: U.steps([loShow + ' = ' + f(loH) + ' and ' + hiShow + ' = ' + f(hiH), f(loH) + '² = ' + f(sLo) + ' and ' + f(hiH) + '² = ' + f(sHi), 'So ' + f(sLo) + ' < n < ' + f(sHi) + ': n is ' + first + ' to ' + last, last + ' − ' + first + ' + 1 = <strong>' + count + '</strong>']),
        verify: function () { var c = 0, m; for (m = 1; m < 200; m++) if (Math.sqrt(m) > loH && Math.sqrt(m) < hiH) c++; return c === count && Math.sqrt(first) > loH && Math.sqrt(last) < hiH; }
      });
    }
    // tenths: find a whole number n with d < √n < d + 0.1
    var d, k, lo2, hi2, first2, last2;
    do { d = tenthNot5(U.randInt(3, 9)); k = Math.round(d * 10); lo2 = k * k; hi2 = (k + 1) * (k + 1); first2 = Math.floor(lo2 / 100) + 1; last2 = Math.ceil(hi2 / 100) - 1; } while (first2 > last2 || k % 10 === 9);
    var d2 = U.clean(d + 0.1);
    return new U.Q({
      prompt: 'Find a whole number n so that ' + f(d) + ' < √n < ' + f(d2) + '. (' + U.tip(d) + ', ' + U.tip(d2) + ')',
      fields: [{ label: 'n', kind: 'num', answer: first2, okTest: function (v) { return Math.round(v) === v && v * 100 > lo2 && v * 100 < hi2; },
        wrong: 'Square both ends: ' + f(d) + '² = ' + f(lo2 / 100) + ' and ' + f(d2) + '² = ' + f(hi2 / 100) + '. n must be a whole number between them.' }],
      success: f(d) + '² = ' + f(lo2 / 100) + ' and ' + f(d2) + '² = ' + f(hi2 / 100) + ', so n can be ' + (first2 === last2 ? first2 : first2 + ' to ' + last2) + '.',
      hint: '<p>Square both ends: 5.5 < √n < 5.6 means 30.25 < n < 31.36, so n = 31.</p>',
      solution: U.steps([f(d) + '² = ' + f(lo2 / 100) + ' and ' + f(d2) + '² = ' + f(hi2 / 100), 'So ' + f(lo2 / 100) + ' < n < ' + f(hi2 / 100), 'n = <strong>' + first2 + '</strong>' + (first2 === last2 ? '' : ' (any whole number from ' + first2 + ' to ' + last2 + ' works)')]),
      verify: function () { return Math.sqrt(first2) > d && Math.sqrt(first2) < d2 && Math.sqrt(last2) < d2; }
    });
  }

  // 4. Place them on Roz's number line
  function lineQ() {
    var n = U.randInt(3, 8), items;
    do { items = costumes(n); } while (items.some(function (it) { return it.v < n; }));
    var sorted = items.slice().sort(function (x, y) { return x.v - y.v; });
    var letters = ['A', 'B', 'C', 'D'];
    sorted.forEach(function (it, i) { it.letter = letters[i]; });
    var ask = U.shuffle(items.slice()).slice(0, 2);
    var pic = U.numberLine({ min: n, max: n + 1, step: 1, small: 0.1, points: sorted.map(function (it) { return { x: it.v, label: it.letter }; }),
      aria: 'Number line from ' + n + ' to ' + (n + 1) + ' with points A, B, C and D from left to right' });
    return new U.Q({
      prompt: 'Points A, B, C and D on Roz’s number line stand for ' + U.shuffle(items.map(function (it) { return it.label; })).join(', ') + '. Which letter is each number?',
      before: pic,
      fields: ask.map(function (it) { return U.choice(it.label + ' is point', letters, it.letter); }),
      success: 'From left to right: ' + sorted.map(function (it) { return it.letter + ' = ' + it.label; }).join(', ') + '.',
      hint: '<p>Write each one as a decimal, then match it to the closest point. Square a decimal to see which side of it a root is on.</p>',
      solution: U.steps(sorted.map(function (it) { return it.label + (it.label.charAt(0) === '√' ? ': ' + rootLine(it.sqv, n) : ' = ' + f(it.v)) + ' → <strong>' + it.letter + '</strong>'; })),
      verify: function () { return sorted[0].v < sorted[1].v && sorted[1].v < sorted[2].v && sorted[2].v < sorted[3].v; }
    });
  }

  var PADS = [[2.5, 500], [4.9, 700], [8.1, 900], [3.6, 600], [6.4, 800], [1.6, 400]];

  // 5. BOSS: the landing pad
  function padQ() {
    var p = U.pick(PADS), a = p[0], side = p[1], area = U.val(a, 5), per = 4 * side, P = U.toSci(per);
    return new U.Q({
      prompt: 'BOSS: Roz’s new square landing pad has an area of ' + S(a, 5) + ' m². Write the area as a whole number, find the side length, then find the perimeter in scientific notation.',
      fields: [{ label: 'Area', kind: 'num', answer: area, suffix: 'm²', mistakes: [{ value: U.val(a, 4), msg: 'Slide the decimal 5 places right.' }] },
        { label: 'Side length', kind: 'num', answer: side, suffix: 'm', mistakes: [{ value: side / 10, msg: f(side / 10) + ' × ' + f(side / 10) + ' = ' + f(side * side / 100) + '. You need ' + f(area) + '.' }, { value: area / 2, msg: 'A square root isn’t half. Which number times itself makes ' + f(area) + '?' }] },
        { label: 'Perimeter', kind: 'sci', answer: P, suffix: 'm' }],
      success: S(a, 5) + ' = ' + f(area) + ' m². ' + side + ' × ' + side + ' = ' + f(area) + ', so the side is ' + side + ' m. Perimeter: 4 × ' + side + ' = ' + f(per) + ' m = ' + S(P.a, P.n) + ' m.',
      hint: '<p>Slide the decimal 5 places right to get the area. Then find the number that times itself makes it: ' + (side / 100) + ' × ' + (side / 100) + ' = ' + (side * side / 10000) + ', so try ' + (side / 100) + ' with two zeros on the end. Perimeter = 4 × side.</p>',
      solution: U.steps([S(a, 5) + ' = <strong>' + f(area) + '</strong> m²', side + ' × ' + side + ' = ' + f(area) + ', so the side is <strong>' + side + ' m</strong>', '4 × ' + side + ' = ' + f(per) + ' m = <strong>' + S(P.a, P.n) + ' m</strong>']),
      verify: function () { return side * side === area && U.same(U.val(P.a, P.n), 4 * side) && P.a >= 1 && P.a < 10; }
    });
  }

  var MAKERS = [decimalQ, compareQ, orderQ, boundQ, lineQ, padQ];
  U.BANK.l7 = function (index, nextName) { return MAKERS[index](nextName()); };
  U.L7 = { padQ: padQ, PADS: PADS };
})();
