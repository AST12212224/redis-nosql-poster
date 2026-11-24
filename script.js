/* =========================================================
   Redis Poster — interactivity
   1. Fit-to-screen scaling      5. Data-structure explorer
   2. Detail modal on any point  6. Persistence crash simulator
   3. Count-up stats             7. Cache-aside latency demo
   4. Live Redis CLI simulator   8. Quiz, theme, fullscreen
   ========================================================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const poster = $('#poster');

/* ---------- 1. Scale the 1920x1080 poster to the window ---------- */
function fit() {
  const s = Math.min(innerWidth / 1920, innerHeight / 1080);
  poster.style.setProperty('--s', s);
}
addEventListener('resize', fit);
fit();

/* ---------- 2. Modal ---------- */
const modal = $('#modal');
function openModal(title, html) {
  $('#modalT').innerHTML = title;
  $('#modalD').innerHTML = html;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}
function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}
$('#modalX').onclick = closeModal;
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

// Any element with data-d opens a detail popup
$$('[data-d]').forEach(el => {
  el.addEventListener('click', () => {
    const card = el.closest('.card');
    const section = card ? card.querySelector('h2').childNodes[1]?.textContent.trim() : 'Redis';
    let title = el.dataset.t;
    if (!title) {                       // derive from the visible text
      const tmp = el.cloneNode(true);
      title = tmp.textContent.replace(/\s+/g, ' ').trim();
      if (title.length > 70) title = title.split(/[—–:]/)[0].trim();
    }
    openModal(title, `<p>${el.dataset.d}</p><p class="meta">Section: ${section}</p>`);
  });
});

