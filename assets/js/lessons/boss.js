/*
 * Boss rounds. Each one mixes questions from the lesson games. Load the lesson files a boss uses before this file.
 *
 * Airlock Boss: after Lesson 4 (mid-unit review): Lessons 1 to 4.
 * Final Report Boss: after Lesson 7 (unit review): the whole unit, ending with the landing pad question
 * like the BOSS on the review and the test.
 */
(function () {
  'use strict';
  var U = window.U1, f = U.num, S = U.sci;

  function from(bank, idxs) { return function (nextName) { return U.BANK[bank](U.pick(idxs), nextName); }; }

  // The review's and test's BOSS: a square landing pad, a fence or path around it, posts or lamps along it.
  function padBossQ() {
    var p = U.pick(U.L7.PADS), a = p[0], side = p[1], area = U.val(a, 5), per = 4 * side, P = U.toSci(per);
    var thing = U.pick([['fence', 'fence post', 'fence posts', 10], ['path', 'lamp', 'lamps', 100], ['fence', 'light', 'lights', 20], ['path', 'marker', 'markers', 50]]);
    var gap = thing[3], need = per / gap;
    var have = need + U.pick([-30, -10, -6, -4, 4, 6, 10, 20].filter(function (d) { return need + d > 0 && Math.abs(d) < need; }));
    var enough = have >= need ? 'Yes' : 'No';
    return new U.Q({
      prompt: 'BOSS: Roz’s square landing pad has an area of ' + S(a, 5) + ' m². She builds a ' + thing[0] + ' all the way around it and puts a ' + thing[1] + ' every ' + gap + ' m along the ' + thing[0] + '. She has ' + have + ' ' + thing[2] + '.',
      fields: [
        { label: 'Side length', kind: 'num', answer: side, suffix: 'm', mistakes: [{ value: side / 10, msg: f(side / 10) + ' × ' + f(side / 10) + ' = ' + f(side * side / 100) + '. You need ' + f(area) + '.' }] },
        { label: 'Length of the ' + thing[0], kind: 'sci', answer: P, suffix: 'm' },
        { label: thing[2].charAt(0).toUpperCase() + thing[2].slice(1) + ' needed', kind: 'num', answer: need, mistakes: [{ value: need + 1, msg: 'Around a closed loop, the first and last ' + thing[1] + ' are the same one: ' + f(per) + ' ÷ ' + gap + '.' }] },
        U.choice('Does she have enough?', ['Yes', 'No'], enough)
      ],
      success: S(a, 5) + ' = ' + f(area) + ' m², so the side is ' + side + ' m (' + side + ' × ' + side + ' = ' + f(area) + '). The ' + thing[0] + ' is 4 × ' + side + ' = ' + f(per) + ' m = ' + S(P.a, P.n) + ' m. ' +
        f(per) + ' ÷ ' + gap + ' = ' + need + ' ' + thing[2] + '. She has ' + have + ': ' + (have >= need ? 'enough' + (have > need ? ', with ' + (have - need) + ' to spare' : '') : 'not enough. She needs ' + (need - have) + ' more') + '.',
      hint: '<p>Write the area as a whole number, then find the side (which number times itself makes it?). Perimeter = 4 × side. Then divide the perimeter by ' + gap + ' m.</p>',
      solution: U.steps([S(a, 5) + ' = ' + f(area) + ' m²', side + ' × ' + side + ' = ' + f(area) + ', so the side is <strong>' + side + ' m</strong>',
        '4 × ' + side + ' = ' + f(per) + ' m = <strong>' + S(P.a, P.n) + ' m</strong>', f(per) + ' ÷ ' + gap + ' = <strong>' + need + '</strong> ' + thing[2],
        'She has ' + have + ', so <strong>' + enough + '</strong>' + (have < need ? ': she needs ' + (need - have) + ' more.' : '.')]),
      verify: function () { return side * side === area && U.same(U.val(P.a, P.n), per) && need * gap === per && (have >= need) === (enough === 'Yes'); }
    });
  }

  var AIRLOCK = [
    from('l1', [0, 1, 2]),
    from('l1', [3, 4, 5]),
    from('l2', [0, 1, 2, 5]),
    from('l3', [2, 3, 4]),
    from('l4', [0, 1, 2, 3]),
    from('l4', [4, 5])
  ];
  var FINAL = [
    from('l1', [1, 3, 4]),
    from('l2', [1, 2, 5]),
    from('l3', [2, 3, 5]),
    from('l4', [3, 4, 5]),
    from('l5', [0, 2, 3, 4, 5]),
    from('l6', [0, 2, 3, 4, 5]),
    from('l7', [1, 2, 3, 4]),
    padBossQ
  ];

  U.BANK.airlock = function (index, nextName) { return AIRLOCK[index](nextName); };
  U.BANK.airlock.questions = AIRLOCK.length;
  U.BANK.final = function (index, nextName) { return FINAL[index](nextName); };
  U.BANK.final.questions = FINAL.length;
  U.padBossQ = padBossQ;
})();
