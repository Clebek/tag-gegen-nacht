/* Verbindung der Mitspieler über den eigenen Spielserver bei Cloudflare (server/worker.js), ohne Konto.
   Je Code gibt es dort einen Raum. Was eine Seite schickt, reicht der Server an die andere weiter.
   Nach außen sieht es aus wie die Fähigkeit „room“ von claude.ai: Jeder zeigt den anderen ein kleines Objekt (presence), das letzte gilt.
   Deshalb wird bei stockender Leitung nichts aufgestaut, sondern nur der neueste Stand geschickt, und jede Sekunde wiederholt. */
const LEITUNG = (() => {
  const Q = new URLSearchParams(location.search), local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  // Nur beim Testen auf dem eigenen Rechner: anderer Server (?server=ws://…)
  const SERVER = local && Q.get('server') || 'wss://tag-gegen-nacht-server.farbschlacht-insel.workers.dev', FASSUNG = 2;
  const GONE = 8000, PACE = 100, PING = 5000, DEAD = 6000, OPENING = 9000, FULL = 16000, NAME = 'tag-gegen-nacht-name', now = () => performance.now();
  const myId = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join(''), names = new Map();
  let myName = ''; try { myName = localStorage.getItem(NAME) || ''; } catch {}
  let onLine = [], active = null, wasOn = true;
  const online = () => !active || active.reachable();
  function lineCheck() { const on = online(); if (on !== wasOn) { wasOn = on; for (const f of onLine) f(on); } }

  async function join(name) {
    const code = name.replace(/^tgn-/, '').toUpperCase(), url = `${SERVER}/raum/${code}?v=${FASSUNG}&id=${myId}`;
    let ws = null, open = true, pres = {}, others = new Map(), subs = [], dirty = false, timer = 0, retry = 0, listT = 0, list = [], sent = -1e9, began = 0, pinged = 0, asked = 0, tries = 0;   // asked: seit wann eine Antwort aussteht
    const up = () => !!ws && ws.readyState === 1;
    const self = () => ({ peer: myId, by: myId, isMe: true, sameTab: true, kind: 'viewer', presence: pres }), peers = () => [self(), ...list];
    const tell = () => { if (listT) return; listT = setTimeout(() => { listT = 0; if (open) for (const f of [...subs]) f({ peers: peers() }); }, 0); };
    function refresh() { const t = now(); for (const [id, o] of others) if (t - o.heard > GONE) others.delete(id); list = [...others.values()].map(o => o.view); tell(); }
    const room = {
      name, peers, reachable: up, get tries() { return tries; },
      onPeers(f) { subs.push(f); tell(); return () => { subs = subs.filter(q => q !== f); }; },
      async presence(p) { const n = { ...pres }; for (const k in p) if (p[k] === null) delete n[k]; else if (p[k] !== undefined) n[k] = p[k]; pres = JSON.parse(JSON.stringify(n)); dirty = true; flush(); },
      async leave() { if (!open) return; open = false; clearInterval(beat); clearTimeout(timer); clearTimeout(retry); clearTimeout(listT); subs = []; others.clear(); if (active === room) active = null; hangUp(); lineCheck(); },
      hangUp, wake
    };
    if (active) await active.leave(); active = room;

    function dial() {
      clearTimeout(retry); if (!open) return; hangUp(); began = now(); asked = 0; let c;
      try { c = ws = new WebSocket(url); } catch (e) { console.warn('Spielserver', e.message); return again(); }
      c.onopen = () => { if (ws !== c) return; tries = 0; pinged = now(); lineCheck(); push(); };
      c.onmessage = e => { if (ws === c) { asked = 0; heard(e.data); } };
      c.onclose = e => { if (ws !== c) return; ws = null; if (e.code === 4429) tries = 5; lineCheck(); again(); };   // 4429: Raum voll
    }
    function again() { if (!open) return; tries++; clearTimeout(retry); retry = setTimeout(dial, Math.min(8000, 400 * 2 ** Math.min(tries - 1, 5)) * (.8 + Math.random() * .4)); }
    function hangUp() { const c = ws; ws = null; if (c) try { c.close(1000); } catch {} }
    function ping() { if (!up()) return; pinged = now(); if (!asked) asked = pinged; ws.send('ping'); }
    function wake() { if (!open) return; if (!ws) dial(); else { asked = 0; ping(); } }   // Seite wieder sichtbar oder Netz wieder da

    function heard(s) {
      if (typeof s !== 'string' || s === 'pong') return; const i = s.indexOf('|'), id = s.slice(0, i);
      if (id === '!weg') { if (others.delete(s.slice(i + 1))) refresh(); return; }
      if (!/^[0-9a-f]{16}$/.test(id)) return; let d; try { d = JSON.parse(s.slice(i + 1)); } catch { return; } if (!d || !d.p || typeof d.p !== 'object') return;
      const fresh = !others.has(id); if (typeof d.m === 'string') names.set(id, d.m.slice(0, 24));
      others.set(id, { heard: now(), view: { peer: id, by: id, isMe: false, sameTab: false, kind: 'viewer', presence: d.p } }); refresh(); if (fresh) push();   // Neue kennen meinen Stand noch nicht
    }
    function push() { if (!up()) return; if (ws.bufferedAmount > FULL) { dirty = true; return; } sent = now(); dirty = false; ws.send(JSON.stringify({ p: pres, m: myName })); }
    function flush() { if (timer || !open || !up() || !others.size) return; timer = setTimeout(() => { timer = 0; if (dirty) push(); }, Math.max(0, PACE - (now() - sent))); }

    const beat = setInterval(() => {
      const t = now(); refresh(); if (ws && ws.readyState === 0 && t - began > OPENING || up() && asked && t - asked > DEAD) { hangUp(); lineCheck(); again(); return; }
      if (up()) { if (others.size && t - sent > 900) push(); if (t - pinged > PING) ping(); }
    }, 1000);
    dial(); lineCheck(); return room;
  }
  addEventListener('pagehide', () => { if (active) active.hangUp(); });
  addEventListener('pageshow', e => { if (e.persisted && active) active.wake(); });
  addEventListener('online', () => { if (active) active.wake(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && active) active.wake(); });

  /* Vorraum: nur dieses Gerät. Fremde Partien werden nicht aufgelistet, man findet sich allein über den Code */
  const lobby = { peers: () => [{ peer: myId, by: myId, isMe: true, sameTab: true, kind: 'viewer', presence: {} }], onPeers() { return () => {}; }, onConnection(f) { onLine.push(f); setTimeout(() => f(online()), 0); return () => { onLine = onLine.filter(q => q !== f); }; }, async presence() {}, join };
  return {
    async use(what) { if (what === 'user') return { profiles: async ids => Object.fromEntries(ids.map(i => [i, { name: names.get(i) || '' }])) }; return what === 'room' && typeof WebSocket !== 'undefined' ? lobby : null; },
    get name() { return myName; }, set name(v) { myName = String(v).trim().slice(0, 24); try { localStorage.setItem(NAME, myName); } catch {} }, get stuck() { return !!active && active.tries > 3; }
  };
})();
