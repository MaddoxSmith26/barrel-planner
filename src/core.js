// Barrel selection core logic. Shared by the prototype page and the Node evaluation.
// All inventory below is SAMPLE DATA modeled on how Shortbarrel works; it is not real inventory.

var BS = (function () {
  var AS_OF = new Date('2026-12-01T00:00:00');
  var TOTE_GAL = 275;
  var STALE_MONTHS = 12;

  // Seeded random so the sample inventory is identical every time.
  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var PRODUCTS = {
    FG: { name: 'Four Grain', bottleProof: 100, lossPct: 2.0, sources: ['Supplier A (KY)', 'Supplier B (IN)'], row: 3, count: 92 },
    R:  { name: 'Rye', bottleProof: 98, lossPct: 2.0, sources: ['Supplier B (IN)', 'Supplier C (TN)'], row: 5, count: 84 },
    TB: { name: 'Toasted', bottleProof: 102, lossPct: 4.5, sources: ['Supplier A (KY)'], row: 7, count: 70, note: 'Finished in toasted new oak, so soakage is higher' },
    DO: { name: 'Double Oak', bottleProof: 104, lossPct: 4.0, sources: ['Supplier A (KY)'], row: 9, count: 44 },
    W:  { name: 'Wheated', bottleProof: 95, lossPct: 2.0, sources: ['Supplier C (TN)'], row: 11, count: 40 }
  };

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmtDate(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  function buildInventory() {
    var r = rng(20261201);
    var inv = [];
    Object.keys(PRODUCTS).forEach(function (code) {
      var p = PRODUCTS[code];
      for (var i = 0; i < p.count; i++) {
        var ageYears = 2.6 + r() * 5.2;
        var fill = new Date(AS_OF.getTime() - ageYears * 365.25 * 864e5);
        var seq = 1 + Math.floor(r() * 9);
        var id = code + pad(fill.getDate()) + pad(fill.getMonth() + 1) + String(fill.getFullYear()).slice(2) + '-' + seq;
        var monthsAgo = Math.floor(r() * 16);
        var measured = new Date(AS_OF.getTime() - monthsAgo * 30.44 * 864e5);
        var b = {
          id: id, product: code, row: 'Row ' + p.row, position: i + 1,
          source: p.sources[Math.floor(r() * p.sources.length)],
          fillDate: fmtDate(fill),
          gallons: Math.round((40 + r() * 10) * 10) / 10,
          proof: Math.round((108 + r() * 26) * 10) / 10,
          measuredOn: fmtDate(measured),
          proofSource: monthsAgo <= 3 ? 'Measured in house' : 'Purchase paperwork',
          hold: null, partial: false
        };
        inv.push(b);
      }
    });
    // Holds that are currently tracked informally (a whiteboard or memory, not the inventory system).
    var holdNotes = ['Single-barrel pick: retail store order', 'Single-barrel pick: private group', 'Reserved for Cigar Batch', 'Single-barrel pick: retail store order', 'Reserved for honey blend', 'Single-barrel pick: private group', 'Reserved for Dragon Con blend', 'Single-barrel pick: retail store order', 'Reserved for Afterswarm', 'Single-barrel pick: private group'];
    var r2 = rng(4417), used = {};
    function pickIx() { var ix; do { ix = Math.floor(r2() * inv.length); } while (used[ix] || inv[ix].product === 'W' && r2() < 0.5); used[ix] = 1; return ix; }
    for (var h = 0; h < 14; h++) inv[pickIx()].hold = holdNotes[h % holdNotes.length];
    for (var q = 0; q < 9; q++) {
      var b2 = inv[pickIx()];
      b2.partial = true; b2.gallons = Math.round(b2.gallons * 0.48 * 10) / 10; b2.proofSource = 'Measured in house';
      b2.measuredOn = fmtDate(new Date(AS_OF.getTime() - 40 * 864e5));
    }
    inv.forEach(function (b) { b.pg = Math.round(b.gallons * b.proof) / 100; });
    return inv;
  }

  // Twelve logged blends under the new standard (summer to fall 2026), SAMPLE values.
  var BLEND_LOG = [
    { date: '2026-06-18', product: 'FG', barrels: 24, plannedGal: 1650, actualGal: 1612, lossPct: 2.3, addedAfterTasting: 1 },
    { date: '2026-07-02', product: 'R', barrels: 18, plannedGal: 1240, actualGal: 1219, lossPct: 1.7, addedAfterTasting: 0 },
    { date: '2026-07-21', product: 'TB', barrels: 15, plannedGal: 1000, actualGal: 948, lossPct: 5.2, addedAfterTasting: 2 },
    { date: '2026-08-05', product: 'FG', barrels: 22, plannedGal: 1500, actualGal: 1481, lossPct: 1.3, addedAfterTasting: 0 },
    { date: '2026-08-19', product: 'DO', barrels: 9, plannedGal: 600, actualGal: 571, lossPct: 4.8, addedAfterTasting: 1 },
    { date: '2026-09-03', product: 'R', barrels: 20, plannedGal: 1375, actualGal: 1338, lossPct: 2.7, addedAfterTasting: 1 },
    { date: '2026-09-16', product: 'W', barrels: 8, plannedGal: 550, actualGal: 541, lossPct: 1.6, addedAfterTasting: 0 },
    { date: '2026-09-30', product: 'FG', barrels: 25, plannedGal: 1650, actualGal: 1630, lossPct: 1.2, addedAfterTasting: 0 },
    { date: '2026-10-14', product: 'TB', barrels: 14, plannedGal: 950, actualGal: 914, lossPct: 3.8, addedAfterTasting: 1 },
    { date: '2026-10-27', product: 'R', barrels: 19, plannedGal: 1300, actualGal: 1281, lossPct: 1.5, addedAfterTasting: 0 },
    { date: '2026-11-10', product: 'FG', barrels: 23, plannedGal: 1550, actualGal: 1518, lossPct: 2.1, addedAfterTasting: 1 },
    { date: '2026-11-24', product: 'DO', barrels: 10, plannedGal: 650, actualGal: 624, lossPct: 4.0, addedAfterTasting: 1 }
  ];

  function monthsBetween(a, b) { return (b - a) / (30.44 * 864e5); }
  function ageOf(b) { return (AS_OF - new Date(b.fillDate + 'T00:00:00')) / (365.25 * 864e5); }
  function isStale(b) { return monthsBetween(new Date(b.measuredOn + 'T00:00:00'), AS_OF) > STALE_MONTHS; }

  function lossHistory(product) {
    var rows = BLEND_LOG.filter(function (x) { return x.product === product; });
    if (!rows.length) return { n: 0 };
    var l = rows.map(function (x) { return x.lossPct; });
    var mean = l.reduce(function (a, c) { return a + c; }, 0) / l.length;
    return { n: rows.length, mean: mean, min: Math.min.apply(null, l), max: Math.max.apply(null, l) };
  }

  // Split inventory into eligible and excluded, with a reason for every exclusion.
  function screen(inv, req) {
    var eligible = [], excluded = [];
    inv.forEach(function (b) {
      if (b.product !== req.product) return;
      if (b.hold) { excluded.push({ b: b, why: 'On hold: ' + b.hold }); return; }
      if (req.source && req.source !== 'any' && b.source !== req.source) { excluded.push({ b: b, why: 'Different mash bill source (' + b.source + ')' }); return; }
      if (req.targetProof && b.proof < req.targetProof) { excluded.push({ b: b, why: 'Proof ' + b.proof + ' is below the ' + req.targetProof + ' proof target; water cannot raise proof' }); return; }
      if (isStale(b) && !req.includeStale) { excluded.push({ b: b, why: 'Proof value is ' + Math.round(monthsBetween(new Date(b.measuredOn + 'T00:00:00'), AS_OF)) + ' months old; re-proof before use' }); return; }
      eligible.push(b);
    });
    return { eligible: eligible, excluded: excluded };
  }

  // Exact subset search: hit the proof gallons needed with the least overshoot,
  // then the fewest barrels, preferring partial barrels so remainders get used up.
  function optimize(eligible, needPG) {
    var U = 10; // tenths of a proof gallon
    var w = eligible.map(function (b) { return Math.floor(b.pg * U); });
    var need = Math.ceil(needPG * U);
    var total = w.reduce(function (a, c) { return a + c; }, 0);
    if (total < need) return null;
    var maxW = Math.max.apply(null, w);
    var W = Math.min(total, need + maxW);
    var n = eligible.length;
    var INF = 1e9;
    var cost = new Int32Array(W + 1).fill(INF);
    cost[0] = 0;
    var take = new Uint8Array(n * (W + 1));
    for (var i = 0; i < n; i++) {
      var wi = w[i], ci = eligible[i].partial ? 4 : 10;
      for (var s = W; s >= wi; s--) {
        var c = cost[s - wi];
        if (c !== INF && c + ci < cost[s]) { cost[s] = c + ci; take[i * (W + 1) + s] = 1; }
      }
    }
    var best = -1;
    for (var t = need; t <= W; t++) { if (cost[t] !== INF) { best = t; break; } }
    if (best < 0) return null;
    // Reconstruct by walking items backwards.
    var chosen = [], s2 = best;
    for (var j = n - 1; j >= 0 && s2 > 0; j--) {
      if (take[j * (W + 1) + s2]) { chosen.push(eligible[j]); s2 -= w[j]; }
    }
    return chosen.reverse();
  }

  // Baseline: what a planner does by hand, pulling in row order until there is enough.
  function rowOrder(eligible, needPG) {
    var sorted = eligible.slice().sort(function (a, b) { return a.position - b.position; });
    var out = [], pg = 0;
    for (var i = 0; i < sorted.length && pg < needPG; i++) { out.push(sorted[i]); pg += sorted[i].pg; }
    return pg >= needPG ? out : null;
  }

  function summarize(chosen, req) {
    var p = PRODUCTS[req.product];
    var loss = req.lossPct / 100;
    var pg = chosen.reduce(function (a, b) { return a + b.pg; }, 0);
    var gal = chosen.reduce(function (a, b) { return a + b.gallons; }, 0);
    var pgAfter = pg * (1 - loss);
    var finalGal = pgAfter * 100 / req.targetProof;
    var galAfter = gal * (1 - loss);
    var youngest = chosen.slice().sort(function (a, b) { return ageOf(a) - ageOf(b); })[0];
    var hist = lossHistory(req.product);
    var range = null;
    if (hist.n) {
      range = { low: pg * (1 - hist.max / 100) * 100 / req.targetProof, high: pg * (1 - hist.min / 100) * 100 / req.targetProof, n: hist.n };
    }
    return {
      barrels: chosen.length, partials: chosen.filter(function (b) { return b.partial; }).length,
      pg: pg, needPG: req.targetGal * req.targetProof / 100 / (1 - loss),
      barrelGal: gal, avgProof: pg * 100 / gal,
      finalGal: finalGal, roGal: finalGal - galAfter,
      overshootGal: finalGal - req.targetGal, overshootPct: (finalGal - req.targetGal) / req.targetGal * 100,
      totes: finalGal / TOTE_GAL,
      youngest: youngest, youngestAge: youngest ? ageOf(youngest) : null,
      staleUsed: chosen.filter(isStale).length,
      range: range, product: p
    };
  }

  function plan(inv, req) {
    var sc = screen(inv, req);
    var needPG = req.targetGal * req.targetProof / 100 / (1 - req.lossPct / 100);
    var t0 = Date.now();
    var chosen = optimize(sc.eligible, needPG);
    var ms = Date.now() - t0;
    var base = rowOrder(sc.eligible, needPG);
    return {
      req: req, needPG: needPG, eligible: sc.eligible, excluded: sc.excluded, ms: ms,
      chosen: chosen, summary: chosen ? summarize(chosen, req) : null,
      baseline: base ? summarize(base, req) : null, baselineChosen: base
    };
  }

  // Evaluation scenarios: twenty requests across the five core products.
  var SCENARIOS = (function () {
    var spec = { FG: [1275, 1400, 1550, 1650, 1750, 1850], R: [1075, 1200, 1375, 1500, 1600], TB: [800, 900, 950, 1050], DO: [450, 525, 600], W: [475, 550] };
    var list = [];
    Object.keys(spec).forEach(function (k) {
      spec[k].forEach(function (tg) { list.push({ product: k, targetGal: tg, targetProof: PRODUCTS[k].bottleProof, lossPct: PRODUCTS[k].lossPct, source: 'any', includeStale: false }); });
    });
    return list;
  })();

  function ageLabel(y) {
    var yrs = Math.floor(y), mo = Math.floor((y - yrs) * 12);
    return yrs + ' yr ' + mo + ' mo';
  }

  return { PRODUCTS: PRODUCTS, AS_OF: AS_OF, TOTE_GAL: TOTE_GAL, STALE_MONTHS: STALE_MONTHS, BLEND_LOG: BLEND_LOG, SCENARIOS: SCENARIOS,
    buildInventory: buildInventory, screen: screen, optimize: optimize, rowOrder: rowOrder, summarize: summarize, plan: plan,
    isStale: isStale, ageOf: ageOf, ageLabel: ageLabel, lossHistory: lossHistory };
})();
if (typeof module !== 'undefined') module.exports = BS;
