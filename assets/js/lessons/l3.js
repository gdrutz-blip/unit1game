/*
 * Estimate and Check (Lesson 3: Estimating Square Roots, B1.3)
 * Key move: find the perfect squares on each side. First guess = (how far above the lower square) ÷ (the gap):
 * √52: 52 is 3 above 49, the gap is 15, 3 ÷ 15 = 0.2, so try 7.2. Then check by squaring:
 * 7.2² = 51.84 and 7.3² = 53.29, so √52 ≈ 7.2.
 * Traps from the lesson: it's not halfway (Sofia's 7.5), divide, don't copy (4 above 36 doesn't make 6.4),
 * and always check by squaring. No calculator: squaring a decimal comes with a tip (72 × 72 = 5184).
 */
(function () {
  'use strict';
  var U = window.U1, f = U.num;

  /** A non-square area whose root has a fair nearest tenth. */
  function area(minRoot, maxRoot) {
    for (;;) {
      var lo = U.randInt(minRoot, maxRoot), a = U.randInt(lo * lo + 1, (lo + 1) * (lo + 1) - 1);
      var t = U.rootTenth(a);
      if (t !== null && t !== lo + 1 && t !== lo) return { lo: lo, hi: lo + 1, a: a, est: t };
    }
  }
  function tips(t) { return '(' + U.tip(t) + ', ' + U.tip(U.clean(t + 0.1)) + ')'; }
  /** "7.2² = 51.84 and 7.3² = 53.29" for the estimate and its neighbour on the far side. */
  function check(p) {
    var below = U.sq(p.est) < p.a ? p.est : U.clean(p.est - 0.1);
    var above = U.clean(below + 0.1);
    return { below: below, above: above, text: f(below) + '² = ' + f(U.sq(below)) + ' and ' + f(above) + '² = ' + f(U.sq(above)) };
  }
  function closerText(p, c) {
    var d1 = U.clean(p.a - U.sq(c.below)), d2 = U.clean(U.sq(c.above) - p.a);
    return f(p.a) + ' is ' + f(d1) + ' from ' + f(U.sq(c.below)) + ' and ' + f(d2) + ' from ' + f(U.sq(c.above)) + ', so √' + f(p.a) + ' ≈ ' + f(p.est) + '.';
  }

  // 0. Part A: the perfect squares on each side
  function squaresQ() {
    var lo = U.randInt(2, 14), a = U.randInt(lo * lo + 1, (lo + 1) * (lo + 1) - 1), hi = lo + 1;
    return new U.Q({
      prompt: 'Roz’s floor has an area of ' + f(a) + ' m². Find the perfect squares just below and just above ' + f(a) + '. Then: √' + f(a) + ' is between which two whole numbers?',
      fields: [
        { label: 'Square just below', kind: 'num', answer: lo * lo, mistakes: [{ value: lo, msg: 'That’s the root. The perfect square is ' + f(lo) + ' × ' + f(lo) + '.' }] },
        { label: 'Square just above', kind: 'num', answer: hi * hi, mistakes: [{ value: hi, msg: 'That’s the root. The perfect square is ' + f(hi) + ' × ' + f(hi) + '.' }] },
        { label: '√' + f(a) + ' is between', kind: 'num', answer: lo, mistakes: [{ value: lo * lo, msg: 'The root is between the square roots of the perfect squares.' }] },
        { label: 'and', kind: 'num', answer: hi, mistakes: [{ value: hi * hi, msg: 'The root is between the square roots of the perfect squares.' }] }
      ],
      success: f(lo * lo) + ' < ' + f(a) + ' < ' + f(hi * hi) + ', so √' + f(a) + ' is between ' + f(lo) + ' and ' + f(hi) + '.',
      hint: '<p>Perfect squares: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169, 196, 225. Find ' + f(a) + ' between two of them.</p>',
      solution: U.steps([f(lo) + ' × ' + f(lo) + ' = ' + f(lo * lo) + ' and ' + f(hi) + ' × ' + f(hi) + ' = ' + f(hi * hi) + '.', f(lo * lo) + ' < ' + f(a) + ' < ' + f(hi * hi) + ', so √' + f(a) + ' is between <strong>' + f(lo) + ' and ' + f(hi) + '</strong>.']),
      verify: function () { return lo * lo < a && a < hi * hi && Math.sqrt(a) > lo && Math.sqrt(a) < hi; }
    });
  }

  // 1. Part C: how far above the lower square, and how big is the gap?
  function distanceQ() {
    var lo = U.randInt(3, 14), a = U.randInt(lo * lo + 1, (lo + 1) * (lo + 1) - 1), hi = lo + 1;
    var d = a - lo * lo, g = hi * hi - lo * lo;
    return new U.Q({
      prompt: 'Roz’s greenhouse has an area of ' + f(a) + ' m². How far is ' + f(a) + ' above the lower perfect square? How big is the gap between the perfect squares on each side?',
      fields: [
        { label: f(a) + ' is this far above ' + f(lo * lo), kind: 'num', answer: d,
          mistakes: [{ value: hi * hi - a, msg: 'That’s the distance to the square above. Measure from the square below: ' + f(a) + ' − ' + f(lo * lo) + '.' }] },
        { label: 'The gap from ' + f(lo * lo) + ' to ' + f(hi * hi), kind: 'num', answer: g,
          mistakes: [{ value: 1, msg: 'The gap is between the perfect squares, not their roots: ' + f(hi * hi) + ' − ' + f(lo * lo) + '.' }] }
      ],
      success: f(a) + ' − ' + f(lo * lo) + ' = ' + f(d) + ', and ' + f(hi * hi) + ' − ' + f(lo * lo) + ' = ' + f(g) + '. First guess: ' + f(d) + ' ÷ ' + f(g) + ' of the way from ' + f(lo) + ' to ' + f(hi) + '.',
      hint: '<p>The perfect squares on each side are ' + f(lo * lo) + ' and ' + f(hi * hi) + '. Subtract.</p>',
      solution: U.steps(['Distance above: ' + f(a) + ' − ' + f(lo * lo) + ' = <strong>' + f(d) + '</strong>', 'Gap: ' + f(hi * hi) + ' − ' + f(lo * lo) + ' = <strong>' + f(g) + '</strong>']),
      verify: function () { return d + lo * lo === a && g === 2 * lo + 1; }
    });
  }

  // 2. Estimate to one decimal place, and check by squaring
  function estimateQ(name) {
    var p = area(3, 12), c = check(p);
    var d = p.a - p.lo * p.lo, g = p.hi * p.hi - p.lo * p.lo;
    var copy = d < 10 ? U.clean(p.lo + d / 10) : null;
    var mistakes = [{ value: U.clean(p.lo + 0.5), msg: 'It’s not halfway. Check by squaring: ' + f(p.lo + 0.5) + '² = ' + f(U.sq(p.lo + 0.5)) + '.' }];
    if (copy !== null && copy !== p.est) mistakes.push({ value: copy, msg: 'Divide, don’t copy: ' + f(p.a) + ' is ' + f(d) + ' above ' + f(p.lo * p.lo) + ' out of a gap of ' + f(g) + '. That’s ' + f(d) + ' ÷ ' + f(g) + ' of the way.' });
    var other = c.below === p.est ? c.above : c.below;
    mistakes.push({ value: other, msg: 'Close! Square both: ' + c.text + '. Which square is closer to ' + f(p.a) + '?' });
    return new U.Q({
      prompt: 'Estimate √' + f(p.a) + ' to one decimal place. ' + tips(c.below),
      fields: [{ label: '√' + f(p.a) + ' ≈', kind: 'num', answer: p.est, mistakes: mistakes,
        wrong: 'Find the perfect squares on each side first: ' + f(p.lo * p.lo) + ' < ' + f(p.a) + ' < ' + f(p.hi * p.hi) + '.' }],
      success: c.text + '. ' + closerText(p, c),
      hint: '<p>' + f(p.lo * p.lo) + ' < ' + f(p.a) + ' < ' + f(p.hi * p.hi) + '. First guess: ' + f(p.a) + ' is ' + f(d) + ' above ' + f(p.lo * p.lo) + ', and the gap is ' + f(g) + '. ' + f(d) + ' ÷ ' + f(g) + ' is about ' + f(Math.round(d / g * 10) / 10) + '. Then square your guess and the next tenth to check.</p>',
      solution: U.steps([f(p.lo * p.lo) + ' < ' + f(p.a) + ' < ' + f(p.hi * p.hi) + ', so √' + f(p.a) + ' is between ' + f(p.lo) + ' and ' + f(p.hi) + '.',
        'First guess: ' + f(d) + ' ÷ ' + f(g) + ' ≈ ' + f(Math.round(d / g * 10) / 10) + ', so try ' + f(U.clean(p.lo + Math.round(d / g * 10) / 10)) + '.',
        'Check: ' + c.text + '.', closerText(p, c).replace(f(p.est) + '.', '<strong>' + f(p.est) + '</strong>.')]),
      verify: function () { return Math.abs(Math.sqrt(p.a) - p.est) <= 0.05 && U.sq(c.below) < p.a && U.sq(c.above) > p.a; }
    });
  }

  // 3. Sofia's mistake: square the estimate. Too high or too low?
  function checkQ(name) {
    var p = area(3, 12), c = check(p);
    // The guess is never the right estimate (√20 ≈ 4.5 is right even though 4.5 is a little high).
    var guess = U.pick([U.clean(p.lo + 0.5), c.below === p.est ? c.above : c.below, U.clean(p.est + (U.randInt(0, 1) ? 0.2 : -0.2))].filter(function (g) {
      return g > p.lo && g < p.hi && g !== p.est && U.sq(g) !== p.a;
    }));
    var high = U.sq(guess) > p.a;
    var opts = ['Too high', 'Too low'];
    return new U.Q({
      prompt: name + ' says √' + f(p.a) + ' ≈ ' + f(guess) + (guess === U.clean(p.lo + 0.5) ? ', “because ' + f(guess) + ' is halfway between ' + f(p.lo) + ' and ' + f(p.hi) + '.”' : '.') + ' Square ' + f(guess) + ' to check. (' + U.tip(guess) + ')',
      fields: [
        { label: f(guess) + '² =', kind: 'num', answer: U.sq(guess),
          mistakes: [{ value: U.clean(guess * 2), msg: 'Squaring is not doubling: ' + f(guess) + ' × ' + f(guess) + '.' }, { value: Math.round(guess * 10) * Math.round(guess * 10), msg: 'Use the tip, then place the decimal: tenths × tenths make hundredths, so the answer has 2 decimal places.' }] },
        U.choice('The estimate is', opts, high ? 'Too high' : 'Too low',
          [{ value: high ? 1 : 0, msg: 'Compare ' + f(U.sq(guess)) + ' with ' + f(p.a) + '. A square that’s too big means the estimate is too big.' }])
      ],
      success: f(guess) + '² = ' + f(U.sq(guess)) + ', which is ' + (high ? 'more' : 'less') + ' than ' + f(p.a) + ', so ' + f(guess) + ' is too ' + (high ? 'high' : 'low') + '. A better estimate: ' + f(p.est) + '.',
      hint: '<p>Use the tip: ' + U.tip(guess) + '. Tenths × tenths make hundredths, so ' + f(guess) + '² has 2 decimal places. Then compare it with ' + f(p.a) + '.</p>',
      solution: U.steps([f(guess) + '² = <strong>' + f(U.sq(guess)) + '</strong> (' + U.tip(guess) + ', then 2 decimal places)',
        f(U.sq(guess)) + (high ? ' > ' : ' < ') + f(p.a) + ', so the estimate is <strong>too ' + (high ? 'high' : 'low') + '</strong>.',
        'Better: ' + c.text + ', so √' + f(p.a) + ' ≈ ' + f(p.est) + '.']),
      verify: function () { return Math.abs(U.sq(guess) - guess * guess) < 1e-9 && (Math.sqrt(p.a) < guess) === high; }
    });
  }

  // 4. Fence for a square greenhouse
  function fenceQ() {
    for (;;) {
      var p = area(4, 12), c = check(p);
      var fence = U.clean(4 * p.est);
      if (Number.isInteger(fence)) continue;
      return new U.Q({
        prompt: 'Roz’s square greenhouse has an area of ' + f(p.a) + ' m². Estimate the side length to one decimal place, then find how much fence goes all the way around. ' + tips(c.below),
        fields: [
          { label: 'Side length ≈', kind: 'num', answer: p.est, suffix: 'm',
            mistakes: [{ value: U.clean(p.lo + 0.5), msg: 'It’s not halfway. Square to check.' }, { value: c.below === p.est ? c.above : c.below, msg: 'Close! Which square is closer: ' + c.text + '?' }] },
          { label: 'Fence', kind: 'num', answer: fence, suffix: 'm',
            mistakes: [{ value: U.clean(2 * p.est), msg: 'A square has 4 sides: fence = 4 × side.' }, { value: 4 * p.a, msg: 'Use the side length, not the area: fence = 4 × side.' }] }
        ],
        success: '√' + f(p.a) + ' ≈ ' + f(p.est) + ' m, and 4 × ' + f(p.est) + ' = ' + f(fence) + ' m of fence.',
        hint: '<p>' + f(p.lo * p.lo) + ' < ' + f(p.a) + ' < ' + f(p.hi * p.hi) + '. Estimate, check by squaring, then fence = 4 × side.</p>',
        solution: U.steps([f(p.lo * p.lo) + ' < ' + f(p.a) + ' < ' + f(p.hi * p.hi) + '.', c.text + '. ' + closerText(p, c), 'Fence = 4 × ' + f(p.est) + ' = <strong>' + f(fence) + ' m</strong>']),
        verify: function () { return Math.abs(Math.sqrt(p.a) - p.est) <= 0.05 && Math.abs(fence - 4 * p.est) < 1e-9; }
      });
    }
  }

  // 5. Reverse: which areas give a side between n and n.5? Or compare √a with a decimal.
  function reverseQ() {
    if (U.randInt(0, 1)) {
      var n = U.randInt(4, 12), h = U.clean(n + 0.5), top = Math.floor(U.sq(h)), first = n * n + 1;
      return new U.Q({
        prompt: 'Roz wants a square room with a whole-number area. Its side must be more than ' + f(n) + ' m but less than ' + f(h) + ' m. What are the smallest and the largest areas she can choose? (' + U.tip(h) + ')',
        fields: [
          { label: 'Smallest area', kind: 'num', answer: first, suffix: 'm²', mistakes: [{ value: n * n, msg: '√' + f(n * n) + ' = ' + f(n) + ' exactly. The side must be MORE than ' + f(n) + '.' }] },
          { label: 'Largest area', kind: 'num', answer: top, suffix: 'm²', mistakes: [{ value: top + 1, msg: f(h) + '² = ' + f(U.sq(h)) + ', so ' + f(top + 1) + ' is too big.' }, { value: (n + 1) * (n + 1) - 1, msg: 'The side must be less than ' + f(h) + ', not ' + f(n + 1) + '. Square ' + f(h) + '.' }] }
        ],
        success: f(n) + '² = ' + f(n * n) + ' and ' + f(h) + '² = ' + f(U.sq(h)) + ', so the areas are ' + f(first) + ' to ' + f(top) + ' m².',
        hint: '<p>Square both ends: ' + f(n) + '² and ' + f(h) + '². The area must be between them.</p>',
        solution: U.steps([f(n) + '² = ' + f(n * n) + ' and ' + f(h) + '² = ' + f(U.sq(h)) + '.', 'So ' + f(n * n) + ' < area < ' + f(U.sq(h)) + ': from <strong>' + f(first) + ' m²</strong> to <strong>' + f(top) + ' m²</strong>.']),
        verify: function () { return Math.sqrt(first) > n && Math.sqrt(first - 1) <= n && Math.sqrt(top) < h && Math.sqrt(top + 1) >= h; }
      });
    }
    var p = area(4, 12), dec;
    do { dec = U.clean(p.lo + U.randInt(1, 9) / 10); } while (U.sq(dec) === p.a);
    var s = Math.sqrt(p.a) < dec ? '<' : '>';
    return new U.Q({
      prompt: 'Insert < or > without a calculator: √' + f(p.a) + ' ___ ' + f(dec) + '   (' + U.tip(dec) + ')',
      fields: [U.choice('√' + f(p.a) + ' ___ ' + f(dec), ['<', '>'], s,
        [{ test: function () { return true; }, msg: 'Square ' + f(dec) + ': ' + f(dec) + '² = ' + f(U.sq(dec)) + '. Compare that with ' + f(p.a) + '.' }])],
      success: f(dec) + '² = ' + f(U.sq(dec)) + (s === '<' ? ' > ' : ' < ') + f(p.a) + ', so √' + f(p.a) + ' ' + s + ' ' + f(dec) + '.',
      hint: '<p>Square both numbers. The bigger square is the bigger number: (√' + f(p.a) + ')² = ' + f(p.a) + '.</p>',
      solution: U.steps(['(√' + f(p.a) + ')² = ' + f(p.a) + ' and ' + f(dec) + '² = ' + f(U.sq(dec)) + '.', 'So √' + f(p.a) + ' <strong>' + s + '</strong> ' + f(dec) + '.']),
      verify: function () { return (Math.sqrt(p.a) < dec) === (s === '<'); }
    });
  }

  var MAKERS = [squaresQ, distanceQ, estimateQ, checkQ, fenceQ, reverseQ];
  U.BANK.l3 = function (index, nextName) { return MAKERS[index](nextName()); };
})();
