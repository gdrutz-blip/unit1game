/*
 * Shrink! (Lesson 6: Scientific Notation and Small Numbers, B1.1)
 * Key move: a × 10⁻ⁿ, where 1 ≤ a < 10. A negative exponent means a very small number between 0 and 1.
 * It does not make the number negative. 0.00063 = 6.3 × 10⁻⁴ (the decimal slid 4 places right).
 * Compare the exponents first: the more negative, the smaller. Then the front numbers.
 * How many times bigger: divide the front numbers, then count the place values between the powers:
 * (6 × 10⁻⁴) ÷ (2 × 10⁻⁷) = 3 × 10³.
 * Roz's microscope samples: 0.008, 0.00045, 0.000019, 0.0000006.
 */
(function () {
  'use strict';
  var U = window.U1, f = U.num, S = U.sci;

  function front() {
    var r = U.randInt(0, 9);
    if (r < 2) return U.randInt(1, 9);
    if (r < 3) { var k; do { k = U.randInt(101, 999); } while (k % 10 === 0); return U.clean(k / 100); }
    var t; do { t = U.randInt(11, 99); } while (t % 10 === 0); return U.clean(t / 10);
  }

  // 0. A small decimal → scientific notation
  function toSciQ() {
    var a = front(), k = U.randInt(2, 7), x = U.val(a, -k);
    return new U.Q({
      prompt: 'Roz’s microscope measures a sample: ' + f(x) + ' m. Write it in scientific notation.',
      fields: [{ label: f(x) + ' =', kind: 'sci', answer: { a: a, n: -k },
        mistakes: [
          { test: function (v) { return U.same(v.a, a) && v.n === k; }, msg: 'It’s a small number (less than 1), so the exponent is negative.' },
          { test: function (v) { return U.same(v.a, a) && v.n === -(k - 1); }, msg: 'Don’t count only the zeros. Count the places the decimal slides until it sits just after the first non-zero digit.' },
          { test: function (v) { return U.same(v.a, a) && v.n === -(k + 1); }, msg: 'Count the places again: the decimal slides ' + k + ' places right.' }
        ] }],
      success: 'The decimal slides ' + k + ' places right: ' + S(a, -k) + '.',
      hint: '<p>Slide the decimal right until there’s exactly one non-zero digit in front of it. The number of places is the exponent, with a minus sign: 0.00063 = 6.3 × 10⁻⁴.</p>',
      solution: U.steps(['Front number: ' + f(a) + '.', 'From ' + f(x) + ' to ' + f(a) + ', the decimal slides ' + k + ' places right.', f(x) + ' = <strong>' + S(a, -k) + '</strong>']),
      verify: function () { return U.same(a / Math.pow(10, k), x) && a >= 1 && a < 10; }
    });
  }

  // 1. Scientific notation → a decimal
  function toDecQ() {
    var a = front(), k = U.randInt(2, 7), x = U.val(a, -k);
    return new U.Q({
      prompt: 'Write ' + S(a, -k) + ' as a regular decimal.',
      fields: [{ label: S(a, -k) + ' =', kind: 'num', answer: x, wide: true,
        mistakes: [
          { value: -x, msg: 'A negative exponent means small, not negative. The answer is a small positive decimal.' },
          { value: U.clean(x * 10), msg: 'Slide exactly ' + k + ' places left. Fill the empty places with zeros.' },
          { value: U.clean(x / 10), msg: 'Slide exactly ' + k + ' places left.' },
          { value: U.val(a, k), msg: 'A negative exponent makes it small: slide the decimal LEFT.' }
        ] }],
      success: 'The decimal slides ' + k + ' places left: ' + f(x) + '.',
      hint: '<p>10' + U.sup(-k) + ' means slide the decimal ' + k + ' places left. Fill empty places with zeros: 8.5 × 10⁻³ = 0.0085.</p>',
      solution: U.steps(['Start with ' + f(a) + '.', 'Slide the decimal ' + k + ' places left, filling empty places with zeros.', S(a, -k) + ' = <strong>' + f(x) + '</strong>']),
      verify: function () { return U.same(a * Math.pow(10, -k), x); }
    });
  }

  // 2. Fix the format
  function fixQ() {
    var a = front(), n = -U.randInt(3, 8), shift = U.pick([1, 1, 2, -1]);
    var shown = U.clean(shift > 0 ? a * Math.pow(10, shift) : a / 10), m = n - shift;
    return new U.Q({
      prompt: 'Rewrite ' + S(shown, m) + ' in proper scientific notation.',
      fields: [{ label: S(shown, m) + ' =', kind: 'sci', answer: { a: a, n: n },
        mistakes: [
          { test: function (v) { return U.same(v.a, a) && v.n === m - shift; }, msg: shift > 0 ? 'The front number got smaller, so the exponent goes UP (' + f(m) + ' + ' + shift + ' = ' + f(n) + ').' : 'The front number got bigger, so the exponent goes DOWN (' + f(m) + ' − 1 = ' + f(n) + ').' },
          { test: function (v) { return U.same(v.a, a) && v.n === m; }, msg: 'Changing the front number changes the size. Change the exponent to make up for it.' },
          { test: function (v) { return U.same(v.a, a) && v.n === -n; }, msg: 'Keep the exponent negative: it’s still a small number.' }
        ] }],
      success: S(shown, m) + ' = ' + S(a, n) + '.',
      hint: '<p>62 × 10⁻⁵ = 6.2 × 10⁻⁴ (front smaller, exponent up). 0.38 × 10⁻⁴ = 3.8 × 10⁻⁵ (front bigger, exponent down). Going up from −5 means −4.</p>',
      solution: U.steps([f(shown) + ' = ' + S(a, shift), 'So ' + S(shown, m) + ' = ' + f(a) + ' × ' + U.ten(shift) + ' × ' + U.ten(m) + ', and ' + f(shift) + ' + (' + f(m) + ') = ' + f(n) + '.', 'Answer: <strong>' + S(a, n) + '</strong>']),
      verify: function () { return U.same(U.val(shown, m), U.val(a, n)) && a >= 1 && a < 10; }
    });
  }

  // 3. Compare small numbers (and the "negative" trap)
  function compareQ(name) {
    var kind = U.randInt(0, 3);
    if (kind === 3) {
      var a0 = front(), k0 = U.randInt(2, 6);
      var opts = ['Yes', 'No'];
      return new U.Q({
        prompt: name + ' says ' + S(a0, -k0) + ' is a negative number, “because the exponent is negative.” Is ' + name + ' right?',
        fields: [U.choice(name + ' is right', opts, 'No', [{ value: 0, msg: 'Write it as a decimal: ' + f(U.val(a0, -k0)) + '. Is that less than 0?' }])],
        success: S(a0, -k0) + ' = ' + f(U.val(a0, -k0)) + ', a small positive number. A negative exponent means small, not negative.',
        hint: '<p>Write it as a decimal by sliding the decimal ' + k0 + ' places left. Is the result below 0?</p>',
        solution: U.steps([S(a0, -k0) + ' = ' + f(U.val(a0, -k0)), 'That’s between 0 and 1: small, but positive. <strong>No</strong>, ' + name + ' is wrong.']),
        verify: function () { return U.val(a0, -k0) > 0; }
      });
    }
    var a, n, b, m;
    if (kind === 0) { // the "6 is bigger than 4" trap
      n = -U.randInt(5, 8); m = n + U.randInt(1, 2);
      do { a = front(); b = front(); } while (!(a > b));
    } else if (kind === 1) { n = m = -U.randInt(2, 7); do { a = front(); b = front(); } while (U.same(a, b)); }
    else { n = -U.randInt(2, 7); m = n - U.randInt(1, 3); a = front(); b = front(); }
    var x = U.val(a, n), y = U.val(b, m), s = U.sign(x, y);
    var expl = n !== m ? 'Compare the exponents first: ' + f(n) + ' is ' + (n < m ? 'more negative than ' : 'greater than ') + f(m) + ', so ' + S(a, n) + ' ' + s + ' ' + S(b, m) + '.'
      : 'The exponents match, so compare the front numbers: ' + f(a) + ' ' + s + ' ' + f(b) + '.';
    return new U.Q({
      prompt: (kind === 0 ? name + ' says ' + S(a, n) + ' is bigger than ' + S(b, m) + ', “because ' + (-n) + ' is bigger than ' + (-m) + '.” Check it. ' : '') +
        'Insert <, > or = without writing the decimals: ' + S(a, n) + ' ___ ' + S(b, m),
      fields: [U.choice(S(a, n) + ' ___ ' + S(b, m), U.SIGNS, s,
        [{ test: function () { return true; }, msg: n !== m ? 'Compare the exponents first. The more negative the exponent, the smaller the number.' : 'The exponents match, so compare the front numbers.' }])],
      success: expl + ' (' + f(x) + ' and ' + f(y) + ')',
      hint: '<p>Compare the exponents first: the more negative, the smaller (10⁻⁶ < 10⁻⁴). If the exponents match, compare the front numbers.</p>',
      solution: U.steps([S(a, n) + ' = ' + f(x) + ' and ' + S(b, m) + ' = ' + f(y), expl.replace(' ' + s + ' ', ' <strong>' + s + '</strong> ')]),
      verify: function () { return U.sign(a / Math.pow(10, -n), b / Math.pow(10, -m)) === s; }
    });
  }

  var SAMPLES = [
    ['a moon dust grain', 'a bacterium'], ['a red blood cell', 'a strand of DNA'], ['a human hair', 'a red blood cell'],
    ['a strip of foil', 'a virus'], ['a sand grain', 'a dust speck']
  ];
  var PAIRS = [[8, 2], [6, 3], [4, 2], [9, 3], [8, 4], [6, 2], [2, 4], [3, 6], [1, 2], [4, 8], [1.2, 4], [9, 4.5]];

  // 4. How many times wider?
  function widerQ() {
    var pr = U.pick(PAIRS), a = pr[0], b = pr[1], sm = U.pick(SAMPLES);
    var n = -U.randInt(2, 6), m = n - U.randInt(1, 4);
    var raw = U.clean(a / b), p = U.proper(raw, n - m);
    return new U.Q({
      prompt: 'Under Roz’s microscope, ' + sm[0] + ' is ' + S(a, n) + ' m wide and ' + sm[1] + ' is ' + S(b, m) + ' m wide. How many times wider is ' + sm[0].replace(/^a /, 'the ').replace(/^an /, 'the ') + '? Answer in proper scientific notation.',
      fields: [{ label: 'Times wider', kind: 'sci', answer: p,
        mistakes: [
          { test: function (v) { return v.n < 0; }, msg: 'The first one is wider, so the answer is a big number: the exponent is positive. Count the places from 10' + U.sup(m) + ' up to 10' + U.sup(n) + '.' },
          { test: function (v) { return U.proper(v.a, v.n).n === U.proper(raw, (-n) + (-m)).n; }, msg: 'Count only the places BETWEEN the powers: from ' + f(m) + ' up to ' + f(n) + ' is ' + (n - m) + '.' }
        ] }],
      success: f(a) + ' ÷ ' + f(b) + ' = ' + f(raw) + ', and 10' + U.sup(m) + ' up to 10' + U.sup(n) + ' is ' + (n - m) + ' place' + (n - m > 1 ? 's' : '') + ': ' + S(raw, n - m) + (U.same(raw, p.a) ? '' : ' = ' + S(p.a, p.n)) + ' (' + f(U.val(p.a, p.n)) + ' times).',
      hint: '<p>Divide the front numbers, then count the place values between the powers: (6 × 10⁻⁴) ÷ (2 × 10⁻⁷): 6 ÷ 2 = 3, and 10⁻⁷ up to 10⁻⁴ is 3 places, so 3 × 10³.</p>',
      solution: U.steps(['Fronts: ' + f(a) + ' ÷ ' + f(b) + ' = ' + f(raw), 'Powers: 10' + U.sup(m) + ' up to 10' + U.sup(n) + ' is ' + (n - m) + ' place' + (n - m > 1 ? 's' : ''),
        S(raw, n - m) + (U.same(raw, p.a) ? '' : ' = ' + S(p.a, p.n) + ' (fix the form)'), 'Answer: <strong>' + S(p.a, p.n) + '</strong> (' + f(U.val(p.a, p.n)) + ' times wider)']),
      verify: function () { return U.same((a * Math.pow(10, n)) / (b * Math.pow(10, m)), U.val(p.a, p.n)) && p.a >= 1 && p.a < 10; }
    });
  }

  // 5. BOSS: grains across a slot, or lots of tiny things lined up
  function bossQ() {
    if (U.randInt(0, 1)) {
      var slot = U.pick([[1, -3, '1 mm'], [2, -2, '2 cm'], [5, -3, '5 mm'], [1, -2, '1 cm']]);
      var g = U.pick([1, 2, 4, 5]), k = -U.randInt(4, 6);
      var raw = U.clean(slot[0] / g), p = U.proper(raw, slot[1] - k);
      return new U.Q({
        prompt: 'Roz’s sieve has a slot ' + slot[2] + ' wide: ' + S(slot[0], slot[1]) + ' m. A moon dust grain is ' + S(g, k) + ' m wide. How many grains fit side by side across the slot? Answer in proper scientific notation.',
        fields: [{ label: 'Grains', kind: 'sci', answer: p,
          mistakes: [{ test: function (v) { return v.n < 0; }, msg: 'Lots of tiny grains fit across, so the answer is big: the exponent is positive.' }] }],
        success: f(slot[0]) + ' ÷ ' + f(g) + ' = ' + f(raw) + ', and 10' + U.sup(k) + ' up to 10' + U.sup(slot[1]) + ' is ' + (slot[1] - k) + ' places: ' + S(raw, slot[1] - k) + (U.same(raw, p.a) ? '' : ' = ' + S(p.a, p.n)) + ' = ' + f(U.val(p.a, p.n)) + ' grains.',
        hint: '<p>Divide the slot by the grain: divide the front numbers, then count the places from 10' + U.sup(k) + ' up to 10' + U.sup(slot[1]) + '. Fix the form if the front number is less than 1.</p>',
        solution: U.steps(['Fronts: ' + f(slot[0]) + ' ÷ ' + f(g) + ' = ' + f(raw), 'Powers: 10' + U.sup(k) + ' up to 10' + U.sup(slot[1]) + ' is ' + (slot[1] - k) + ' places', S(raw, slot[1] - k) + (U.same(raw, p.a) ? '' : ' = ' + S(p.a, p.n) + ' (front bigger, exponent down)'), 'Answer: <strong>' + S(p.a, p.n) + '</strong> grains (' + f(U.val(p.a, p.n)) + ')']),
        verify: function () { return U.same((slot[0] * Math.pow(10, slot[1])) / (g * Math.pow(10, k)), U.val(p.a, p.n)) && p.a >= 1 && p.a < 10; }
      });
    }
    var things = U.pick([['bacteria', 'Each bacterium is', 'long', 'lined up end to end', 'm', 'How long are'], ['drops', 'Each drop of cleaning fluid is', '', 'from the dropper', 'L', 'How much fluid is in'], ['sheets of foil', 'Each sheet of foil is', 'thick', 'in a stack', 'm', 'How thick are']]);
    var c = U.pick([20, 40, 50, 200, 300, 500]), a = U.pick([2, 3, 4, 5, 6]), k = -U.randInt(4, 7);
    var raw = c * a, p = U.proper(raw, k);
    return new U.Q({
      prompt: things[1] + ' ' + S(a, k) + ' ' + things[4] + (things[2] ? ' ' + things[2] : '') + '. ' + things[5] + ' ' + f(c) + ' ' + things[0] + ' ' + things[3] + '? Answer in proper scientific notation.',
      fields: [{ label: 'Total', kind: 'sci', answer: p, suffix: things[4],
        mistakes: [{ test: function (v) { return U.same(U.proper(v.a, v.n).a, p.a) && v.n === p.n - 2 * (p.n - k); }, msg: 'Fixing the form: the front number got smaller, so the exponent goes UP (toward 0).' }] }],
      success: f(c) + ' × ' + f(a) + ' = ' + f(raw) + ', so ' + S(raw, k) + ' = ' + S(p.a, p.n) + ' ' + things[4] + '.',
      hint: '<p>Multiply the whole number by the front number, keep the power: 40 × (2 × 10⁻⁶) = 80 × 10⁻⁶. Then fix the form: 8 × 10⁻⁵.</p>',
      solution: U.steps([f(c) + ' × ' + f(a) + ' = ' + f(raw), 'So the total is ' + S(raw, k), 'Fix the form (front smaller, exponent up): <strong>' + S(p.a, p.n) + ' ' + things[4] + '</strong>']),
      verify: function () { return U.same(c * a * Math.pow(10, k), U.val(p.a, p.n)) && p.a >= 1 && p.a < 10; }
    });
  }

  var MAKERS = [toSciQ, toDecQ, fixQ, compareQ, widerQ, bossQ];
  U.BANK.l6 = function (index, nextName) { return MAKERS[index](nextName()); };
})();
