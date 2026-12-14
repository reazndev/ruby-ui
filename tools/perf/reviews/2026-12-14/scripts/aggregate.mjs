import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const R = process.argv[2];
const q = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.max(0, Math.ceil(p * s.length) - 1)] : null; };
const med = (xs) => { const s = [...xs].sort((a, b) => a - b); const n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : null; };
const files = readdirSync(R);
const builds = [...new Set(files.map((f) => f.match(/^b[12]-([^-]+)-/)?.[1]).filter(Boolean))];
const out = { bench1: {}, bench2: {} };
for (const b of builds) {
  const per = {}; let attempts = 0, missed = 0;
  for (const f of files.filter((f) => f.startsWith('b1-' + b + '-') && f.endsWith('.json'))) {
    for (const row of JSON.parse(readFileSync(R + '/' + f)).rows) {
      attempts++;
      if (row.paint === 9999) { missed++; continue; }
      (per[row.page] ??= []).push(row.paint);
    }
  }
  const pageMed = Object.fromEntries(Object.entries(per).map(([p, xs]) => [p, Math.round(med(xs))]));
  const meds = Object.values(pageMed).sort((a, b) => a - b);
  const all = Object.values(per).flat();
  out.bench1[b] = { runs: files.filter((f) => f.startsWith('b1-' + b + '-') && f.endsWith('.json')).length, attempts, missed,
    pageMedianOfMedians: med(meds), pageP90_originalDef: meds[Math.floor(meds.length * 0.9)], pagesUnder100: meds.filter((v) => v < 100).length,
    sampleMedian: Math.round(med(all)), sampleP90: Math.round(q(all, 0.9)), pageMed };
}
const cells = {};
for (const f of files.filter((f) => f.startsWith('b2-') && f.endsWith('.json'))) {
  const [, b, mode, cpu] = f.match(/^b2-(\w+)-([a-z-]+)-cpu(\d)-r\d+\.json$/);
  const s = JSON.parse(readFileSync(R + '/' + f)).rows[0].samples[0];
  (cells[`${mode} cpu${cpu} ${b}`] ??= []).push(s);
}
// Runs that crashed before writing JSON count as misses too.
for (const f of files.filter((f) => f.startsWith('b2-') && f.endsWith('.log'))) {
  if (!files.includes(f.replace('.log', '.json'))) { const [, b, mode, cpu] = f.match(/^b2-(\w+)-([a-z-]+)-cpu(\d)-r\d+\.log$/); (cells[`${mode} cpu${cpu} ${b}`] ??= []).push({ error: 'no json' }); }
}
for (const [k, ss] of Object.entries(cells).sort()) {
  const ok = ss.filter((s) => !s.error && Number.isFinite(s.paint));
  const stat = (key) => { const v = ok.map((s) => s[key]).filter(Number.isFinite); return { n: v.length, median: Math.round(med(v)), p90: Math.round(q(v, 0.9)) }; };
  out.bench2[k] = { samples: ss.length, missed: ss.length - ok.length,
    nonRealRow: ok.filter((s) => { const a = s.readyAudit ?? s.rowAudit; return !a || a.busy || a.leaving || a.inLeaving || (a.filled ?? a.realRow) === false; }).length,
    clickToRow: stat('paint'), pointerDownToRow: stat('pointerDownToFrame'), softNavPresentation: stat('presentation') };
}
writeFileSync(R + '/summary.json', JSON.stringify(out, null, 2));
for (const [b, v] of Object.entries(out.bench1)) console.log('B1', b, JSON.stringify({ ...v, pageMed: undefined }));
for (const [k, v] of Object.entries(out.bench2)) console.log('B2', k.padEnd(30), 'n', v.samples, 'miss', v.missed, 'bad', v.nonRealRow, 'click', v.clickToRow.median, v.clickToRow.p90, 'pdown', v.pointerDownToRow.median, v.pointerDownToRow.p90, 'pres', v.softNavPresentation.median, v.softNavPresentation.p90, v.softNavPresentation.n);
