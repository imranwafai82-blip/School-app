// Route engine: road network, stop sequencing, overlap detection, recommendations.
// Runs in the browser (window.Engine) and in Node (module.exports). No dependencies.
(function (root) {
  const SCHOOL = 'School';
  // Real place names, APPROXIMATE positions. Links between them are schematic, not surveyed roads.
  const PLACES = {
    School: [34.0575, 74.8204], 'Padshahi Bagh': [34.049, 74.828], Humhama: [34.004, 74.772], 'Budgam Town': [34.016, 74.722], Ompora: [34.024, 74.737],
    Hyderpora: [34.043, 74.785], Peerbagh: [34.026, 74.781], Rawalpora: [34.020, 74.797], 'Sanat Nagar': [34.034, 74.801],
    Natipora: [34.043, 74.815], Chanapora: [34.031, 74.819], Nowgam: [34.012, 74.834], Baghat: [34.052, 74.799],
    'Jawahar Nagar': [34.062, 74.812], Rajbagh: [34.066, 74.825], 'Lal Chowk': [34.073, 74.811], Dalgate: [34.079, 74.830],
    Bemina: [34.078, 74.770], Qamarwari: [34.090, 74.781], Parimpora: [34.104, 74.757], 'Karan Nagar': [34.082, 74.797],
    Hawal: [34.104, 74.812], Soura: [34.135, 74.802], Hazratbal: [34.128, 74.841], Nishat: [34.124, 74.880],
    Sonwar: [34.069, 74.844], 'Pantha Chowk': [34.040, 74.880], Pampore: [34.017, 74.925], Chadoora: [33.945, 74.797],
    Kralpora: [33.976, 74.803], Wathoora: [33.990, 74.790], Magam: [34.093, 74.590], Narbal: [34.118, 74.670],
    Batamaloo: [34.077, 74.794], 'Alochi Bagh': [34.066, 74.800], 'Gogji Bagh': [34.066, 74.808], 'Rajbagh Bund': [34.067, 74.820], Solina: [34.063, 74.802], 'Tulsi Bagh': [34.061, 74.806], Rambagh: [34.055, 74.807],
    'Hamdania Colony': [34.083, 74.762], Noorbagh: [34.096, 74.788], Mochwa: [33.998, 74.786], Kanipora: [34.005, 74.808], 'Bagh-i-Mehtab': [34.020, 74.809], 'Gulshan Nagar': [34.024, 74.824], 'Baghat Barzulla': [34.047, 74.802], Chattergam: [33.988, 74.752],
    Barbarshah: [34.076, 74.817], Balgarden: [34.079, 74.802], Eidgah: [34.101, 74.797], Lalbazar: [34.118, 74.820], Nowshera: [34.125, 74.808], Aalikadal: [34.094, 74.803], 'Habba Kadal': [34.083, 74.807], 'Magarmal Bagh': [34.076, 74.803],
    Khanyar: [34.090, 74.817], Rainawari: [34.099, 74.828], Shivpora: [34.063, 74.851], Batwara: [34.060, 74.858], Pandrethan: [34.056, 74.864], Athwajan: [34.047, 74.872], Lasjan: [34.028, 74.858], Sempora: [34.029, 74.901], Khonmoh: [34.050, 74.940],
    Beerwah: [34.013, 74.595], Ichgam: [33.995, 74.680], Soibugh: [34.070, 74.712], 'Charar-i-Sharief': [33.862, 74.766]
  };
  // [from, to, peak-hour km/h, largest bus allowed in seats (sample road restriction)]
  const LINKS = [
    // Links for the stops recorded in Educian. Positions are approximate.
    ['Batamaloo', 'Karan Nagar', 16], ['Batamaloo', 'Magarmal Bagh', 15], ['Batamaloo', 'Alochi Bagh', 18], ['Batamaloo', 'Bemina', 22], ['Magarmal Bagh', 'Lal Chowk', 14], ['Magarmal Bagh', 'Balgarden', 15], ['Balgarden', 'Karan Nagar', 15],
    ['Alochi Bagh', 'Solina', 18], ['Solina', 'Rambagh', 18], ['Solina', 'Tulsi Bagh', 18], ['Tulsi Bagh', 'Gogji Bagh', 18], ['Tulsi Bagh', 'Jawahar Nagar', 18], ['Gogji Bagh', 'Magarmal Bagh', 16], ['Gogji Bagh', 'Jawahar Nagar', 16],
    ['Rambagh', 'Baghat Barzulla', 20], ['Rambagh', 'Jawahar Nagar', 18], ['Rambagh', 'Natipora', 18], ['Baghat Barzulla', 'Baghat', 20], ['Baghat Barzulla', 'Sanat Nagar', 22], ['Rajbagh Bund', 'Rajbagh', 16], ['Rajbagh Bund', 'Jawahar Nagar', 16], ['Rajbagh Bund', 'School', 16],
    ['Hamdania Colony', 'Bemina', 20], ['Noorbagh', 'Qamarwari', 18], ['Noorbagh', 'Eidgah', 18], ['Eidgah', 'Hawal', 16], ['Eidgah', 'Aalikadal', 14], ['Aalikadal', 'Habba Kadal', 13], ['Habba Kadal', 'Karan Nagar', 14], ['Habba Kadal', 'Lal Chowk', 14], ['Aalikadal', 'Hawal', 14],
    ['Hawal', 'Lalbazar', 18], ['Lalbazar', 'Nowshera', 18], ['Lalbazar', 'Hazratbal', 20], ['Nowshera', 'Soura', 20], ['Nowshera', 'Hawal', 18], ['Hawal', 'Khanyar', 15], ['Khanyar', 'Dalgate', 15], ['Khanyar', 'Rainawari', 16], ['Khanyar', 'Barbarshah', 14], ['Rainawari', 'Lalbazar', 18],
    ['Barbarshah', 'Lal Chowk', 14], ['Barbarshah', 'Dalgate', 14], ['Barbarshah', 'Rajbagh', 15], ['Sonwar', 'Shivpora', 20], ['Shivpora', 'Batwara', 22], ['Batwara', 'Pandrethan', 26], ['Pandrethan', 'Athwajan', 28], ['Athwajan', 'Pantha Chowk', 28],
    ['Lasjan', 'Nowgam', 30], ['Lasjan', 'Pantha Chowk', 32], ['Lasjan', 'Padshahi Bagh', 22], ['Sempora', 'Pantha Chowk', 30], ['Sempora', 'Pampore', 30], ['Khonmoh', 'Pantha Chowk', 28], ['Khonmoh', 'Sempora', 24],
    ['Bagh-i-Mehtab', 'Chanapora', 20], ['Bagh-i-Mehtab', 'Kanipora', 22], ['Bagh-i-Mehtab', 'Rawalpora', 18], ['Gulshan Nagar', 'Chanapora', 18], ['Gulshan Nagar', 'Nowgam', 22], ['Kanipora', 'Nowgam', 22], ['Kanipora', 'Mochwa', 22], ['Mochwa', 'Wathoora', 22], ['Kanipora', 'Kralpora', 24], ['Chattergam', 'Wathoora', 22], ['Chattergam', 'Mochwa', 22],
['School', 'Jawahar Nagar', 18], ['School', 'Rajbagh', 18], ['School', 'Padshahi Bagh', 20], ['School', 'Baghat', 20], ['School', 'Natipora', 18],
    ['Padshahi Bagh', 'Natipora', 18], ['Padshahi Bagh', 'Nowgam', 24], ['Humhama', 'Ompora', 24], ['Humhama', 'Budgam Town', 24],
    ['Humhama', 'Peerbagh', 26], ['Humhama', 'Rawalpora', 24], ['Humhama', 'Wathoora', 26], ['Peerbagh', 'Hyderpora', 26],
    ['Peerbagh', 'Rawalpora', 20], ['Rawalpora', 'Sanat Nagar', 20], ['Sanat Nagar', 'Hyderpora', 22], ['Sanat Nagar', 'Natipora', 20],
    ['Natipora', 'Chanapora', 18], ['Chanapora', 'Nowgam', 24], ['Rawalpora', 'Chanapora', 20], ['Hyderpora', 'Baghat', 24],
    ['Baghat', 'Jawahar Nagar', 18], ['Jawahar Nagar', 'Rajbagh', 18], ['Jawahar Nagar', 'Lal Chowk', 15], ['Rajbagh', 'Sonwar', 20],
    ['Rajbagh', 'Dalgate', 16], ['Lal Chowk', 'Dalgate', 15], ['Lal Chowk', 'Karan Nagar', 15], ['Natipora', 'Jawahar Nagar', 18],
    ['Hyderpora', 'Bemina', 32], ['Bemina', 'Qamarwari', 24], ['Bemina', 'Parimpora', 32], ['Qamarwari', 'Karan Nagar', 18],
    ['Qamarwari', 'Parimpora', 24], ['Hawal', 'Soura', 20], ['Hawal', 'Hazratbal', 20],
    ['Soura', 'Hazratbal', 22], ['Soura', 'Parimpora', 30], ['Hazratbal', 'Nishat', 26], ['Dalgate', 'Nishat', 26], ['Dalgate', 'Sonwar', 20],
    ['Nowgam', 'Pantha Chowk', 34], ['Pantha Chowk', 'Pampore', 34],
    ['Kralpora', 'Wathoora', 26], ['Kralpora', 'Chadoora', 28], ['Kralpora', 'Nowgam', 24], ['Chadoora', 'Charar-i-Sharief', 28],
    ['Parimpora', 'Narbal', 36], ['Narbal', 'Magam', 34], ['Magam', 'Beerwah', 28], ['Beerwah', 'Ichgam', 28], ['Ichgam', 'Budgam Town', 28],
    ['Budgam Town', 'Ompora', 24], ['Ompora', 'Soibugh', 26], ['Soibugh', 'Bemina', 26], ['Ompora', 'Hyderpora', 26], ['Soibugh', 'Narbal', 28]
  ];
  const ROAD_FACTOR = 1.25; // straight-line to road distance
  const STOP_MIN = 1.5;     // minutes standing at each pickup

  const rad = d => d * Math.PI / 180;
  function crow(a, b) {
    const x = Math.sin(rad(b[0] - a[0]) / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(rad(b[1] - a[1]) / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(x));
  }
  const ekey = (a, b) => a < b ? a + '|' + b : b + '|' + a;

  let edges, adj, cache;
  function build(extra) {
    edges = {}; adj = {}; cache = {};
    const add = (a, b, v, max) => {
      const km = crow(PLACES[a], PLACES[b]) * ROAD_FACTOR;
      edges[ekey(a, b)] = { a, b, km, v, max: max || 99 };
      (adj[a] = adj[a] || []).push(b); (adj[b] = adj[b] || []).push(a);
    };
    LINKS.forEach(l => add(...l));
    // Imported stops join the network through the two nearest known places.
    Object.entries(extra || {}).forEach(([n, p]) => {
      const near = Object.keys(PLACES).filter(k => k !== n && adj[k]).sort((x, y) => crow(PLACES[x], p) - crow(PLACES[y], p)).slice(0, 2);
      PLACES[n] = p;
      near.forEach(k => add(n, k, 22));
    });
  }
  build();

  // Shortest road path for a bus of a given size.
  function paths(from, seats) {
    const id = from + '~' + (seats > 35 ? 'L' : 'S');
    if (cache[id]) return cache[id];
    const d = { [from]: 0 }, t = { [from]: 0 }, prev = {}, done = new Set();
    for (;;) {
      let u = null;
      for (const k in d) if (!done.has(k) && (u === null || d[k] < d[u])) u = k;
      if (u === null) break;
      done.add(u);
      for (const v of adj[u] || []) {
        const e = edges[ekey(u, v)];
        if (seats > e.max) continue;
        const nd = d[u] + e.km;
        if (d[v] === undefined || nd < d[v] - 1e-9) { d[v] = nd; t[v] = t[u] + e.km / e.v * 60; prev[v] = u; }
      }
    }
    return cache[id] = { d, t, prev };
  }
  const km = (a, b, s) => a === b ? 0 : (paths(a, s).d[b] ?? Infinity);
  const mins = (a, b, s) => a === b ? 0 : (paths(a, s).t[b] ?? Infinity);
  function way(a, b, s) {
    if (a === b) return [a];
    const p = paths(a, s).prev, out = [b];
    if (p[b] === undefined) return [a, b];
    while (out[0] !== a) out.unshift(p[out[0]]);
    return out;
  }
  const nodePath = (pts, s) => pts.slice(1).reduce((r, p, i) => r.concat(way(pts[i], p, s).slice(1)), [pts[0]]);

  // One trip: empty run out to the first stop, pickups, back to school. The afternoon is the mirror image.
  function measure(names, seats, S) {
    let loop = names.length ? km(SCHOOL, names[0], seats) : 0, left = 0;
    const eta = {};
    for (let i = names.length - 1; i >= 0; i--) {
      const nx = names[i + 1] || SCHOOL;
      loop += km(names[i], nx, seats);
      left += mins(names[i], nx, seats) + (i < names.length - 1 ? STOP_MIN : 0);
      eta[names[i]] = left;               // minutes on board for a child boarding here
    }
    return { dayKm: loop * 2, ride: left, onboard: eta, outMin: names.length ? mins(SCHOOL, names[0], seats) + STOP_MIN : 0, pickup: n => S.arrive - eta[n] };
  }

  // Exact shortest loop, or with open=true the shortest ride with children on board (Held-Karp). For a loop,
  // then the direction that keeps children on board for less time.
  function sequence(stops, seats, S, open) {
    const names = stops.map(s => s.n), n = names.length;
    if (n < 2) return names;
    if (n > 11) { // nearest neighbour fallback for very long imported routes
      const out = [names.reduce((x, y) => km(SCHOOL, y, seats) > km(SCHOOL, x, seats) ? y : x)], left = new Set(names);
      left.delete(out[0]);
      while (left.size) { const at = out[out.length - 1], b = [...left].reduce((x, y) => km(at, y, seats) < km(at, x, seats) ? y : x); out.push(b); left.delete(b); }
      return out;
    }
    const D = names.map(a => names.map(b => km(a, b, seats))), H = names.map(a => km(SCHOOL, a, seats));
    const F = 1 << n, best = Array.from({ length: F }, () => new Float64Array(n).fill(Infinity)), pr = Array.from({ length: F }, () => new Int8Array(n).fill(-1));
    for (let i = 0; i < n; i++) best[1 << i][i] = open ? 0 : H[i];
    for (let m = 1; m < F; m++) for (let i = 0; i < n; i++) {
      const c = best[m][i]; if (c === Infinity) continue;
      for (let j = 0; j < n; j++) if (!(m >> j & 1)) { const q = m | 1 << j, v = c + D[i][j]; if (v < best[q][j] - 1e-9) { best[q][j] = v; pr[q][j] = i; } }
    }
    let m = F - 1, i = 0;
    for (let j = 1; j < n; j++) if (best[m][j] + H[j] < best[m][i] + H[i] - 1e-9) i = j;
    const o = [];
    while (i >= 0) { o.unshift(names[i]); const p = pr[m][i]; m ^= 1 << i; i = p; }
    if (open) return o;
    const load = r => { const e = measure(r, seats, S).onboard; return stops.reduce((t, s) => t + e[s.n] * s.g.length, 0); };
    const rev = o.slice().reverse();
    return load(rev) < load(o) ? rev : o;
  }

  const count = r => r.stops.reduce((t, s) => t + s.g.length, 0);
  const names = r => r.stops.map(s => s.n);
  const fullPath = (r) => nodePath([SCHOOL, ...names(r), SCHOOL], r.seats);
  function loadedEdges(r) {
    const p = nodePath([...names(r), SCHOOL], r.seats), s = new Set();
    for (let i = 1; i < p.length; i++) s.add(ekey(p[i - 1], p[i]));
    return s;
  }
  const fuelMonth = (dayKm, kmpl, S, fuel) => dayKm * S.days / kmpl * S[fuel || 'petrol'] * (S.scale || 1);
  const cost = (r, S) => fuelMonth(measure(names(r), r.seats, S).dayKm, r.kmpl, S, r.fuel);

  function overlap(a, b) {
    const A = loadedEdges(a), B = loadedEdges(b), L = s => [...s].reduce((t, k) => t + edges[k].km, 0);
    const shared = [...A].filter(k => B.has(k));
    return { shared, km: L(shared), pct: L(shared) / Math.min(L(A), L(B)) };
  }
  function union(a, b) {
    const m = new Map();
    [...a, ...b].forEach(s => m.set(s.n, (m.get(s.n) || []).concat(s.g)));
    return [...m].map(([n, g]) => ({ n, g }));
  }

  // Pickup changes are measured from the routes the school started with, so several approvals cannot add up past the limit.
  let original = {};
  function setBase(routes, S) { original = {}; memo = new WeakMap(); routes.forEach(r => { const o = measure(names(r), r.seats, S).onboard; r.stops.forEach(s => s.g.forEach(k => original[k] = o[s.n])); }); }
  // Every rule a changed route must pass. Returns the reasons it fails.
  function check(stops, seats, befores, S) {
    const m = measure(stops.map(s => s.n), seats, S), n = stops.reduce((t, s) => t + s.g.length, 0), why = [];
    const cap = Math.floor(seats * S.fill / 100 + 1e-9);
    if (n > cap) why.push({ rule: 'Seats', text: `${n} children is more than the limit of ${cap} on that van` });
    if (m.ride > S.maxRide) why.push({ rule: 'Ride time', text: `the longest ride would be ${Math.round(m.ride)} minutes against a limit of ${S.maxRide}` });
    let shift = 0, at = '';
    const was = {}; befores.forEach(r => { const o = measure(names(r), r.seats, S).onboard; r.stops.forEach(s => s.g.forEach(k => was[k] = o[s.n])); });
    stops.forEach(s => s.g.forEach(k => { const o = original[k] ?? was[k], d = m.onboard[s.n] - o; if (d > shift) { shift = d; at = s.n; } }));
    if (shift > S.maxShift) why.push({ rule: 'Pickup time', text: `children at ${at} would be picked up ${Math.round(shift)} minutes earlier against a limit of ${S.maxShift}` });
    return { ok: !why.length, why, m, n, shift };
  }
  // Cheapest stop order that passes the rules; if none does, the one that breaks fewest.
  function order(stops, seats, S, befores) {
    let best = null;
    [false, true].forEach(open => {
      const st = sequence(stops, seats, S, open).map(n => stops.find(s => s.n === n)), c = check(st, seats, befores || [], S);
      const score = c.why.length * 1e6 + (c.ok ? c.m.dayKm : c.m.ride);
      if (!best || score < best.score - 1e-6) best = { st, score };
    });
    return best.st;
  }
  function moves(befores, afters, S) {
    const out = [];
    afters.forEach(af => { const mm = measure(names(af), af.seats, S);
      befores.forEach(bf => { const o = measure(names(bf), bf.seats, S);
        bf.stops.forEach(s => { const t = af.stops.find(x => x.n === s.n); if (!t) return;
          const k = s.g.filter(i => t.g.includes(i)).length; if (k) out.push({ stop: s.n, n: k, from: bf.id, to: af.id, was: o.pickup(s.n), now: mm.pickup(s.n) }); }); }); });
    return out;
  }

  // Routes are never changed in place, so a pair's result can be reused until a rule changes.
  let memo = new WeakMap(), memoS = '';
  function pair(a, b, S) {
    const k = JSON.stringify(S); if (k !== memoS) { memo = new WeakMap(); memoS = k; }
    let m = memo.get(a); if (!m) memo.set(a, m = new WeakMap());
    if (m.has(b)) return m.get(b);
    const ov = overlap(a, b); let pick = null, fail = null;
    if (ov.pct * 100 >= S.minOverlap) { const u = union(a.stops, b.stops);
      [a, b].forEach(k => {
        const st = order(u, k.seats, S, [a, b]), c = check(st, k.seats, [a, b], S), af = { ...k, stops: st }, v = { af, c, cost: cost(af, S) };
        if (c.ok) { if (!pick || v.cost < pick.cost) pick = v; } else if (!fail || c.why.length < fail.c.why.length || (c.why.length === fail.c.why.length && k.seats > fail.af.seats)) fail = v;
      }); }
    const out = { ov, pick, fail }; m.set(b, out); return out;
  }
  function recommend(routes, S, rejected) {
    const recs = [], blocked = [], rej = new Set(rejected || []);
    const base = {}; routes.forEach(r => base[r.id] = { km: measure(names(r), r.seats, S).dayKm, cost: cost(r, S) });
    const push = (kind, key, befores, afters, extra) => {
      const kmNow = befores.reduce((t, r) => t + base[r.id].km, 0), kmNew = afters.reduce((t, r) => t + measure(names(r), r.seats, S).dayKm, 0);
      const save = befores.reduce((t, r) => t + base[r.id].cost, 0) - afters.reduce((t, r) => t + cost(r, S), 0);
      if (save < S.minSave) return false;
      recs.push(Object.assign({ kind, key, befores, afters, kmSaved: kmNow - kmNew, kmNow, kmNew, save, moves: moves(befores, afters, S), freed: befores.filter(b => !afters.some(a => a.id === b.id)).map(b => b.id) }, extra));
      return true;
    };
    for (let i = 0; i < routes.length; i++) for (let j = i + 1; j < routes.length; j++) {
      const a = routes[i], b = routes[j], p = pair(a, b, S), ov = p.ov;
      if (ov.pct * 100 < S.minOverlap) continue;
      const { pick, fail } = p;
      const key = 'merge:' + [a.id, b.id].join('+');
      if (rej.has(key)) continue;
      if (pick) push('merge', key, [a, b], [pick.af], { overlap: ov, check: pick.c });
      else blocked.push({ key, a: a.id, b: b.id, overlap: ov, why: fail.c.why, wouldSave: base[a.id].cost + base[b.id].cost - fail.cost });
    }
    // Share one bus's students between other buses that already pass nearby.
    routes.forEach(d => {
      const key = 'split:' + d.id;
      if (rej.has(key) || routes.length < 3) return;
      const cur = {}; let ok = true;
      d.stops.slice().sort((x, y) => y.g.length - x.g.length).forEach(s => {
        if (!ok) return; let best = null;
        routes.forEach(r => { if (r.id === d.id) return;
          const now = cur[r.id] || r, st = order(union(now.stops, [s]), r.seats, S, [r, d]), c = check(st, r.seats, [r, d], S);
          if (!c.ok) return;
          const add = measure(st.map(x => x.n), r.seats, S).dayKm - measure(names(now), r.seats, S).dayKm;
          if (add < 16 && (!best || add < best.add)) best = { add, r: { ...r, stops: st } }; });
        if (!best || (!cur[best.r.id] && Object.keys(cur).length > 2)) ok = false; else cur[best.r.id] = best.r;
      });
      const af = Object.values(cur);
      if (ok && af.length > 1 && af.length < 4) push('split', key, [d, ...af.map(x => routes.find(r => r.id === x.id))], af, { donor: d.id });
    });
    routes.forEach(r => {
      const key = 'order:' + r.id; if (rej.has(key)) return;
      const st = order(r.stops, r.seats, S, [r]), af = { ...r, stops: st }, c = check(st, r.seats, [r], S);
      if (names(af).join() !== names(r).join() && c.ok) push('order', key, [r], [af], { check: c });
    });
    recs.sort((x, y) => y.save - x.save); blocked.sort((x, y) => y.wouldSave - x.wouldSave);
    return { recs, blocked };
  }
  function apply(routes, afters, freed) {
    return routes.filter(r => !freed.includes(r.id)).map(r => afters.find(a => a.id === r.id) || r);
  }
  // A good compatible set: try each suggestion as the first step, then keep taking the largest saving left.
  function plan(routes, S, rejected) {
    let best = { steps: [], routes, save: 0 };
    recommend(routes, S, rejected).recs.slice(0, routes.length > 25 ? 1 : 10).forEach(f => {
      let r = apply(routes, f.afters, f.freed); const steps = [f];
      for (let i = 0; i < 40; i++) { const x = recommend(r, S, rejected).recs[0]; if (!x) break; steps.push(x); r = apply(r, x.afters, x.freed); }
      const save = steps.reduce((t, s) => t + s.save, 0);
      if (save > best.save + 1) best = { steps, routes: r, save };
    });
    return best;
  }
  const E = { SCHOOL, PLACES, STOP_MIN, edges: () => edges, ekey, build, km, mins, way, nodePath, measure, order, overlap, count, names, fullPath, fuelMonth, cost, check, union, recommend, apply, plan, setBase };
  if (typeof module !== 'undefined') module.exports = E; else root.Engine = E;
})(this);
