/*
 * Slide It! (Lesson 4: Powers of Ten, B2.3)
 * Key move: × 10, 100, 1000 slides every digit 1, 2 or 3 places left. ÷ slides them right.
 * × 0.1 does the same job as ÷ 10 (× 0.01 as ÷ 100, × 0.001 as ÷ 1000). Zeros only fill empty places.
 * Big numbers: multiply the non-zero digits, then count the zeros: 3 000 × 2 000 = 6 000 000.
 * The trap from the handout: "add a zero" doesn't work for decimals: 4.5 × 100 = 450, not 4.500.
 */
(function () {
  'use strict';
  var U = window.U1, f = U.num;
  var POW = [10, 100, 1000];
  var PLACES = { 10: 1, 100: 2, 1000: 3, 10000: 4 };
  var SMALL = { 10: '0.1', 100: '0.01', 1000: '0.001' };

  /** A decimal built from whole numbers: k / 10^d, like 3.8, 0.52, 7.1, 0.04, 46. */
  function decimal() {
    var d = U.pick([1, 1, 2, 2, 0]), k;
    if (d === 0) k = U.randInt(2, 99);
    else if (d === 1) k = U.randInt(2, 99);
    else k = U.randInt(1, 99);
    if (k % 10 === 0 && d > 0) k += U.randInt(1, 9);
    return U.clean(k / Math.pow(10, d));
  }
  function places(p) { return PLACES[p] + ' place' + (PLACES[p] > 1 ? 's' : ''); }

  // 0. Multiply by 10, 100 or 1000
  function mulQ() {
    var x = decimal(), p = U.pick(POW);
    if (U.randInt(0, 4) === 0) { x = U.clean(U.randInt(11, 99) / 10000); p = 10000; }
    var ans = U.clean(x * p);
    return new U.Q({
      prompt: 'Slide it: ' + f(x) + ' × ' + f(p),
      fields: [{ label: f(x) + ' × ' + f(p) + ' =', kind: 'num', answer: ans,
        mistakes: [
          { value: x, msg: '“Add a zero” doesn’t work for decimals: ' + f(x) + '0 is still ' + f(x) + '. The digits slide; zeros only fill empty places.' },
          { value: U.clean(x / p), msg: 'Multiplying by ' + f(p) + ' makes it bigger: the digits slide LEFT.' },
          { value: U.clean(x * p * 10), msg: 'Count the zeros in ' + f(p) + ': slide ' + places(p) + ', not more.' },
          { value: U.clean(x * p / 10), msg: 'Count the zeros in ' + f(p) + ': slide ' + places(p) + '.' }
        ] }],
      success: 'Every digit slides ' + places(p) + ' left: ' + f(ans) + '.',
      hint: '<p>× ' + f(p) + ' slides every digit ' + places(p) + ' left (the decimal point seems to move right). Fill empty places with zeros.</p>',
      solution: U.steps([f(p) + ' has ' + PLACES[p] + ' zero' + (PLACES[p] > 1 ? 's' : '') + ', so every digit slides ' + places(p) + ' left.', f(x) + ' × ' + f(p) + ' = <strong>' + f(ans) + '</strong>']),
      verify: function () { return U.same(ans, Number((x * p).toPrecision(10))); }
    });
  }

  // 1. Divide by 10, 100 or 1000
  function divQ() {
    var x = decimal(), p = U.pick(POW), ans = U.clean(x / p);
    return new U.Q({
      prompt: 'Slide it: ' + f(x) + ' ÷ ' + f(p),
      fields: [{ label: f(x) + ' ÷ ' + f(p) + ' =', kind: 'num', answer: ans,
        mistakes: [
          { value: U.clean(x * p), msg: 'Dividing makes it smaller: the digits slide RIGHT.' },
          { value: U.clean(ans * 10), msg: 'Count the zeros in ' + f(p) + ': slide ' + places(p) + ' right. Fill empty places with zeros.' },
          { value: U.clean(ans / 10), msg: 'Slide only ' + places(p) + ' right.' }
        ] }],
      success: 'Every digit slides ' + places(p) + ' right: ' + f(ans) + '.',
      hint: '<p>÷ ' + f(p) + ' slides every digit ' + places(p) + ' right. Fill empty places with zeros: 6.4 ÷ 100 = 0.064.</p>',
      solution: U.steps(['÷ ' + f(p) + ': every digit slides ' + places(p) + ' right.', f(x) + ' ÷ ' + f(p) + ' = <strong>' + f(ans) + '</strong>']),
      verify: function () { return U.same(ans * p, x); }
    });
  }

  // 2. × 0.1, × 0.01, × 0.001 (the same job as ÷ 10, ÷ 100, ÷ 1000)
  function smallQ() {
    var x = decimal(), p = U.pick(POW), m = SMALL[p], ans = U.clean(x / p);
    return new U.Q({
      prompt: 'Slide it: ' + f(x) + ' × ' + m,
      fields: [{ label: f(x) + ' × ' + m + ' =', kind: 'num', answer: ans,
        mistakes: [
          { value: U.clean(x * p), msg: '× ' + m + ' makes it smaller. It does the same job as ÷ ' + f(p) + '.' },
          { value: U.clean(ans * 10), msg: '× ' + m + ' is ÷ ' + f(p) + ': slide ' + places(p) + ' right.' },
          { value: U.clean(ans / 10), msg: '× ' + m + ' is ÷ ' + f(p) + ': slide only ' + places(p) + ' right.' }
        ] }],
      success: f(x) + ' × ' + m + ' = ' + f(x) + ' ÷ ' + f(p) + ' = ' + f(ans) + '.',
      hint: '<p>× 0.1 does the same job as ÷ 10, × 0.01 as ÷ 100 and × 0.001 as ÷ 1000.</p>',
      solution: U.steps([f(x) + ' × ' + m + ' = ' + f(x) + ' ÷ ' + f(p), 'Slide ' + places(p) + ' right: <strong>' + f(ans) + '</strong>']),
      verify: function () { return U.same(ans, x * Number(m)); }
    });
  }

  // 3. The missing power of ten (or the missing number)
  function missingQ() {
    var kind = U.randInt(0, 2), x = decimal(), p = U.pick(POW);
    if (kind === 2) {
      var m = SMALL[p], y = U.clean(x / p);
      return new U.Q({
        prompt: 'Fill in the blank: ___ × ' + m + ' = ' + f(y),
        fields: [{ label: 'Missing number', kind: 'num', answer: x,
          mistakes: [{ value: U.clean(y / p), msg: '× ' + m + ' made the number smaller, so the missing number is BIGGER than ' + f(y) + '. Undo it: × ' + f(p) + '.' }] }],
        success: f(x) + ' × ' + m + ' = ' + f(x) + ' ÷ ' + f(p) + ' = ' + f(y) + '.',
        hint: '<p>× ' + m + ' is the same as ÷ ' + f(p) + '. Undo it: ' + f(y) + ' × ' + f(p) + '.</p>',
        solution: U.steps(['___ ÷ ' + f(p) + ' = ' + f(y), 'Undo it: ' + f(y) + ' × ' + f(p) + ' = <strong>' + f(x) + '</strong>']),
        verify: function () { return U.same(x * Number(m), y); }
      });
    }
    var mul = kind === 0, z = mul ? U.clean(x * p) : U.clean(x / p);
    var opts = ['10', '100', '1000'];
    return new U.Q({
      prompt: 'Fill in the missing power of ten: ' + f(x) + (mul ? ' × ' : ' ÷ ') + '___ = ' + f(z),
      fields: [U.choice('Missing power of ten', opts, f(p),
        [{ test: function () { return true; }, msg: 'Count how many places each digit slid from ' + f(x) + ' to ' + f(z) + '.' }])],
      success: 'The digits slid ' + places(p) + (mul ? ' left' : ' right') + ', so it’s ' + f(p) + '.',
      hint: '<p>Line up the digits of ' + f(x) + ' and ' + f(z) + '. How many places did they slide? 1 place = 10, 2 places = 100, 3 places = 1000.</p>',
      solution: U.steps([f(x) + ' → ' + f(z) + ': every digit slid ' + places(p) + (mul ? ' left' : ' right') + '.', 'So the missing power of ten is <strong>' + f(p) + '</strong>.']),
      verify: function () { return U.same(mul ? x * p : x / p, z); }
    });
  }

  // 4. Big numbers: multiply the non-zero digits, then count the zeros
  function bigQ(name) {
    var a = U.randInt(2, 9), b = U.randInt(2, 9), m = U.randInt(1, 3), n = U.randInt(2, 3);
    var A = a * Math.pow(10, m), B = b * Math.pow(10, n), prod = A * B;
    if (U.randInt(0, 1)) {
      var story = U.randInt(0, 1);
      return new U.Q({
        prompt: story ? 'A lab counts ' + f(A) + ' dust specks in each sample. How many specks are in ' + f(B) + ' samples?' : 'Calculate: ' + f(A) + ' × ' + f(B),
        fields: [{ label: story ? 'Specks' : f(A) + ' × ' + f(B) + ' =', kind: 'num', answer: prod,
          mistakes: [
            { value: prod / 10, msg: 'Count all the zeros: ' + (m + n) + ' from the two numbers' + (a * b % 10 === 0 ? ', plus the zero in ' + f(a * b) : '') + '.' },
            { value: prod * 10, msg: 'Count the zeros again: ' + m + ' + ' + n + ' = ' + (m + n) + '.' },
            { value: (a + b) * Math.pow(10, m + n), msg: 'Multiply the non-zero digits: ' + a + ' × ' + b + ' = ' + (a * b) + '.' }
          ] }],
        success: f(a) + ' × ' + f(b) + ' = ' + f(a * b) + ', then ' + m + ' + ' + n + ' = ' + (m + n) + ' more zeros: ' + f(prod) + '.',
        hint: '<p>Multiply the non-zero digits, then count all the zeros: 3 000 × 2 000: 3 × 2 = 6, and 3 + 3 = 6 zeros, so 6 000 000.</p>',
        solution: U.steps([f(a) + ' × ' + f(b) + ' = ' + f(a * b), 'Zeros: ' + m + ' + ' + n + ' = ' + (m + n), 'Answer: <strong>' + f(prod) + '</strong>']),
        verify: function () { return prod === A * B && prod === a * b * Math.pow(10, m + n); }
      });
    }
    // Division: (a·b) followed by zeros ÷ (b followed by zeros)
    var top = prod, q = A;
    return new U.Q({
      prompt: 'Calculate: ' + f(top) + ' ÷ ' + f(B),
      fields: [{ label: f(top) + ' ÷ ' + f(B) + ' =', kind: 'num', answer: q,
        mistakes: [
          { value: q * 10, msg: 'Take away ' + n + ' zeros for the ' + n + ' zeros in ' + f(B) + '.' },
          { value: q / 10, msg: 'Count the zeros again: ' + f(top) + ' ÷ ' + f(B) + ' takes away ' + n + ' zeros.' }
        ] }],
      success: f(a * b) + ' ÷ ' + f(b) + ' = ' + f(a) + ', and ' + n + ' zeros come off: ' + f(q) + '.',
      hint: '<p>Divide the same way: 8 000 000 ÷ 4 000: 8 ÷ 4 = 2, and 6 − 3 = 3 zeros, so 2 000.</p>',
      solution: U.steps([f(top) + ' = ' + f(a * b) + ' with ' + (m + n) + ' zeros. ' + f(B) + ' = ' + f(b) + ' with ' + n + ' zeros.', f(a * b) + ' ÷ ' + f(b) + ' = ' + f(a) + ', and ' + (m + n) + ' − ' + n + ' = ' + m + ' zeros.', 'Answer: <strong>' + f(q) + '</strong>']),
      verify: function () { return top / B === q; }
    });
  }

  // 5. BOSS: moon dust samples on the rover
  function bossQ() {
    var s, N, kg;
    do {
      N = U.pick([100, 1000]);
      s = U.clean(U.randInt(11, 99) / 10);
      kg = U.clean(s * N / 1000);
    } while (kg === 5);
    var g = U.clean(s * N), ok = kg <= 5;
    return new U.Q({
      prompt: 'Each moon dust sample has a mass of ' + f(s) + ' g. Roz packs ' + f(N) + ' samples into a crate. The rover can carry 5 kg. (1 kg = 1000 g)',
      fields: [
        { label: 'Mass of the crate in grams', kind: 'num', answer: g, suffix: 'g',
          mistakes: [{ value: s, msg: 'The digits slide; zeros only fill empty places. × ' + f(N) + ' slides ' + places(N) + ' left.' }] },
        { label: 'Mass of the crate in kilograms', kind: 'num', answer: kg, suffix: 'kg',
          mistakes: [{ value: U.clean(g * 1000), msg: 'Grams to kilograms: there are 1000 g in 1 kg, so divide by 1000.' }] },
        U.choice('Can the rover carry the crate?', ['Yes', 'No'], ok ? 'Yes' : 'No',
          [{ test: function () { return true; }, msg: 'Compare ' + f(kg) + ' kg with 5 kg.' }])
      ],
      success: f(s) + ' × ' + f(N) + ' = ' + f(g) + ' g = ' + f(kg) + ' kg, which is ' + (ok ? 'less' : 'more') + ' than 5 kg.',
      hint: '<p>× ' + f(N) + ' slides every digit ' + places(N) + ' left. Then ÷ 1000 to change grams to kilograms.</p>',
      solution: U.steps([f(s) + ' × ' + f(N) + ' = <strong>' + f(g) + ' g</strong>', f(g) + ' ÷ 1000 = <strong>' + f(kg) + ' kg</strong>', f(kg) + ' kg is ' + (ok ? 'less' : 'more') + ' than 5 kg, so <strong>' + (ok ? 'yes' : 'no') + '</strong>.']),
      verify: function () { return U.same(s * N / 1000, kg) && (kg < 5) === ok; }
    });
  }

  var MAKERS = [mulQ, divQ, smallQ, missingQ, bigQ, bossQ];
  U.BANK.l4 = function (index, nextName) { return MAKERS[index](nextName()); };
})();
