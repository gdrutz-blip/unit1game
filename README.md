# Roz's Moon Base: Unit 1 practice games

Practice games for Grade 8 math, Unit 1: Square Roots, Powers of Ten and Scientific Notation (Ontario: B1.1, B1.2, B1.3, B2.2, B2.3).
Students help Roz build her Moon Base. There is one game for each of the 7 lessons, plus a mid-unit boss and a unit review boss.
The unit is calculator-free, so every game has the U1 Math Toolkit (multiplication chart, perfect squares, factors of 1 to 100) instead of a calculator.

- Plain HTML, CSS and JavaScript. No frameworks, no build step, no backend.
- No logins and no student data. Stars are saved in `localStorage` on the device only.
  The Content-Security-Policy (`connect-src 'none'`) stops the pages from sending anything anywhere.

## What's here

| Path | What it is |
|---|---|
| `index.html` | Home screen: the Moon Base mission select, one tile per game. A tile gets a star once that game is completed. |
| `between-the-squares/` | Lesson 1: Between the Squares. Square roots, side and perimeter from area, which two whole numbers a root is between. |
| `rational-or-not/` | Lesson 2: Rational or Not? Rational and irrational roots and decimals. |
| `estimate-and-check/` | Lesson 3: Estimate and Check. Estimating roots to one decimal place and checking by squaring. |
| `slide-it/` | Lesson 4: Slide It! Multiplying and dividing by powers of ten. |
| `airlock-boss/` | Mid-unit · Boss: Airlock Boss. Mixed review of Lessons 1 to 4. |
| `power-up/` | Lesson 5: Power Up! Scientific notation for large numbers. |
| `shrink/` | Lesson 6: Shrink! Scientific notation for small numbers. |
| `root-race/` | Lesson 7: Root Race. The real number line: converting, comparing, ordering and bounding. |
| `final-report-boss/` | Unit review · Boss: Final Report Boss. All 7 lessons, ending with the landing pad problem. |
| `teacher/` | Teacher page: how to use the site, games by lesson and expectation, privacy notes. |
| `assets/js/common.js` | Shared code: name list, answer checking for numbers, scientific notation and choices, number lines, saved stars, and the round engine (hint after one wrong try, worked solution after two). |
| `assets/js/lessons/l1.js` to `l7.js` | Each lesson's question generators, hints and worked solutions. |
| `assets/js/lessons/boss.js` | The two boss rounds, built from the lesson questions plus the landing pad BOSS. |
| `assets/js/play.js` | Starts the round for the game named on the page. |
| `assets/js/toolkit.js` | The 📋 Toolkit on every game page (closed by default). Set `ENABLED = false` at the top to turn it off for the whole site. |
| `assets/css/style.css` | All styles. |
| `tests/check-questions.js` | Builds thousands of random questions and checks every answer by computation. |

## Put it online with GitHub Pages

1. Merge the pull request into `main`.
2. In the repo, open **Settings → Pages**. Under **Build and deployment**, pick **Deploy from a branch**, then branch `main` and folder `/ (root)`, and press **Save**.
3. After a few minutes the site is at https://gdrutz-blip.github.io/unit1game/.

The empty `.nojekyll` file tells GitHub Pages to serve the files as they are.

## Check the questions

```bash
node tests/check-questions.js        # 400 random questions per question type
node tests/check-questions.js 2000   # more
```

## Run it on your computer

Run a tiny local server from this folder (opening the file directly will not follow the game links):

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Adding or changing a question

Each lesson file registers `U1.BANK.lN = make(index, nextName)`, which returns question `index` (0 to 5) of the round.
Most questions are a `new U.Q({ ... })` with a prompt, the answer fields (`num`, `sci` or `choice`), common mistakes with their feedback, a hint, a worked solution and a `verify` function that recomputes the answer another way. See the comment above `Q` in `common.js`.
Run the test after any change.
