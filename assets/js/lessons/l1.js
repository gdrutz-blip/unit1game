/*
 * Between the Squares (Lesson 1: Square Roots, B2.2 and B1.3)
 * Key move: area = side × side, so side = √area. When the area isn't a perfect square,
 * find the perfect squares just below and just above: 36 < 40 < 49, so the side is between 6 m and 7 m.
 * It's closer to 6 m: 40 is 4 away from 36 but 9 away from 49.
 * Traps from the handout: a square root is not half (√36 = 6, not 18), and √40 is not 20 (20 × 20 = 400).
 */
(function () {
  'use strict';
  var U = window.U1, f = U.num;

  var ROOMS = ['landing pad', 'garden bay', 'hatch', 'lab', 'greenhouse floor', 'solar field', 'storage room', 'airlock', 'dome floor', 'water tank'];

  /** A whole-number area that is not a perfect square, with its root between lo and lo + 1. */
  function notSquare(minRoot, maxRoot) {
    var lo = U.randInt(minRoot, maxRoot);
    var area = U.randInt(lo * lo + 1, (lo + 1) * (lo + 1) - 1);
    return { lo: lo, hi: lo + 1, area: area };
  }
  function gapText(a) {
    var lo = U.rootBelow(a), hi = lo + 1;
    return f(a) + ' is ' + f(a - lo * lo) + ' from ' + f(lo * lo) + ', but ' + f(hi * hi - a) + ' from ' + f(hi * hi);
  }

  // 0. Squares and square roots (with the zeros pattern and the "half" trap)
  function rootQ(name) {
    var kind = U.randInt(0, 3);
    if (kind === 0) {
      var n = U.randInt(4, 15);
      return new U.Q({
        prompt: 'Find the square: ' + f(n) + '²',
        fields: [{ label: f(n) + '² =', kind: 'num', answer: n * n,
          mistakes: [{ value: 2 * n, msg: 'Squaring is not doubling. ' + f(n) + '² means ' + f(n) + ' × ' + f(n) + '.' }] }],
        success: f(n) + ' × ' + f(n) + ' = ' + f(n * n) + '.',
        hint: '<p>Squaring multiplies a number by itself: 8² = 8 × 8 = 64. The 📋 Toolkit’s multiplication chart shows the squares on its shaded diagonal.</p>',
        solution: U.steps([f(n) + '² = ' + f(n) + ' × ' + f(n) + ' = <strong>' + f(n * n) + '</strong>']),
        verify: function () { return Math.pow(n, 2) === n * n; }
      });
    }
    var r, area, zeros = kind === 2;
    if (zeros) { var d = U.randInt(2, 9); r = d * 10; area = r * r; } else { r = U.randInt(kind === 3 ? 3 : 2, 15); area = r * r; } // √4 = 4 ÷ 2, so the “half” trap starts at 9
    var who = kind === 3;
    return new U.Q({
      prompt: who ? name + ' says √' + f(area) + ' = ' + f(area / 2) + ', because ' + f(area) + ' ÷ 2 = ' + f(area / 2) + '. What is √' + f(area) + ' really?'
        : 'Find the square root: √' + f(area) + (zeros ? ' (use the zeros pattern)' : ''),
      fields: [{ label: '√' + f(area) + ' =', kind: 'num', answer: r,
        mistakes: [
          { value: area / 2, msg: 'A square root is not half. Find the number that times itself makes ' + f(area) + '.' },
          { value: zeros ? r * 10 : -1, msg: 'Check by multiplying: ' + f(r * 10) + ' × ' + f(r * 10) + ' = ' + f(r * r * 100) + ', not ' + f(area) + '.' },
          { value: area, msg: 'That’s the number under the root. Which number times itself makes it?' }
        ],
        wrong: 'Check by multiplying your answer by itself.' }],
      success: f(r) + ' × ' + f(r) + ' = ' + f(area) + ', so √' + f(area) + ' = ' + f(r) + '.',
      hint: zeros ? '<p>Zeros pattern: 20 × 20 = 400, so √400 = 20. Which digit times itself makes ' + f(area / 100) + '?</p>'
        : '<p>A square root undoes squaring: √64 = 8, because 8 × 8 = 64. Look for ' + f(area) + ' on the 📋 Toolkit’s shaded diagonal.</p>',
      solution: U.steps(zeros ? [f(r / 10) + ' × ' + f(r / 10) + ' = ' + f(area / 100) + ', so ' + f(r) + ' × ' + f(r) + ' = ' + f(area) + '.', '√' + f(area) + ' = <strong>' + f(r) + '</strong>']
        : [f(r) + ' × ' + f(r) + ' = ' + f(area), 'So √' + f(area) + ' = <strong>' + f(r) + '</strong>' + (who ? ', not ' + f(area / 2) + '. A square root is not half.' : '')]),
      verify: function () { return Math.sqrt(area) === r; }
    });
  }

  // 1. Squares and geometry: side and perimeter from the area, or area and perimeter from the side
  function roomQ(name) {
    var room = U.pick(ROOMS), s = U.randInt(3, 15);
    if (U.randInt(0, 1)) {
      var a = s * s;
      return new U.Q({
        prompt: 'Roz’s square ' + room + ' has an area of ' + f(a) + ' m². Find its side length and its perimeter.',
        fields: [
          { label: 'Side length', kind: 'num', answer: s, suffix: 'm',
            mistakes: [{ value: a / 2, msg: 'A square root is not half: side = √' + f(a) + '.' }, { value: a / 4, msg: 'Dividing by 4 gives the side from a perimeter. Here you have the area: side = √area.' }] },
          { label: 'Perimeter', kind: 'num', answer: 4 * s, suffix: 'm',
            mistakes: [{ value: 4 * a, msg: 'Perimeter = 4 × side, not 4 × area.' }, { value: 2 * s, msg: 'A square has 4 sides: perimeter = 4 × side.' }] }
        ],
        success: 'Side = √' + f(a) + ' = ' + f(s) + ' m. Perimeter = 4 × ' + f(s) + ' = ' + f(4 * s) + ' m.',
        hint: '<p>Area of a square = side × side, so side = √area. Perimeter = 4 × side.</p>',
        solution: U.steps(['Side = √' + f(a) + ' = <strong>' + f(s) + ' m</strong> (' + f(s) + ' × ' + f(s) + ' = ' + f(a) + ')', 'Perimeter = 4 × ' + f(s) + ' = <strong>' + f(4 * s) + ' m</strong>']),
        verify: function () { return Math.sqrt(a) === s; }
      });
    }
    return new U.Q({
      prompt: 'Roz’s square ' + room + ' is ' + f(s) + ' m on each side. Find its area and its perimeter.',
      fields: [
        { label: 'Area', kind: 'num', answer: s * s, suffix: 'm²',
          mistakes: [{ value: 2 * s, msg: 'Squaring is not doubling: area = ' + f(s) + ' × ' + f(s) + '.' }, { value: 4 * s, msg: 'That’s the perimeter. Area = side × side.' }] },
        { label: 'Perimeter', kind: 'num', answer: 4 * s, suffix: 'm',
          mistakes: [{ value: s * s, msg: 'That’s the area. Perimeter = 4 × side.' }, { value: 2 * s, msg: 'A square has 4 sides: perimeter = 4 × side.' }] }
      ],
      success: 'Area = ' + f(s) + ' × ' + f(s) + ' = ' + f(s * s) + ' m². Perimeter = 4 × ' + f(s) + ' = ' + f(4 * s) + ' m.',
      hint: '<p>Area = side × side. Perimeter = 4 × side.</p>',
      solution: U.steps(['Area = ' + f(s) + ' × ' + f(s) + ' = <strong>' + f(s * s) + ' m²</strong>', 'Perimeter = 4 × ' + f(s) + ' = <strong>' + f(4 * s) + ' m</strong>']),
      verify: function () { return Math.pow(s, 2) === s * s; }
    });
  }

  // 2. Between which two whole numbers is the side?
  function betweenQ(name) {
    var p = notSquare(2, 14), room = U.pick(ROOMS);
    return new U.Q({
      prompt: 'Roz’s square ' + room + ' has an area of ' + f(p.area) + ' m². Its side length is between which two whole numbers of metres?',
      fields: [
        { label: 'Between', kind: 'num', answer: p.lo, suffix: 'm',
          mistakes: [{ value: p.lo * p.lo, msg: 'That’s the perfect square below ' + f(p.area) + '. The side is between their square roots.' }, { value: p.area / 2, msg: 'A square root is not half.' }] },
        { label: 'and', kind: 'num', answer: p.hi, suffix: 'm',
          mistakes: [{ value: p.hi * p.hi, msg: 'That’s the perfect square above ' + f(p.area) + '. The side is between their square roots.' }] }
      ],
      success: f(p.lo * p.lo) + ' < ' + f(p.area) + ' < ' + f(p.hi * p.hi) + ', so the side is between ' + f(p.lo) + ' m and ' + f(p.hi) + ' m.',
      hint: '<p>Find the perfect squares just below and just above ' + f(p.area) + '. The side sits between their square roots.</p>',
      solution: U.steps([f(p.lo) + '² = ' + f(p.lo * p.lo) + ' and ' + f(p.hi) + '² = ' + f(p.hi * p.hi) + '.', f(p.lo * p.lo) + ' < ' + f(p.area) + ' < ' + f(p.hi * p.hi) + ', so the side is between <strong>' + f(p.lo) + ' m and ' + f(p.hi) + ' m</strong>.']) +
        U.sandwich(p.lo, p.area, p.hi, '?'),
      verify: function () { return Math.sqrt(p.area) > p.lo && Math.sqrt(p.area) < p.hi; }
    });
  }

  // 3. Closer to which whole number?
  function closerQ(name) {
    var p = notSquare(2, 14), c = U.closerRoot(p.area);
    var greta = U.randInt(0, 1), other = c === p.lo ? p.hi : p.lo;
    var opts = [f(p.lo), f(p.hi)];
    return new U.Q({
      prompt: greta ? name + ' says √' + f(p.area) + ' is closer to ' + f(other) + ' than to ' + f(c) + '. Use perfect squares to check. Which whole number is √' + f(p.area) + ' closer to?'
        : 'Roz’s landing pad has an area of ' + f(p.area) + ' m². Is its side length closer to ' + f(p.lo) + ' m or to ' + f(p.hi) + ' m?',
      fields: [U.choice('√' + f(p.area) + ' is closer to', opts, f(c),
        [{ value: opts.indexOf(f(other)), msg: 'Compare the distances: ' + gapText(p.area) + '.' }])],
      success: gapText(p.area) + ', so √' + f(p.area) + ' is closer to ' + f(c) + '.',
      hint: '<p>' + f(p.lo * p.lo) + ' < ' + f(p.area) + ' < ' + f(p.hi * p.hi) + '. How far is ' + f(p.area) + ' from each perfect square? The closer square wins.</p>',
      solution: U.steps([f(p.lo * p.lo) + ' < ' + f(p.area) + ' < ' + f(p.hi * p.hi) + ', so √' + f(p.area) + ' is between ' + f(p.lo) + ' and ' + f(p.hi) + '.', gapText(p.area) + '.', 'So √' + f(p.area) + ' is closer to <strong>' + f(c) + '</strong>.']) +
        U.sandwich(p.lo, p.area, p.hi),
      verify: function () { return Math.abs(Math.sqrt(p.area) - c) < Math.abs(Math.sqrt(p.area) - other); }
    });
  }

  // 4. From perimeter to area, or two rooms
  function perimeterQ(name) {
    if (U.randInt(0, 1)) {
      var s = U.randInt(3, 15), P = 4 * s;
      return new U.Q({
        prompt: 'A square solar field has a perimeter of ' + f(P) + ' m. What is its area?',
        fields: [{ label: 'Area', kind: 'num', answer: s * s, suffix: 'm²',
          mistakes: [
            { value: s, msg: 'That’s the side length. Now square it to find the area.' },
            { value: 2 * s, msg: 'Squaring is not doubling: area = ' + f(s) + ' × ' + f(s) + '.' },
            { value: (P / 2) * (P / 2), msg: 'A square has 4 equal sides: side = perimeter ÷ 4.' }
          ] }],
        success: 'Side = ' + f(P) + ' ÷ 4 = ' + f(s) + ' m. Area = ' + f(s) + '² = ' + f(s * s) + ' m².',
        hint: '<p>Perimeter = 4 × side, so side = perimeter ÷ 4. Then area = side × side.</p>',
        solution: U.steps(['Side = ' + f(P) + ' ÷ 4 = ' + f(s) + ' m', 'Area = ' + f(s) + ' × ' + f(s) + ' = <strong>' + f(s * s) + ' m²</strong>']),
        verify: function () { return (P / 4) * (P / 4) === s * s; }
      });
    }
    var a = U.randInt(3, 8), b = a + U.randInt(2, 6);
    var big = b * b - a * a;
    return new U.Q({
      prompt: 'Two of Roz’s square rooms have perimeters of ' + f(4 * a) + ' m and ' + f(4 * b) + ' m. How much greater is the area of the larger room?',
      fields: [{ label: 'The larger area is greater by', kind: 'num', answer: big, suffix: 'm²',
        mistakes: [
          { value: (b - a) * (b - a), msg: 'Find each area first, then subtract. Squaring the difference of the sides is not the same.' },
          { value: 4 * b - 4 * a, msg: 'That compares the perimeters. Find each side (perimeter ÷ 4), then each area.' },
          { value: b - a, msg: 'That compares the sides. Square each side to get the areas, then subtract.' }
        ] }],
      success: 'Sides ' + f(a) + ' m and ' + f(b) + ' m, areas ' + f(a * a) + ' m² and ' + f(b * b) + ' m²: ' + f(b * b) + ' − ' + f(a * a) + ' = ' + f(big) + ' m².',
      hint: '<p>Side = perimeter ÷ 4. Area = side × side. Then subtract the areas.</p>',
      solution: U.steps(['Sides: ' + f(4 * a) + ' ÷ 4 = ' + f(a) + ' m and ' + f(4 * b) + ' ÷ 4 = ' + f(b) + ' m.', 'Areas: ' + f(a) + '² = ' + f(a * a) + ' m² and ' + f(b) + '² = ' + f(b * b) + ' m².', f(b * b) + ' − ' + f(a * a) + ' = <strong>' + f(big) + ' m²</strong>']),
      verify: function () { return Math.pow(4 * b / 4, 2) - Math.pow(4 * a / 4, 2) === big; }
    });
  }

  // 5. Challenge: largest square floor from tiles, how many areas fit, or which is greater
  function bossQ(name) {
    var kind = U.randInt(0, 2);
    if (kind === 0) {
      var s = U.randInt(6, 14), left = U.randInt(1, 2 * s), tiles = s * s + left;
      return new U.Q({
        prompt: 'Roz has ' + f(tiles) + ' square floor tiles. Each tile is 1 m². She builds the largest square floor she can. How long is its side? How many tiles are left over?',
        fields: [
          { label: 'Side length', kind: 'num', answer: s, suffix: 'm',
            mistakes: [{ value: s + 1, msg: f(s + 1) + ' × ' + f(s + 1) + ' = ' + f((s + 1) * (s + 1)) + ' tiles. That’s too many.' }] },
          { label: 'Tiles left over', kind: 'num', answer: left, suffix: 'tiles' }
        ],
        success: f(s) + ' × ' + f(s) + ' = ' + f(s * s) + ', and ' + f(tiles) + ' − ' + f(s * s) + ' = ' + f(left) + ' left over.',
        hint: '<p>Find the largest perfect square that is not more than ' + f(tiles) + '. Its square root is the side.</p>',
        solution: U.steps([f(s) + ' × ' + f(s) + ' = ' + f(s * s) + ', and ' + f(s + 1) + ' × ' + f(s + 1) + ' = ' + f((s + 1) * (s + 1)) + ' is too many.', 'Side = <strong>' + f(s) + ' m</strong>.', f(tiles) + ' − ' + f(s * s) + ' = <strong>' + f(left) + ' tiles</strong> left over.']),
        verify: function () { return Math.floor(Math.sqrt(tiles)) === s && tiles - s * s === left; }
      });
    }
    if (kind === 1) {
      var n = U.randInt(4, 14), count = 2 * n;
      return new U.Q({
        prompt: 'A square has a whole-number area, and its side length is between ' + f(n) + ' m and ' + f(n + 1) + ' m. How many different areas are possible?',
        fields: [{ label: 'Number of areas', kind: 'num', answer: count,
          mistakes: [
            { value: count + 1, msg: 'The side is between ' + f(n) + ' and ' + f(n + 1) + ', so the perfect squares ' + f(n * n) + ' and ' + f((n + 1) * (n + 1)) + ' don’t count.' },
            { value: count - 1, msg: 'Count both ends: from ' + f(n * n + 1) + ' to ' + f((n + 1) * (n + 1) - 1) + ' is (last − first) + 1 areas.' },
            { value: count + 2, msg: 'Leave out the two perfect squares: they make whole-number sides.' }
          ] }],
        success: 'The areas are ' + f(n * n + 1) + ' to ' + f((n + 1) * (n + 1) - 1) + ': ' + f((n + 1) * (n + 1) - 1) + ' − ' + f(n * n + 1) + ' + 1 = ' + f(count) + '.',
        hint: '<p>' + f(n) + '² = ' + f(n * n) + ' and ' + f(n + 1) + '² = ' + f((n + 1) * (n + 1)) + '. Which whole-number areas are between them?</p>',
        solution: U.steps([f(n) + '² = ' + f(n * n) + ' and ' + f(n + 1) + '² = ' + f((n + 1) * (n + 1)) + ', so the areas are ' + f(n * n + 1) + ' to ' + f((n + 1) * (n + 1) - 1) + '.', f((n + 1) * (n + 1) - 1) + ' − ' + f(n * n + 1) + ' + 1 = <strong>' + f(count) + ' areas</strong>']),
        verify: function () { var c = 0; for (var a = 1; a < 300; a++) if (Math.sqrt(a) > n && Math.sqrt(a) < n + 1) c++; return c === count; }
      });
    }
    var w = U.randInt(4, 14), A = w * w + U.pick([-3, -2, -1, 1, 2, 3]);
    var bigger = A > w * w ? '√' + f(A) : f(w);
    var opts = ['√' + f(A), f(w)];
    return new U.Q({
      prompt: 'Which is greater, √' + f(A) + ' or ' + f(w) + '?',
      fields: [U.choice('The greater number', opts, bigger,
        [{ test: function () { return true; }, msg: 'Write ' + f(w) + ' as a square root: ' + f(w) + ' = √' + f(w * w) + '. Then compare ' + f(A) + ' and ' + f(w * w) + '.' }])],
      success: f(w) + ' = √' + f(w * w) + ', and ' + f(A) + (A > w * w ? ' > ' : ' < ') + f(w * w) + ', so ' + bigger + ' is greater.',
      hint: '<p>Write the whole number as a square root: ' + f(w) + ' = √' + f(w * w) + '. The bigger number under the root wins.</p>',
      solution: U.steps([f(w) + ' = √' + f(w * w), f(A) + (A > w * w ? ' is more than ' : ' is less than ') + f(w * w) + ', so <strong>' + bigger + '</strong> is greater.']),
      verify: function () { return (Math.sqrt(A) > w) === (bigger !== f(w)); }
    });
  }

  var MAKERS = [rootQ, roomQ, betweenQ, closerQ, perimeterQ, bossQ];
  U.BANK.l1 = function (index, nextName) { return MAKERS[index](nextName()); };
})();
