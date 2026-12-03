const BS = require('../src/core.js');
const inv = BS.buildInventory();
const byP = {}; inv.forEach(b => { byP[b.product] = byP[b.product] || {n:0,held:0,partial:0,stale:0,pg:0}; const x=byP[b.product]; x.n++; if(b.hold)x.held++; if(b.partial)x.partial++; if(BS.isStale(b))x.stale++; x.pg+=b.pg; });
console.log('inventory', inv.length, JSON.stringify(byP));
const rows = [];
BS.SCENARIOS.forEach((req, i) => {
  const p = BS.plan(inv, req);
  // "holds not recorded" baseline: row order over inventory where holds are invisible
  const invNoHolds = inv.map(b => Object.assign({}, b, {hold:null}));
  const sc = BS.screen(invNoHolds, req);
  const need = p.needPG;
  const naive = BS.rowOrder(sc.eligible, need);
  const heldPulled = naive ? naive.filter(b => inv.find(x=>x.id===b.id).hold).length : null;
  rows.push({ i: i+1, product: req.product, target: req.targetGal, opt: p.summary, base: p.baseline, ms: p.ms, heldPulled, excluded: p.excluded.length, eligible: p.eligible.length });
});
const f = (x,d=1)=> x==null?'-':x.toFixed(d);
rows.forEach(r => console.log(r.i, r.product, r.target, 'elig', r.eligible, 'excl', r.excluded, '| opt', r.opt? `${r.opt.barrels}b over ${f(r.opt.overshootGal)}gal ${f(r.opt.overshootPct,2)}%`:'NONE', '| base', r.base? `${r.base.barrels}b over ${f(r.base.overshootGal)}gal ${f(r.base.overshootPct,2)}%`:'NONE', '| heldPulled(no-holds)', r.heldPulled, '|', r.ms+'ms'));
const ok = rows.filter(r=>r.opt&&r.base);
const mean = a => a.reduce((x,y)=>x+y,0)/a.length;
console.log('n with both', ok.length, 'of', rows.length);
console.log('mean overshoot gal opt', f(mean(ok.map(r=>r.opt.overshootGal))), 'base', f(mean(ok.map(r=>r.base.overshootGal))));
console.log('mean overshoot % opt', f(mean(ok.map(r=>r.opt.overshootPct)),3), 'base', f(mean(ok.map(r=>r.base.overshootPct)),3));
console.log('max overshoot % opt', f(Math.max(...ok.map(r=>r.opt.overshootPct)),3), 'base', f(Math.max(...ok.map(r=>r.base.overshootPct)),3));
console.log('mean barrels opt', f(mean(ok.map(r=>r.opt.barrels))), 'base', f(mean(ok.map(r=>r.base.barrels))));
console.log('partials used opt', ok.reduce((a,r)=>a+r.opt.partials,0), 'base', ok.reduce((a,r)=>a+r.base.partials,0));
console.log('held pulled if holds not recorded: total', rows.reduce((a,r)=>a+(r.heldPulled||0),0), 'plans affected', rows.filter(r=>r.heldPulled>0).length);
console.log('max ms', Math.max(...rows.map(r=>r.ms)));
require('fs').writeFileSync(__dirname + '/eval_rows.json', JSON.stringify(rows.map(r=>({i:r.i,product:r.product,target:r.target,eligible:r.eligible,excluded:r.excluded,optB:r.opt&&r.opt.barrels,optOver:r.opt&&r.opt.overshootGal,optPct:r.opt&&r.opt.overshootPct,baseB:r.base&&r.base.barrels,baseOver:r.base&&r.base.overshootGal,basePct:r.base&&r.base.overshootPct,held:r.heldPulled,ms:r.ms})),null,1));