/* ---------- 3. Count-up stats ---------- */
$$('[data-count]').forEach(el => {
  const end = +el.dataset.count, plain = el.hasAttribute('data-plain');
  const t0 = performance.now(), dur = 1600;
  const step = now => {
    const p = Math.min(1, (now - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
    el.textContent = plain ? v : v.toLocaleString('en-IN');
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});

/* ---------- 4. Redis CLI simulator ---------- */
class RErr extends Error {}
const db = new Map();          // key -> { type, val, exp }
const S = v => ({ t: 's', v: String(v) });
const I = v => ({ t: 'i', v });
const N = { t: 'n' };
const OK = { t: 'ok', v: 'OK' };
const A = arr => ({ t: 'a', v: arr });
const WRONG = 'WRONGTYPE Operation against a key holding the wrong kind of value';

function entry(k) {
  const e = db.get(k);
  if (e && e.exp && Date.now() >= e.exp) { db.delete(k); return null; }
  return e || null;
}
function need(k, type, create) {
  let e = entry(k);
  if (e && e.type !== type) throw new RErr(WRONG);
  if (!e && create) {
    const init = { string: '', list: [], set: new Set(), hash: new Map(), zset: new Map(), stream: [] };
    e = { type, val: init[type], exp: 0 };
    db.set(k, e);
  }
  return e;
}
const toInt = v => {
  if (!/^-?\d+$/.test(v)) throw new RErr('ERR value is not an integer or out of range');
  return parseInt(v, 10);
};
const toNum = v => {
  const n = Number(v);
  if (v === '' || Number.isNaN(n)) throw new RErr('ERR value is not a valid float');
  return n;
};
function slice(arr, s, e) {
  const n = arr.length; s = toInt(s); e = toInt(e);
  if (s < 0) s += n; if (e < 0) e += n;
  s = Math.max(0, s); e = Math.min(n - 1, e);
  return s > e ? [] : arr.slice(s, e + 1);
}
const zsorted = m => [...m.entries()].sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1));
const fmtScore = n => String(+n.toFixed(10));
const glob = p => new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
function haversine(a, b) {
  const R = 6372797.560856, r = x => x * Math.PI / 180;
  const dLat = r(b[1] - a[1]), dLon = r(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a[1])) * Math.cos(r(b[1])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const HELP = `Supported commands (subset of real Redis):
 Generic : PING ECHO DEL EXISTS KEYS TYPE EXPIRE TTL PERSIST DBSIZE FLUSHALL
 String  : SET [EX|PX|NX|XX] GET MSET MGET INCR DECR INCRBY DECRBY APPEND STRLEN
 List    : LPUSH RPUSH LPOP RPOP LRANGE LLEN
 Set     : SADD SREM SMEMBERS SISMEMBER SCARD SINTER SUNION
 Hash    : HSET HGET HGETALL HDEL HLEN HINCRBY
 ZSet    : ZADD ZRANGE ZREVRANGE [WITHSCORES] ZSCORE ZINCRBY ZRANK ZCARD
 Bitmap  : SETBIT GETBIT BITCOUNT     HLL : PFADD PFCOUNT
 Stream  : XADD XLEN XRANGE           Geo : GEOADD GEODIST
 Other   : MULTI EXEC DISCARD PUBLISH CLEAR HELP`;

let multi = null;              // queued commands while in MULTI

function exec(argv) {
  const cmd = argv[0].toUpperCase(), a = argv.slice(1);
  const arity = n => { if (a.length < n) throw new RErr(`ERR wrong number of arguments for '${cmd.toLowerCase()}' command`); };

  switch (cmd) {
    case 'PING': return a[0] ? S(a[0]) : { t: 'ok', v: 'PONG' };
    case 'ECHO': arity(1); return S(a[0]);
    case 'HELP': return { t: 'info', v: HELP };
    case 'DBSIZE': [...db.keys()].forEach(entry); return I(db.size);
    case 'FLUSHALL': case 'FLUSHDB': db.clear(); return OK;
    case 'DEL': arity(1); return I(a.filter(k => entry(k) && db.delete(k)).length);
    case 'EXISTS': arity(1); return I(a.filter(k => entry(k)).length);
    case 'TYPE': arity(1); { const e = entry(a[0]); return { t: 'ok', v: e ? e.type : 'none' }; }
    case 'KEYS': arity(1); { const re = glob(a[0]); return A([...db.keys()].filter(k => entry(k) && re.test(k)).sort().map(S)); }
    case 'EXPIRE': case 'PEXPIRE': arity(2); {
      const e = entry(a[0]); if (!e) return I(0);
      e.exp = Date.now() + toInt(a[1]) * (cmd === 'EXPIRE' ? 1000 : 1); return I(1);
    }
    case 'TTL': case 'PTTL': arity(1); {
      const e = entry(a[0]); if (!e) return I(-2); if (!e.exp) return I(-1);
      const ms = e.exp - Date.now(); return I(cmd === 'TTL' ? Math.ceil(ms / 1000) : ms);
    }
    case 'PERSIST': arity(1); { const e = entry(a[0]); if (!e || !e.exp) return I(0); e.exp = 0; return I(1); }

    /* strings */
    case 'SET': arity(2); {
      let exp = 0, nx = false, xx = false;
      for (let i = 2; i < a.length; i++) {
        const o = a[i].toUpperCase();
        if (o === 'EX') exp = Date.now() + toInt(a[++i] ?? 'x') * 1000;
        else if (o === 'PX') exp = Date.now() + toInt(a[++i] ?? 'x');
        else if (o === 'NX') nx = true; else if (o === 'XX') xx = true;
        else throw new RErr('ERR syntax error');
      }
      const ex = entry(a[0]);
      if ((nx && ex) || (xx && !ex)) return N;
      db.set(a[0], { type: 'string', val: a[1], exp });
      return OK;
    }
    case 'GET': arity(1); { const e = need(a[0], 'string'); return e ? S(e.val) : N; }
    case 'MSET': arity(2); for (let i = 0; i + 1 < a.length; i += 2) db.set(a[i], { type: 'string', val: a[i + 1], exp: 0 }); return OK;
    case 'MGET': arity(1); return A(a.map(k => { const e = entry(k); return e && e.type === 'string' ? S(e.val) : N; }));
    case 'INCR': case 'DECR': case 'INCRBY': case 'DECRBY': {
      arity(cmd.endsWith('BY') ? 2 : 1);
      const e = need(a[0], 'string', true);
      const by = cmd.endsWith('BY') ? toInt(a[1]) : 1;
      const cur = e.val === '' ? 0 : toInt(e.val);
      e.val = String(cur + (cmd.startsWith('DECR') ? -by : by));
      return I(+e.val);
    }
    case 'APPEND': arity(2); { const e = need(a[0], 'string', true); e.val += a[1]; return I(e.val.length); }
    case 'STRLEN': arity(1); { const e = need(a[0], 'string'); return I(e ? e.val.length : 0); }

    /* lists */
    case 'LPUSH': case 'RPUSH': arity(2); {
      const e = need(a[0], 'list', true);
      a.slice(1).forEach(v => cmd === 'LPUSH' ? e.val.unshift(v) : e.val.push(v));
      return I(e.val.length);
    }
    case 'LPOP': case 'RPOP': arity(1); {
      const e = need(a[0], 'list'); if (!e) return N;
      const v = cmd === 'LPOP' ? e.val.shift() : e.val.pop();
      if (!e.val.length) db.delete(a[0]);
      return S(v);
    }
    case 'LRANGE': arity(3); { const e = need(a[0], 'list'); return A(e ? slice(e.val, a[1], a[2]).map(S) : []); }
    case 'LLEN': arity(1); { const e = need(a[0], 'list'); return I(e ? e.val.length : 0); }

    /* sets */
    case 'SADD': arity(2); { const e = need(a[0], 'set', true); let n = 0; a.slice(1).forEach(m => { if (!e.val.has(m)) { e.val.add(m); n++; } }); return I(n); }
    case 'SREM': arity(2); { const e = need(a[0], 'set'); if (!e) return I(0); const n = a.slice(1).filter(m => e.val.delete(m)).length; if (!e.val.size) db.delete(a[0]); return I(n); }
    case 'SMEMBERS': arity(1); { const e = need(a[0], 'set'); return A(e ? [...e.val].map(S) : []); }
    case 'SISMEMBER': arity(2); { const e = need(a[0], 'set'); return I(e && e.val.has(a[1]) ? 1 : 0); }
    case 'SCARD': arity(1); { const e = need(a[0], 'set'); return I(e ? e.val.size : 0); }
    case 'SINTER': case 'SUNION': arity(1); {
      const sets = a.map(k => { const e = need(k, 'set'); return e ? e.val : new Set(); });
      let res = cmd === 'SUNION' ? new Set(sets.flatMap(s => [...s])) : [...sets[0]].filter(m => sets.every(s => s.has(m)));
      return A([...res].map(S));
    }

    /* hashes */
    case 'HSET': arity(3); {
      if ((a.length - 1) % 2) throw new RErr(`ERR wrong number of arguments for 'hset' command`);
      const e = need(a[0], 'hash', true); let n = 0;
      for (let i = 1; i < a.length; i += 2) { if (!e.val.has(a[i])) n++; e.val.set(a[i], a[i + 1]); }
      return I(n);
    }
    case 'HGET': arity(2); { const e = need(a[0], 'hash'); return e && e.val.has(a[1]) ? S(e.val.get(a[1])) : N; }
    case 'HGETALL': arity(1); { const e = need(a[0], 'hash'); return A(e ? [...e.val].flat().map(S) : []); }
    case 'HDEL': arity(2); { const e = need(a[0], 'hash'); if (!e) return I(0); const n = a.slice(1).filter(f => e.val.delete(f)).length; if (!e.val.size) db.delete(a[0]); return I(n); }
    case 'HLEN': arity(1); { const e = need(a[0], 'hash'); return I(e ? e.val.size : 0); }
    case 'HINCRBY': arity(3); { const e = need(a[0], 'hash', true); const v = toInt(e.val.get(a[1]) ?? '0') + toInt(a[2]); e.val.set(a[1], String(v)); return I(v); }

    /* sorted sets */
    case 'ZADD': arity(3); {
      if ((a.length - 1) % 2) throw new RErr('ERR syntax error');
      const e = need(a[0], 'zset', true); let n = 0;
      for (let i = 1; i < a.length; i += 2) { const sc = toNum(a[i]); if (!e.val.has(a[i + 1])) n++; e.val.set(a[i + 1], sc); }
      return I(n);
    }
    case 'ZRANGE': case 'ZREVRANGE': arity(3); {
      const e = need(a[0], 'zset'); if (!e) return A([]);
      let list = zsorted(e.val); if (cmd === 'ZREVRANGE') list.reverse();
      const ws = (a[3] || '').toUpperCase() === 'WITHSCORES';
      return A(slice(list, a[1], a[2]).flatMap(([m, s]) => ws ? [S(m), S(fmtScore(s))] : [S(m)]));
    }
    case 'ZSCORE': arity(2); { const e = need(a[0], 'zset'); return e && e.val.has(a[1]) ? S(fmtScore(e.val.get(a[1]))) : N; }
    case 'ZINCRBY': arity(3); { const e = need(a[0], 'zset', true); const v = (e.val.get(a[2]) || 0) + toNum(a[1]); e.val.set(a[2], v); return S(fmtScore(v)); }
    case 'ZRANK': arity(2); { const e = need(a[0], 'zset'); if (!e || !e.val.has(a[1])) return N; return I(zsorted(e.val).findIndex(([m]) => m === a[1])); }
    case 'ZCARD': arity(1); { const e = need(a[0], 'zset'); return I(e ? e.val.size : 0); }

    /* bitmaps (stored on a string key) */
    case 'SETBIT': arity(3); {
      const e = need(a[0], 'string', true); e.bits = e.bits || [];
      const off = toInt(a[1]), bit = toInt(a[2]);
      if (bit !== 0 && bit !== 1) throw new RErr('ERR bit is not an integer or out of range');
      const old = e.bits[off] || 0; e.bits[off] = bit; e.val = '<bitmap>'; return I(old);
    }
    case 'GETBIT': arity(2); { const e = need(a[0], 'string'); return I(e && e.bits ? (e.bits[toInt(a[1])] || 0) : 0); }
    case 'BITCOUNT': arity(1); { const e = need(a[0], 'string'); return I(e ? (e.bits ? e.bits.filter(Boolean).length : [...e.val].reduce((n, ch) => n + ch.charCodeAt(0).toString(2).split('1').length - 1, 0)) : 0); }

    /* HyperLogLog (exact set used to simulate the estimate) */
    case 'PFADD': arity(1); {
      const e = need(a[0], 'string', true); e.hll = e.hll || new Set(); e.val = '<hyperloglog>';
      const before = e.hll.size; a.slice(1).forEach(x => e.hll.add(x)); return I(e.hll.size !== before ? 1 : 0);
    }
    case 'PFCOUNT': arity(1); { const u = new Set(); a.forEach(k => { const e = need(k, 'string'); if (e && e.hll) e.hll.forEach(x => u.add(x)); }); return I(u.size); }

    /* streams */
    case 'XADD': arity(4); {
      if ((a.length - 2) % 2) throw new RErr(`ERR wrong number of arguments for 'xadd' command`);
      const e = need(a[0], 'stream', true);
      const t = Date.now(), last = e.val[e.val.length - 1];
      const seq = last && last.ms === t ? last.seq + 1 : 0;
      const id = a[1] === '*' ? `${t}-${seq}` : a[1];
      e.val.push({ id, ms: t, seq, fields: a.slice(2) });
      return S(id);
    }
    case 'XLEN': arity(1); { const e = need(a[0], 'stream'); return I(e ? e.val.length : 0); }
    case 'XRANGE': arity(3); { const e = need(a[0], 'stream'); return A(e ? e.val.map(x => A([S(x.id), A(x.fields.map(S))])) : []); }

    /* geo (stored as a sorted set, like real Redis) */
    case 'GEOADD': arity(4); {
      if ((a.length - 1) % 3) throw new RErr('ERR syntax error');
      const e = need(a[0], 'zset', true); e.geo = e.geo || new Map(); let n = 0;
      for (let i = 1; i < a.length; i += 3) {
        const lon = toNum(a[i]), lat = toNum(a[i + 1]), m = a[i + 2];
        if (Math.abs(lon) > 180 || Math.abs(lat) > 85.05112878) throw new RErr('ERR invalid longitude,latitude pair');
        if (!e.val.has(m)) n++;
        e.geo.set(m, [lon, lat]); e.val.set(m, Math.round((lat + 90) * 1e6) + Math.round((lon + 180) * 1e6) / 1e9);
      }
      return I(n);
    }
    case 'GEODIST': arity(3); {
      const e = need(a[0], 'zset'); if (!e || !e.geo) return N;
      const p = e.geo.get(a[1]), q = e.geo.get(a[2]); if (!p || !q) return N;
      const u = (a[3] || 'm').toLowerCase(), div = { m: 1, km: 1000, mi: 1609.34, ft: 0.3048 }[u];
      if (!div) throw new RErr('ERR unsupported unit provided. please use M, KM, FT, MI');
      return S((haversine(p, q) / div).toFixed(4));
    }

    case 'PUBLISH': arity(2); return I(0);
    default: throw new RErr(`ERR unknown command '${argv[0]}', with args beginning with: ${a.slice(0, 3).map(x => `'${x}'`).join(' ')}`);
  }
}

function run(line) {
  const argv = [...line.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map(m => m[1] ?? m[2] ?? m[3]);
  if (!argv.length) return null;
  const c = argv[0].toUpperCase();
  if (c === 'MULTI') { if (multi) return { t: 'e', v: 'ERR MULTI calls can not be nested' }; multi = []; return OK; }
  if (c === 'DISCARD') { if (!multi) return { t: 'e', v: 'ERR DISCARD without MULTI' }; multi = null; return OK; }
  if (c === 'EXEC') {
    if (!multi) return { t: 'e', v: 'ERR EXEC without MULTI' };
    const q = multi; multi = null;
    return A(q.map(av => { try { return exec(av); } catch (err) { return { t: 'e', v: err.message }; } }));
  }
  if (multi && c !== 'CLEAR' && c !== 'HELP') { multi.push(argv); return { t: 'ok', v: 'QUEUED' }; }
  try { return exec(argv); } catch (err) { return { t: 'e', v: err instanceof RErr ? err.message : 'ERR ' + err.message }; }
}

function fmt(r, indent = '') {
  switch (r.t) {
    case 'ok': return r.v;
    case 's': return JSON.stringify(r.v);
    case 'i': return '(integer) ' + r.v;
    case 'n': return '(nil)';
    case 'e': return '(error) ' + r.v;
    case 'info': return r.v;
    case 'a':
      if (!r.v.length) return '(empty array)';
      return r.v.map((x, i) => {
        const p = `${i + 1}) `;
        return (i ? indent : '') + p + fmt(x, indent + ' '.repeat(p.length));
      }).join('\n');
  }
}

const out = $('#termOut'), input = $('#termInput');
const esc = s => s.replace(/[&<>]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch]));
function print(cls, text) {
  const d = document.createElement('div');
  d.className = cls; d.innerHTML = text;
  out.appendChild(d); out.scrollTop = out.scrollHeight;
}
function updateKeyCount() {
  [...db.keys()].forEach(entry);
  $('#keyCount').textContent = `${db.size} key${db.size === 1 ? '' : 's'}${multi ? ' · MULTI' : ''}`;
}
const history = []; let hIdx = 0;
function submit(line) {
  line = line.trim(); if (!line) return;
  history.push(line); hIdx = history.length;
  print('c', `<span>127.0.0.1:6379&gt;</span> ${esc(line)}`);
  if (line.toUpperCase() === 'CLEAR') { out.innerHTML = ''; return; }
  const r = run(line);
  if (r) print(r.t === 'e' ? 'e' : r.t === 'info' ? 'i' : 'r', esc(fmt(r)));
  updateKeyCount();
}
$('#termForm').addEventListener('submit', e => { e.preventDefault(); submit(input.value); input.value = ''; });
input.addEventListener('keydown', e => {
  if (e.key === 'ArrowUp' && hIdx > 0) { input.value = history[--hIdx]; e.preventDefault(); }
  if (e.key === 'ArrowDown') { hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ''; e.preventDefault(); }
});

// Type a list of commands into the terminal one by one (pipe-separated)
let typing = Promise.resolve();
function typeCommands(list) {
  typing = typing.then(async () => {
    for (const c of list) {
      input.value = '';
      for (const ch of c) { input.value += ch; await new Promise(r => setTimeout(r, 18)); }
      await new Promise(r => setTimeout(r, 120));
      submit(c); input.value = '';
      await new Promise(r => setTimeout(r, 200));
    }
  });
  return typing;
}
$$('[data-q]').forEach(b => b.addEventListener('click', () => typeCommands(b.dataset.q.split('|'))));
$$('[data-run]').forEach(b => b.addEventListener('click', () => typeCommands(b.dataset.run.split('|'))));
out.addEventListener('click', () => input.focus());
print('i welcome', 'Welcome to the Redis simulator (runs in your browser).\nType HELP for commands, or click a button below / a command on the left.');
setInterval(updateKeyCount, 1000);   // reflect expiring keys

/* ---------- 5. Data-structure explorer ---------- */
const DS = {
  'String': ['The most basic type: a binary-safe sequence of bytes up to 512 MB. Holds text, numbers (with atomic INCR), serialized JSON or even images.', ['SET name Redis', 'GET name', 'INCR counter'], 'Caching HTML/JSON, counters, OTPs, feature flags'],
  'List': ['An ordered collection of strings (linked list / quicklist). Push and pop at either end in O(1); ideal for queues and stacks.', ['RPUSH queue job1 job2 job3', 'LPOP queue', 'LRANGE queue 0 -1'], 'Job queues, recent activity feeds, chat history'],
  'Set': ['An unordered collection of <b>unique</b> strings. Add/remove/check membership in O(1) and compute intersections, unions and differences.', ['SADD tags nosql fast db', 'SADD tags fast', 'SMEMBERS tags'], 'Unique visitors, tags, friends-in-common'],
  'Hash': ['A map of field → value pairs under one key — like a row/object. Memory-efficient for small objects.', ['HSET user:1 name Yuvraj city Mumbai', 'HGET user:1 city', 'HGETALL user:1'], 'User profiles, sessions, shopping carts'],
  'Sorted Set': ['Like a Set, but every member has a floating-point <b>score</b>; members are always kept ordered by score (skip-list + hash table, O(log n)).', ['ZADD scores 50 A 80 B 65 C', 'ZINCRBY scores 40 A', 'ZREVRANGE scores 0 -1 WITHSCORES'], 'Leaderboards, priority queues, time-based ranking'],
  'Bitmap': ['Not a separate type — bit operations on a String. Up to 2³² bits per key, so 1 bit per user can track huge populations in very little memory.', ['SETBIT online 7 1', 'SETBIT online 3 1', 'BITCOUNT online'], 'Daily active users, attendance, feature toggles per user'],
  'HyperLogLog': ['A probabilistic structure that estimates the number of <b>unique</b> items using at most 12 KB, with ~0.81% standard error — no matter if you add millions of items.', ['PFADD visitors u1 u2 u3 u2', 'PFCOUNT visitors'], 'Unique page views, unique search queries'],
  'Stream': ['An append-only log where every entry has a time-based ID and field-value pairs. Supports consumer groups (Redis 5+) for reliable message processing.', ['XADD orders * item pizza qty 2', 'XADD orders * item coke qty 1', 'XRANGE orders - +'], 'Event sourcing, activity logs, IoT sensor data, message queues'],
  'Geospatial': ['Stores longitude/latitude (encoded as a geohash score in a Sorted Set) and answers distance and radius queries.', ['GEOADD city 72.8777 19.0760 Mumbai 73.8567 18.5204 Pune', 'GEODIST city Mumbai Pune km'], 'Nearby drivers/restaurants, delivery tracking'],
};
$$('.dsx').forEach(b => b.addEventListener('click', () => {
  const [desc, cmds, use] = DS[b.dataset.ds];
  openModal(b.dataset.ds, `<p>${desc}</p><p><b>Used for:</b> ${use}</p><pre>${cmds.map(c => '&gt; ' + esc(c)).join('\n')}</pre><button class="mbtn" id="tryDs">&#9654; Try in live CLI</button>`);
  $('#tryDs').onclick = () => { closeModal(); typeCommands(cmds); };
}));

/* ---------- 6. Persistence crash simulator ---------- */
const rows = $$('.cells');
rows.forEach(r => { r.innerHTML = '<i></i>'.repeat(9); });
let crashing = false;
$('#crashBtn').addEventListener('click', async () => {
  if (crashing) return; crashing = true;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  rows.forEach(r => { $$('i', r).forEach(c => (c.className = '')); r.nextElementSibling.textContent = '…'; });
  // saved[i] = is write i durable at crash time?
  const rule = {
    rdb: i => i < 6,         // snapshots taken after write 3 and 6
    sec: i => i < 8,         // fsync once a second: last write still in buffer
    always: () => true,      // fsync after every write
  };
  for (let i = 0; i < 9; i++) {
    rows.forEach(r => { $$('i', r)[i].className = 'w'; });
    await wait(160);
  }
  poster.classList.add('shake'); await wait(400); poster.classList.remove('shake');
  rows.forEach(r => {
    const f = rule[r.dataset.mode]; let n = 0;
    $$('i', r).forEach((c, i) => { const ok = f(i); c.className = ok ? 'saved' : 'lost'; n += ok; });
    r.nextElementSibling.textContent = `${n}/9`;
  });
  crashing = false;
});

/* ---------- 7. Cache-aside demo ---------- */
const cache = new Map(); let hits = 0, misses = 0;
const flash = (el, cls, ms = 600) => { el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };
function cacheStats() {
  $('#cHit').textContent = hits; $('#cMiss').textContent = misses;
  $('#cRatio').textContent = (hits + misses ? Math.round(hits / (hits + misses) * 100) : 0) + '%';
}
$$('[data-u]').forEach(b => b.addEventListener('click', () => {
  const key = 'user:' + b.dataset.u, bar = $('#latBar'), log = $('#cacheLog');
  bar.style.width = '0'; bar.className = '';
  if (cache.has(key)) {
    hits++;
    const ms = (0.2 + Math.random() * 0.6).toFixed(2);
    flash($('#cnRedis'), 'on'); flash($('#ar1'), 'on');
    requestAnimationFrame(() => { bar.className = 'hit'; bar.style.width = '2%'; });
    $('#latVal').textContent = ms + ' ms';
    log.innerHTML = `<span class="hit">HIT</span> GET ${key} → served from RAM in ${ms} ms`;
  } else {
    misses++;
    const ms = 80 + Math.floor(Math.random() * 70);
    flash($('#cnRedis'), 'miss'); flash($('#ar2'), 'on', ms + 300); flash($('#cnDb'), 'on', ms + 300);
    bar.style.transition = `width ${ms * 4}ms linear`;
    requestAnimationFrame(() => { bar.style.width = (ms / 150 * 100) + '%'; });
    $('#latVal').textContent = ms + ' ms';
    log.innerHTML = `<span class="miss">MISS</span> SELECT * FROM users → ${ms} ms, then SET ${key} EX 300`;
    cache.set(key, true);
    setTimeout(() => (bar.style.transition = ''), ms * 4);
  }
  cacheStats();
}));
$('#cacheFlush').addEventListener('click', () => {
  cache.clear(); hits = misses = 0; cacheStats();
  $('#latBar').style.width = '0'; $('#latVal').textContent = '–';
  $('#cacheLog').textContent = 'Cache flushed (FLUSHALL). Next requests will MISS.';
});

/* ---------- 8. Quiz, theme, fullscreen, shortcuts ---------- */
const QUIZ = [
  ['Where does Redis primarily keep its data?', ['RAM (main memory)', 'Hard disk', 'Only SSD', 'Browser cache'], 0],
  ['Redis belongs to which NoSQL family?', ['Document', 'Key-Value', 'Graph', 'Column-family'], 1],
  ['How many hash slots does Redis Cluster use?', ['1,024', '4,096', '16,384', '65,536'], 2],
  ['Which persistence method logs every write command?', ['RDB', 'AOF', 'Snapshot', 'Binlog'], 1],
  ['Best Redis data structure for a game leaderboard?', ['List', 'Set', 'Sorted Set', 'String'], 2],
  ['Which component provides automatic failover without sharding?', ['Pub/Sub', 'Sentinel', 'Lua', 'HyperLogLog'], 1],
];
function quiz() {
  const pick = [...QUIZ].sort(() => Math.random() - 0.5).slice(0, 3);
  let score = 0, answered = 0;
  openModal('&#129504; Quick Redis Quiz', pick.map(([q, opts], qi) =>
    `<div class="q"><p>${qi + 1}. ${q}</p><div class="opts">${opts.map((o, oi) => `<button data-qi="${qi}" data-oi="${oi}">${o}</button>`).join('')}</div></div>`
  ).join('') + '<div class="score" id="qScore"></div><button class="mbtn" id="qAgain">&#8635; New questions</button>');
  $$('.opts button').forEach(b => b.addEventListener('click', () => {
    const qi = +b.dataset.qi, right = pick[qi][2];
    $$(`.opts button[data-qi="${qi}"]`).forEach(x => { x.disabled = true; if (+x.dataset.oi === right) x.classList.add('ok'); });
    if (+b.dataset.oi === right) score++; else b.classList.add('bad');
    if (++answered === 3) $('#qScore').textContent = `Score: ${score} / 3 ${score === 3 ? '🎉 Redis expert!' : ''}`;
  }));
  $('#qAgain').onclick = quiz;
}
$('#quizBtn').onclick = quiz;

function toggleTheme() {
  const h = document.documentElement;
  h.dataset.theme = h.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('redis-poster-theme', h.dataset.theme); } catch (e) {}
}
try { const t = localStorage.getItem('redis-poster-theme'); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
$('#themeBtn').onclick = toggleTheme;

function toggleFs() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
  else document.exitFullscreen?.();
}
$('#fsBtn').onclick = toggleFs;

