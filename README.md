<p align="center"><picture><source media="(max-width: 645px), (min-width: 768px) and (max-width: 961px)" srcset="https://raw.githubusercontent.com/LetaoOuyang/ENGINEERING-BaZi-Context-Agent/main/assets/cover-mobile.webp"><img src="assets/cover.webp" alt="Cover: BaZi Context Agent" width="100%"></picture></p>

# BaZi Context Agent

**Letao (Theodore) Ouyang** · Design and engineering · June – August 2026

<p><a href="https://www.theodoreoy.com/ENGINEERING-BaZi-Context-Agent/" title="Open the app"><img src="assets/readme/open-the-app.svg" alt="Open the app" width="33%" height="48" align="top"></a><a href="docs/engineering-route.md" title="Engineering route"><img src="assets/readme/engineering-route.svg" alt="Engineering route" width="36%" height="48" align="top"></a><a href="docs/ARCHITECTURE.md" title="Architecture"><img src="assets/readme/architecture.svg" alt="Architecture" width="31%" height="48" align="top"></a></p>

I built a BaZi app that can compare **all 12 traditional birth hours** in 15 to 17 questions. It shows which evidence changed the ranking, how far the best candidate leads and when the result is still provisional.

A missing birth hour leaves one of the four pillars of a BaZi chart uncertain. If a reader uses your present circumstances to choose the hour, the chart can appear to confirm what you just told them. The app locks a working chart first. Your later answers shape the monthly report without changing the candidates, their scores or the selected hour.

The [public app](site/) runs entirely in your browser with **no account, API key or backend**. [Your answers stay in the tab’s memory](docs/PRIVACY.md) unless you export them.

<p align="center"><img src="assets/product.jpg" alt="A sample ranking after 15 questions. The app shows three candidates, the leading score, the margin and the evidence behind the stopping decision." width="100%"></p>

## From an uncertain hour to a monthly report

Comparing possible birth hours is called *rectification*. When the time is unknown, all twelve hour branches start on equal terms. The [ranking engine](site/core/rectification.js) uses [configured weights](configs/scoring_weights.json) for dated life events (55%), traditional hour-group signs (25%) and the birth record (20%). Signs such as birth order cannot settle the hour alone.

The app selects each question from the [question bank](configs/question_bank.json) as answers come in. It stops early when both the lead over the runner-up and the coverage of dated events meet the [scoring thresholds](docs/SCORING_SPEC.md). If either falls short at the end, the chart is marked **provisional**.

<p align="center"><img src="assets/one-way-wall.png" alt="The working-chart lock separates birth-hour ranking from present-life questions. Context can shape the forecast but cannot change the ranking." width="100%"></p>

I borrowed an analogy from differential equations. The chart plays the role of the derivative, and your present circumstances supply the initial value.

The [forecast engine](site/core/forecast.js) reads the locked chart and produces monthly windows for 6, 12 or 24 months from a date you choose. The public app uses Gregorian months to approximate the seasonal branches.

## The test that changed the design

A [server test](tests/server.test.ts) revealed that the ranking endpoint accepted context facts. I changed the response to report how many it used for ranking. Tests require that count to be **zero**. A [source check](tests/noAiBoundary.test.ts) also rejects model-provider imports on the ranking path.

The research API allows optional models only after the chart is locked. The sibling project [Divination and Destiny Studies](https://github.com/LetaoOuyang/ENGINEERING-Divination-and-Destiny-Studies) explores what happens when a model compares candidates under explicit evidence rules.

<p><a href="assets/route.webp" title="Open the full engineering diagram"><picture><source media="(max-width: 645px), (min-width: 768px) and (max-width: 961px)" srcset="https://raw.githubusercontent.com/LetaoOuyang/ENGINEERING-BaZi-Context-Agent/main/assets/readme/network.svg"><img src="assets/route.webp" alt="Keeping present evidence out of the birth hour" width="100%"></picture></a></p>

## What does each input add?

The [offline evaluation](docs/EVALUATION.md) builds four inputs from each [case](fixtures/eval_cases.sample.json). Mode **D** uses the selected chart and present context.

| Compare D with | Alternative input | Contribution under study |
| --- | --- | --- |
| A | Selected chart alone | Present context |
| B | Context alone | The chart |
| C | Recorded birth time and context | Rectification |

The [holdout builder](src/holdoutBuilder.ts) removes target facts, terms that name them and events dated to a later year than the forecast cutoff. The [leakage guard](src/leakageGuard.ts) redacts flagged terms, and the [judge](src/forecastJudge.ts) penalizes affected modes. The [benchmark](src/benchmarkRunner.ts) reports pairwise win rates and flags comparisons with too few cases.

## Check the implementation

Run `npm ci --ignore-scripts` and `npm run check` to verify the browser build, scoring rules and [127 tests](tests/). The [browser checks](docs/VALIDATION.md) cover both the ranking and the report. The [TypeScript demo](src/demo.ts) walks through a sample case.

<details>
<summary>Scoring, evaluation and implementation</summary>

- [Engineering diagram](assets/route.webp)
- [Browser app](site/)
- [Research API](src/)
- [Scoring configuration](configs/)
- [Project scripts](package.json)
- [Prior art](docs/prior-art.md)
- [Evaluation](docs/EVALUATION.md)

</details>

## Citation

Letao (Theodore) Ouyang, [*BaZi Context Agent*](https://www.theodoreoy.com/ENGINEERING-BaZi-Context-Agent/) (2026).
See [CITATION.cff](CITATION.cff).

<p align="center"><sub><a href="mailto:theodore.oy2025@gmail.com">theodore.oy2025@gmail.com</a> · <a href="mailto:10@alumni.duke.edu">10@alumni.duke.edu</a></sub></p>

© Letao (Theodore) Ouyang. All rights reserved.
