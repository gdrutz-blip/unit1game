/*
 * Power Up! (Lesson 5: Scientific Notation and Large Numbers, B1.1)
 * Key move: a × 10ⁿ, where 1 ≤ a < 10: exactly one non-zero digit before the decimal point.
 * 450 000 = 4.5 × 10⁵ (the decimal slid 5 places left). Compare the exponents first, then the front numbers.
 * Fix the form: 48 × 10⁵ = 4.8 × 10⁶ (front smaller, exponent up); 0.9 × 10⁸ = 9 × 10⁷ (front bigger, exponent down).
 * Multiply: multiply the fronts, add the exponents. Divide: divide the fronts, subtract the exponents. Then fix the form.
 * Roz's distance chart: satellite 36 000 km, Moon 400 000 km, Mars probe 60 000 000 km, Sun 150 000 000 km.
 */
(function () {
  'use strict';
  var U = window.U1, f = U.num, S = U.sci;

  /** A front number in proper form: 4.5, 7, 3.06 or 2.4. */
  function front() {
    var r = U.randInt(0, 9);
    if (r < 2) return U.randInt(1, 9);
    if (r < 3) { var k; do { k = U.randInt(101, 999); } while (k % 10 === 0); return U.clean(k / 100); }
    var t; do { t = U.randInt(11, 99); } while (t % 10 === 0); return U.clean(t / 10);
  }
  /** Digits of a front number with no decimal point: 4.5 → 45, 3.06 → 306. */
  function digits(a) { return +String(a).replace('.', ''); }
  function decimals(a) { var s = String(a); return s.indexOf('.') < 0 ? 0 : s.length - s.indexOf('.') - 1; }
  function zerosIn(x) { var m = /0+$/.exec(String(x)); return m ? m[0].length : 0; }

  // 0. Standard form → scientific notation
  function toSciQ() {
    var a = front(), n = U.randInt(3, 10), x = U.val(a, n), z = zerosIn(x);
    return new U.Q({
      prompt: 'Write ' + f(x) + ' in scientific notation.',
      fields: [{ label: f(x) + ' =', kind: 'sci', answer: { a: a, n: n },
        mistakes: [
          { test: function (v) { return z !== n && v.n === z && U.same(v.a, a); }, msg: 'Count the places the decimal slides, not the zeros. It slides until there’s one digit in front.' },
          { test: function (v) { return U.same(v.a, a) && Math.abs(v.n - n) === 1; }, msg: 'Count the places again: from the end of ' + f(x) + ' to just after the ' + String(a).charAt(0) + ' is ' + n + ' places.' },
          { test: function (v) { return v.n < 0; }, msg: 'It’s a big number, so the exponent is positive.' }
        ] }],
      success: 'The decimal slides ' + n + ' places left: ' + S(a, n) + '.',
      hint: '<p>Slide the decimal left until there’s exactly one non-zero digit in front of it. Count the places: that’s the exponent. 450 000 = 4.5 × 10⁵.</p>',
      solution: U.steps(['Front number: ' + f(a) + ' (one digit before the decimal point).', 'The decimal slides ' + n + ' places left to get from ' + f(x) + ' to ' + f(a) + '.', f(x) + ' = <strong>' + S(a, n) + '</strong>']),
      verify: function () { return U.same(U.val(a, n), x) && a >= 1 && a < 10; }
    });
  }

  // 1. Scientific notation → a regular number
  function toStdQ() {
    var a = front(), n = U.randInt(3, 9), x = U.val(a, n), dec = decimals(a);
    var wrong = dec > 0 ? U.val(digits(a), n) : null;
    return new U.Q({
      prompt: 'Un-squish it: write ' + S(a, n) + ' as a regular number.',
      fields: [{ label: S(a, n) + ' =', kind: 'num', answer: x, wide: true,
        mistakes: [
          { value: wrong, msg: 'Don’t just add ' + n + ' zeros. The decimal slides ' + n + ' places right, and the digits after the decimal point use up ' + dec + ' of them.' },
          { value: U.clean(x * 10), msg: 'Slide exactly ' + n + ' places right.' },
          { value: U.clean(x / 10), msg: 'Slide exactly ' + n + ' places right.' }
        ] }],
      success: 'The decimal slides ' + n + ' places right: ' + f(x) + '.',
      hint: '<p>10' + U.sup(n) + ' means slide the decimal ' + n + ' places right. Fill empty places with zeros. 3.2 × 10⁴ = 32 000.</p>',
      solution: U.steps(['Start with ' + f(a) + '.', 'Slide the decimal ' + n + ' places right, filling empty places with zeros.', S(a, n) + ' = <strong>' + f(x) + '</strong>']),
      verify: function () { return U.same(a * Math.pow(10, n), x); }
    });
  }

  // 2. Fix the format
  function fixQ(name) {
    var a = front(), n = U.randInt(4, 9), shift = U.pick([1, 1, 2, -1]);
    var shown = U.clean(shift > 0 ? a * Math.pow(10, shift) : a / 10), m = n - shift;
    var who = U.randInt(0, 2) === 0;
    return new U.Q({
      prompt: (who ? name + ' wrote ' + f(U.val(a, n)) + ' = ' + S(shown, m) + '. The value is correct, but it isn’t in proper form. ' : '') + 'Rewrite ' + S(shown, m) + ' in proper scientific notation.',
      fields: [{ label: S(shown, m) + ' =', kind: 'sci', answer: { a: a, n: n },
        mistakes: [
          { test: function (v) { return U.same(v.a, a) && v.n === m - shift; }, msg: shift > 0 ? 'The front number got smaller, so the exponent goes UP.' : 'The front number got bigger, so the exponent goes DOWN.' },
          { test: function (v) { return U.same(v.a, a) && v.n === m; }, msg: 'Changing the front number changes the size. Change the exponent to make up for it.' }
        ] }],
      success: S(shown, m) + ' = ' + S(a, n) + ': the front number ' + (shift > 0 ? 'got smaller, so the exponent went up' : 'got bigger, so the exponent went down') + '.',
      hint: '<p>The front number must be at least 1 and less than 10. 54 × 10⁴ = 5.4 × 10⁵ (front smaller, exponent up). 0.72 × 10⁶ = 7.2 × 10⁵ (front bigger, exponent down).</p>',
      solution: U.steps([f(shown) + ' = ' + S(a, shift), 'So ' + S(shown, m) + ' = ' + f(a) + ' × ' + U.ten(shift) + ' × ' + U.ten(m) + ' = <strong>' + S(a, n) + '</strong>']),
      verify: function () { return U.same(U.val(shown, m), U.val(a, n)) && a >= 1 && a < 10; }
    });
  }

  // 3. Compare: exponents first, then the front numbers
  function compareQ(name) {
    var kind = U.randInt(0, 2), a, n, b, m;
    if (kind === 0) { // Jordan's trap: bigger front, smaller exponent
      n = U.randInt(4, 8); m = n + 1;
      do { a = front(); b = front(); } while (!(a > b));
    } else if (kind === 1) { // same exponent
      n = m = U.randInt(4, 9);
      do { a = front(); b = front(); } while (U.same(a, b));
    } else { // a standard-form number against scientific notation (satellite and lander)
      n = U.randInt(4, 7); m = n;
      do { a = front(); b = front(); } while (U.same(a, b));
    }
    var x = U.val(a, n), y = U.val(b, m), s = U.sign(x, y);
    var left = kind === 2 ? f(x) : S(a, n), right = S(b, m);
    var expl = n !== m ? 'Compare the exponents first: ' + n + (n > m ? ' > ' : ' < ') + m + ', so ' + left + ' ' + s + ' ' + right + '.'
      : 'The exponents match' + (kind === 2 ? ' (' + f(x) + ' = ' + S(a, n) + ')' : '') + ', so compare the front numbers: ' + f(a) + ' ' + s + ' ' + f(b) + '.';
    return new U.Q({
      prompt: (kind === 0 ? name + ' says ' + S(a, n) + ' is bigger than ' + S(b, m) + ', “because ' + f(a) + ' is bigger than ' + f(b) + '.” Check it. ' : kind === 2 ? 'Roz’s relay satellite is ' + f(x) + ' km from Earth. A lander is ' + right + ' km away. ' : '') +
        'Insert <, > or =: ' + left + ' ___ ' + right,
      fields: [U.choice(left + ' ___ ' + right, U.SIGNS, s,
        [{ test: function () { return true; }, msg: n !== m ? 'Compare the exponents first. The bigger exponent wins.' : (kind === 2 ? 'Write ' + f(x) + ' in scientific notation first. ' : '') + 'The exponents match, so compare the front numbers.' }])],
      success: expl,
      hint: '<p>Compare the exponents first. The bigger exponent wins. If the exponents match, compare the front numbers.' + (kind === 2 ? ' Write ' + f(x) + ' in scientific notation first.' : '') + '</p>',
      solution: U.steps([kind === 2 ? f(x) + ' = ' + S(a, n) : left + ' = ' + f(x) + ' and ' + right + ' = ' + f(y), expl.replace(s + ' ' + right + '.', '<strong>' + s + '</strong> ' + right + '.').replace(f(a) + ' ' + s + ' ' + f(b) + '.', f(a) + ' <strong>' + s + '</strong> ' + f(b) + '.')]),
      verify: function () { return U.sign(a * Math.pow(10, n), b * Math.pow(10, m)) === s; }
    });
  }

  var PAIRS = [[8, 4], [6, 3], [9, 3], [6, 2], [8, 2], [1.5, 3], [4.8, 1.6], [9, 4.5], [2, 4], [3, 6], [1.2, 4], [6, 4], [7.5, 2.5], [1.5, 5], [2, 5]];
  var THINGS = [
    ['An asteroid', 'the asteroid', 'Roz’s cargo ship'], ['A comet', 'the comet', 'a supply rocket'],
    ['A deep-space probe', 'the probe', 'a mining drone'], ['A space telescope', 'the telescope', 'a cargo ship']
  ];
  /** From Roz's distance chart (and the review's sunlight question): [far thing, its distance, near thing, its distance]. */
  var CHART = [
    ['The Mars probe', 'the Mars probe', 6, 7, 'the Moon', 4, 5],
    ['The Sun', 'the Sun', 1.5, 8, 'the Moon', 4, 5]
  ];

  // 4. How many times farther? Divide the fronts, subtract the exponents, then fix the form
  function timesQ() {
    var pr = U.pick(PAIRS), a = pr[0], b = pr[1], m = U.randInt(4, 6), n = m + U.randInt(1, 4), th = U.pick(THINGS);
    if (U.randInt(0, 2) === 0) { var c = U.pick(CHART); th = [c[0], c[1], c[4]]; a = c[2]; n = c[3]; b = c[5]; m = c[6]; }
    var p = U.proper(U.clean(a / b), n - m);
    var raw = U.clean(a / b);
    return new U.Q({
      prompt: th[0] + ' is ' + S(a, n) + ' km from Earth, and ' + th[2] + ' is ' + S(b, m) + ' km away. How many times farther is ' + th[1] + '? Answer in proper scientific notation.',
      fields: [{ label: 'Times farther', kind: 'sci', answer: p,
        mistakes: [
          { test: function (v) { return v.n === n + m || U.proper(v.a, v.n).n === U.proper(raw, n + m).n; }, msg: 'When you divide, SUBTRACT the exponents: ' + n + ' − ' + m + '.' },
          { test: function (v) { return U.same(U.proper(v.a, v.n).a, U.proper(U.clean(a * b), 0).a); }, msg: 'Divide the front numbers: ' + f(a) + ' ÷ ' + f(b) + '.' }
        ] }],
      success: f(a) + ' ÷ ' + f(b) + ' = ' + f(raw) + ' and ' + n + ' − ' + m + ' = ' + (n - m) + ': ' + S(raw, n - m) + (U.same(raw, p.a) ? '.' : ' = ' + S(p.a, p.n) + '.'),
      hint: '<p>Divide the front numbers, then subtract the exponents: (8 × 10⁷) ÷ (4 × 10⁵) = 2 × 10². If the front number ends up less than 1, fix the form.</p>',
      solution: U.steps(['Fronts: ' + f(a) + ' ÷ ' + f(b) + ' = ' + f(raw), 'Exponents: ' + n + ' − ' + m + ' = ' + (n - m), S(raw, n - m) + (U.same(raw, p.a) ? '' : ' = ' + S(p.a, p.n) + ' (fix the form: front bigger, exponent down)'), 'Answer: <strong>' + S(p.a, p.n) + '</strong> times farther (' + f(U.val(p.a, p.n)) + ')']),
      verify: function () { return U.same((a * Math.pow(10, n)) / (b * Math.pow(10, m)), U.val(p.a, p.n)) && p.a >= 1 && p.a < 10; }
    });
  }

  // 5. Multiply: multiply the fronts, add the exponents, then fix the form
  function multiplyQ(name) {
    var story = U.randInt(0, 2) === 0;
    var a, b, n, m;
    if (story) { a = U.randInt(2, 9); n = U.randInt(5, 9); b = 1; m = U.pick([2, 3]); }
    else { a = U.randInt(2, 9); b = U.randInt(2, 9); n = U.randInt(2, 7); m = U.randInt(2, 6); }
    var raw = a * b, p = U.proper(raw, n + m);
    var prompt = story ? 'Roz’s computer does ' + S(a, n) + ' calculations every second. How many calculations does it do in ' + f(Math.pow(10, m)) + ' seconds? Answer in proper scientific notation.'
      : 'Multiply: (' + S(a, n) + ') × (' + S(b, m) + '). Answer in proper scientific notation.';
    return new U.Q({
      prompt: prompt,
      fields: [{ label: 'Answer', kind: 'sci', answer: p,
        mistakes: [
          { test: function (v) { return U.proper(v.a, v.n).n === U.proper(raw, n * m).n && n * m !== n + m; }, msg: 'Don’t multiply the exponents. ' + U.ten(n) + ' × ' + U.ten(m) + ' = ' + U.ten(n + m) + ': ADD them.' },
          { test: function (v) { return !story && U.same(v.a, a + b); }, msg: 'Multiply the front numbers: ' + f(a) + ' × ' + f(b) + '.' }
        ] }],
      success: (story ? f(Math.pow(10, m)) + ' = ' + U.ten(m) + ', so ' : '') + f(a) + ' × ' + f(b) + ' = ' + f(raw) + ' and ' + n + ' + ' + m + ' = ' + (n + m) + ': ' + S(raw, n + m) + (raw >= 10 ? ' = ' + S(p.a, p.n) : '') + '.',
      hint: '<p>Multiply the front numbers, then ADD the exponents: (2 × 10⁴) × (3 × 10²) = 6 × 10⁶. If the front number is 10 or more, fix it: 18 × 10⁶ = 1.8 × 10⁷.</p>',
      solution: U.steps([story ? f(Math.pow(10, m)) + ' = 1 × ' + U.ten(m) : 'Fronts and exponents separately.', 'Fronts: ' + f(a) + ' × ' + f(b) + ' = ' + f(raw), 'Exponents: ' + n + ' + ' + m + ' = ' + (n + m), raw >= 10 ? S(raw, n + m) + ' = <strong>' + S(p.a, p.n) + '</strong> (fix the form: front smaller, exponent up)' : 'Answer: <strong>' + S(p.a, p.n) + '</strong>']),
      verify: function () { return U.same(a * b * Math.pow(10, n + m), U.val(p.a, p.n)) && p.a >= 1 && p.a < 10; }
    });
  }

  var MAKERS = [toSciQ, toStdQ, fixQ, compareQ, timesQ, multiplyQ];
  U.BANK.l5 = function (index, nextName) { return MAKERS[index](nextName()); };
})();