/* ---------- 9. Pre-filled demo state (looks complete when static / printed to PDF) ---------- */
const params = new URLSearchParams(location.search);
if (params.get('theme')) document.documentElement.dataset.theme = params.get('theme');
['SET college SPIT', 'INCR visits', 'HSET student:67 name Aadesh sem 1', 'HGET student:67 name',
 'ZADD lb 90 Aadesh 85 Rudresh 95 Yuvraj', 'ZREVRANGE lb 0 -1 WITHSCORES'].forEach(submit);
history.length = 0; hIdx = 0;
rows.forEach(r => {           // show crash simulator result
  const f = { rdb: i => i < 6, sec: i => i < 8, always: () => true }[r.dataset.mode]; let n = 0;
  $$('i', r).forEach((c, i) => { const ok = f(i); c.className = ok ? 'saved' : 'lost'; n += ok; });
  r.nextElementSibling.textContent = `${n}/9`;
});
cache.set('user:101', true); hits = 1; misses = 1; cacheStats();   // one MISS then one HIT
$('#latBar').className = 'hit'; $('#latBar').style.width = '2%'; $('#latVal').textContent = '0.42 ms';
$('#cacheLog').innerHTML = '<span class="miss">MISS</span> GET user:101 → MySQL 112 ms, then SET user:101 EX 300<br><span class="hit">HIT</span>&nbsp; GET user:101 → served from RAM in 0.42 ms';
// make sure count-up numbers show their final value when printing
addEventListener('beforeprint', () => $$('[data-count]').forEach(el => {
  el.textContent = el.hasAttribute('data-plain') ? el.dataset.count : (+el.dataset.count).toLocaleString('en-IN');
}));

addEventListener('keydown', e => {
  if (e.key === 'Escape') return closeModal();
  if (e.target === input || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === 'f') toggleFs();
  else if (k === 't') toggleTheme();
  else if (k === 'q') quiz();
  else if (k === '/') { e.preventDefault(); input.focus(); }
});
