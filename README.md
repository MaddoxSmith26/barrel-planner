# Barrel Pull Planner

A prototype that recommends which barrels to pull for a core-product bourbon blend so the first tank lands on target volume and proof. Built for the DATA 6000 (Applied AI Fundamentals) final project by Maddox Smith, Georgia College & State University, December 2026.

**Live prototype:** https://maddoxsmith26.github.io/barrel-planner/

> All barrels, suppliers, holds and blend logs are realistic **sample data** modeled on how a small non-distilling bourbon producer works. They are not company records.

## What it does

- **Plan a blend:** enter a core product, target volume, target proof and loss allowance. The planner screens out held barrels, barrels from the wrong mash bill source and barrels with proof values over 12 months old, then finds the combination that hits the proof gallons needed with the least excess and the fewest barrels. It shows RO water to add, totes filled, the youngest barrel (for the age statement) and a yield range from past blends.
- **Human approval:** the master blender accepts each plan or rejects it with a reason. Tasting stays entirely human; the tool has no role after the tank is filled.
- **Inventory & holds:** record and release holds for single-barrel picks and other projects. Held barrels can never be recommended.
- **Evaluation:** 20 sample requests planned two ways, by the planner and by pulling eligible barrels in row order.

## Results on sample data

| Measure | Planner | Row order |
|---|---|---|
| Average distance from target volume | 0.09% | 2.55% (max 9.5%) |
| Average barrels per blend | 20.3 | 21.9 |
| Held barrels recommended | 0 | 19 across 14 of 20 plans if holds are not recorded |

These results test the arithmetic and the rules, not real-world gains. The real comparison is a side-by-side pilot against the blender's own picks.

## Method

Proof gallons = gallons × proof ÷ 100. The planner runs an exact subset search (a dynamic-programming knapsack in tenths of a proof gallon) over the eligible barrels. Yield prediction with machine learning is deferred until enough core-product blends are logged to train and test a model.

## Repository layout

| Path | Contents |
|---|---|
| `index.html` | The prototype (built, self-contained) |
| `src/core.js` | Sample data, screening rules, optimizer and evaluation scenarios |
| `src/page.html` | Page layout and interface |
| `build.py` | Inlines `src/core.js` into `src/page.html` to produce `index.html` |
| `eval/eval.js` | Runs the 20-request evaluation in Node (`node eval/eval.js`) |
| `docs/` | Final report (.docx), workflow figure and screenshots |
