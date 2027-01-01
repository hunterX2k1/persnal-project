const a = require('assert'), L = require('./app/assets/logic.js'), now = Date.parse('2027-01-10');
const v = (id, views, o = {}) => ({ id, views, short: true, hours: 100, live: false, channelId: 'c', title: '', perHour: views / 100, ...o });
a.equal(L.secs('PT1M5S'), 65); a.equal(L.secs('PT1H'), 3600); a.equal(L.secs('P1DT1S'), 86401); a.equal(L.secs('P0D'), 0); a.equal(L.median([3, 1, 2, NaN]), 2); a.equal(L.median([1, 3]), 2);
const ch = [100, 200, 300, 400, 500].map((n, i) => v('o' + i, n));
a.equal(L.outlier(v('x', 3000), ch).score, 10); a.equal(L.outlier(v('x', 3000), [...ch, v('x', 3000), v('new', 9e9, { hours: 5 }), v('long', 9e9, { short: false })]).usual, 300); a.equal(L.outlier(v('x', 10), ch.slice(1)).score, null);
const r = L.topic(ch, { c: 250 }); a.equal(r.wins, 3); a.equal(r.competition, 0); a.equal(r.win, 60); a.equal(L.topic(ch.slice(1), { c: 1 }), null); a.ok(L.topic(ch, {}).score >= 0);
a.deepEqual(L.winningWords([{ id: 1, title: 'The Warship engine' }, { id: 2, title: 'WARSHIP #shorts' }]), [['warship', 2]]); a.deepEqual(L.winningWords([{ id: 1, title: 'जहाज़ का इंजन' }, { id: 2, title: 'बड़ा जहाज़' }])[0][1], 2);
a.ok(L.titleCheck('Why Is There a Jet Engine Inside a Warship?', 'jet').every(x => x[0])); a.ok(!L.titleCheck('HUGE WARSHIP VIDEO #a #b')[2][0]);
const t = L.toVideo({ id: 'a', snippet: { title: 't', channelTitle: 'c', channelId: 'c', publishedAt: '2027-01-09' }, contentDetails: { duration: 'PT3M' }, statistics: { viewCount: '240' } }, now); a.equal(t.perHour, 10); a.ok(t.short); a.ok(!t.live); console.log('logic tests passed');
