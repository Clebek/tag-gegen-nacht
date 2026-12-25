/* Verbindung zweier Browser ohne eigenen Server und ohne Konto.
   1. Beide Seiten finden sich über öffentliche MQTT-Vermittler, unter einem Thema, das aus dem Code der Partie berechnet ist.
   2. Sie tauschen Schlüssel aus (ECDH). Alles Weitere über die Vermittler ist verschlüsselt.
   3. Das Spiel läuft zuerst über den Vermittler und wechselt auf eine direkte Verbindung (WebRTC), sobald sie steht.
      Klappt die direkte Verbindung nicht, etwa in manchen Mobilfunknetzen, bleibt es beim Vermittler.
   Nach außen sieht es aus wie die Fähigkeit „room“ von claude.ai: Jeder zeigt den anderen ein kleines Objekt (presence), das letzte gilt.
   Deshalb brauchen Nachrichten keine Garantie. Wiederholt wird jede Sekunde. */
const LEITUNG = (() => {
  const Q = new URLSearchParams(location.search), local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  // Nur beim Testen auf dem eigenen Rechner: andere Vermittler (?mqtt=ws://…) oder keine direkte Verbindung (?direkt=0)
  const BROKERS = local && Q.get('mqtt') ? Q.get('mqtt').split(',') : ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
  const DIRECT = typeof RTCPeerConnection === 'function' && !(local && Q.get('direkt') === '0');
  const ICE = { iceServers: local && Q.get('mqtt') ? [] : [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] };
  const GONE = 8000, SILENT = 4000, FAST = 33, SLOW = 200, NAME = 'tag-gegen-nacht-name';
  const enc = new TextEncoder(), dec = new TextDecoder(), now = () => performance.now();
  const hex = a => Array.from(new Uint8Array(a), b => b.toString(16).padStart(2, '0')).join('');
  const b64 = a => { let s = ''; for (const b of new Uint8Array(a)) s += String.fromCharCode(b); return btoa(s); }, unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const myId = hex(crypto.getRandomValues(new Uint8Array(8))), names = new Map();
  let myName = ''; try { myName = localStorage.getItem(NAME) || ''; } catch {}
  let conn = [], onLine = [], active = null, wasOn = true, seq = 0, runs = 0;   // Zähler gelten über alle Partien, damit nach erneutem Beitritt nichts als veraltet gilt
  const online = () => !active || active.reachable();
  function lineCheck() { const on = online(); if (on !== wasOn) { wasOn = on; for (const f of onLine) f(on); } }

  /* Eigenes Schlüsselpaar, gilt solange die Seite offen ist */
  const pair = crypto.subtle ? crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']) : Promise.reject(new Error('kein crypto.subtle'));
  const pub = pair.then(async k => b64(await crypto.subtle.exportKey('raw', k.publicKey))); pair.catch(() => {}); pub.catch(() => {});
  const shared = async other => crypto.subtle.deriveKey({ name: 'ECDH', public: await crypto.subtle.importKey('raw', unb64(other), { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, (await pair).privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  async function seal(key, o) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(o)))), a = new Uint8Array(12 + c.length); a.set(iv); a.set(c, 12); return b64(a); }
  async function unseal(key, s) { const a = unb64(s); return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: a.subarray(0, 12) }, key, a.subarray(12)))); }

  async function join(name) {
    const pubKey = await pub, topic = 'tag-gegen-nacht/1/' + hex(await crypto.subtle.digest('SHA-256', enc.encode('tgn:' + name))).slice(0, 32);
    let pres = {}, links = new Map(), subs = [], open = true, dirty = false, timer = 0, listT = 0, list = [], lastHello = -1e9;
    const self = () => ({ peer: myId, by: myId, isMe: true, sameTab: true, kind: 'viewer', presence: pres });
    const peers = () => [self(), ...list];
    const tell = () => { if (listT) return; listT = setTimeout(() => { listT = 0; if (open) for (const f of [...subs]) f({ peers: peers() }); }, 0); };
    function refresh() { const t = now(); list = [...links.values()].filter(l => l.shown && t - l.heard < GONE).map(l => l.view); tell(); }
    const usable = c => c.client.connected && c.subbed;
    const room = {
      name, peers, reachable: () => conn.some(usable) || [...links.values()].some(l => l.dc && l.dc.readyState === 'open'),
      onPeers(f) { subs.push(f); tell(); return () => { subs = subs.filter(q => q !== f); }; },
      async presence(p) { const n = { ...pres }; for (const k in p) if (p[k] === null) delete n[k]; else if (p[k] !== undefined) n[k] = p[k]; pres = JSON.parse(JSON.stringify(n)); dirty = true; flush(); },
      async leave() { if (!open) return; bye(); open = false; clearInterval(beat); clearTimeout(timer); clearTimeout(listT); subs = []; for (const l of links.values()) drop(l); links.clear(); if (active === room) active = null; const old = conn; conn = []; setTimeout(() => old.forEach(c => c.client.end(true)), 300); lineCheck(); },
      get way() { return [...links.values()].filter(l => l.shown && now() - l.heard < GONE).map(l => direct(l) ? 'direkt' : 'vermittelt').join() || 'allein'; }
    };
    if (active) await active.leave(); active = room;

    /* ---------- Vermittler ---------- */
    conn = BROKERS.map(url => {
      const c = { client: mqtt.connect(url, { clientId: 'tgn' + hex(crypto.getRandomValues(new Uint8Array(8))), reconnectPeriod: 2500, connectTimeout: 9000, keepalive: 30, clean: true, queueQoSZero: false, protocolVersion: 4 }), subbed: false };
      c.client.on('connect', () => c.client.subscribe(topic, { qos: 0 }, (e, g) => { if (e || !open || (g && g[0] && g[0].qos > 2)) return; c.subbed = true; lineCheck(); hello([c]); }));
      c.client.on('close', () => { c.subbed = false; lineCheck(); }); c.client.on('error', e => console.warn('Vermittler', url, e.message));
      c.client.on('message', (t, m) => { if (open && m.length < 60000) heardBroker(c, m).catch(() => {}); });
      return c;
    });
    const publish = (c, o) => { if (usable(c)) c.client.publish(topic, JSON.stringify(o), { qos: 0 }); };
    const hello = (to = conn) => { if (to === conn) lastHello = now(); for (const c of to) publish(c, { i: myId, k: pubKey }); };
    async function heardBroker(c, m) {
      const o = JSON.parse(dec.decode(m)); if (!o || typeof o.i !== 'string' || !/^[0-9a-f]{16}$/.test(o.i) || o.i === myId) return;
      let l = links.get(o.i);
      if (typeof o.k === 'string' && !l) {
        if (links.size > 7) return; l = { id: o.i, key: shared(o.k), seen: -1, shown: false, heard: -1e9, view: null, via: null, pc: null, dc: null, sess: 0, dcHeard: 0, tries: 0, next: 0, sent: 0 }; links.set(o.i, l); l.key.catch(() => links.delete(o.i)); hello();
      }
      if (!l) return; if (!l.via || !usable(l.via)) l.via = c;
      if (o.t !== myId || typeof o.d !== 'string') return; const d = await unseal(await l.key, o.d); if (!open || !links.has(l.id)) return;
      if (d.s !== undefined && d.s > l.seen) l.via = c; got(l, d);
      if (d.off) offered(l, d.off, d.n); if (d.ans) answered(l, d.ans, d.n);
    }
    async function mail(l, o, all) { const d = await seal(await l.key, o), m = { i: myId, t: l.id, d }; if (!open) return; const ok = l.via && usable(l.via); for (const c of all || !ok ? conn : [l.via]) publish(c, m); }

    /* ---------- Nachrichten, gleich auf welchem Weg ---------- */
    function got(l, d) {
      if (d.bye) { l.shown = false; l.heard = -1e9; drop(l); refresh(); return; }
      if (!Number.isFinite(d.s) || !d.p || typeof d.p !== 'object' || d.s <= l.seen) return;
      const back = !l.shown || now() - l.heard > GONE; l.seen = d.s; l.heard = now(); l.shown = true;
      if (typeof d.m === 'string') names.set(l.id, d.m.slice(0, 24)); l.view = { peer: l.id, by: l.id, isMe: false, sameTab: false, kind: 'viewer', presence: d.p }; if (back) { l.next = 0; dirty = true; flush(); } refresh();
    }
    const direct = l => !!l.dc && l.dc.readyState === 'open' && now() - l.dcHeard < SILENT;
    function flush() {
      if (timer || !open) return; const t = now(), wait = [...links.values()].map(l => (direct(l) ? FAST : SLOW) - (t - l.sent)), w = wait.length ? Math.max(0, Math.min(...wait)) : 0;
      timer = setTimeout(() => { timer = 0; push(false); }, w);
    }
    function push(all) {
      const t = now(); let left = false; if (!open || (!dirty && !all)) return; const s = ++seq, o = { s, p: pres, m: myName }, j = JSON.stringify(o);
      for (const l of links.values()) {
        if (!all && t - l.sent < (direct(l) ? FAST : SLOW) - 4) { left = true; continue; } l.sent = t;
        const up = l.dc && l.dc.readyState === 'open'; if (up && l.dc.bufferedAmount < 48000) try { l.dc.send(j); } catch {} if (!direct(l)) mail(l, o).catch(() => {});
      }
      dirty = left; if (left) flush();
    }
    function bye() { const o = { bye: 1 }; for (const l of links.values()) { if (l.dc && l.dc.readyState === 'open') try { l.dc.send('{"bye":1}'); } catch {} mail(l, o, true).catch(() => {}); } }

    /* ---------- Direkte Verbindung. Wer die kleinere Kennung hat, bietet an ---------- */
    function drop(l) { const p = l.pc; l.pc = l.dc = null; if (p) { p.onconnectionstatechange = p.ondatachannel = null; try { p.close(); } catch {} } }
    function wire(l, dc) { l.dc = dc; dc.onopen = () => { if (l.dc !== dc) return; l.dcHeard = now(); l.tries = 0; dirty = true; flush(); lineCheck(); }; dc.onmessage = e => { if (l.dc !== dc || typeof e.data !== 'string' || e.data.length > 60000) return; l.dcHeard = now(); try { got(l, JSON.parse(e.data)); } catch {} }; dc.onclose = () => { if (l.dc === dc) { l.dc = null; lineCheck(); } }; }
    const gathered = pc => new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); const t = setTimeout(r, 2500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); });
    async function offer(l) {
      l.tries++; l.next = now() + Math.min(60000, 8000 * l.tries); drop(l); const n = l.sess = ++runs, pc = l.pc = new RTCPeerConnection(ICE); wire(l, pc.createDataChannel('spiel', { ordered: false, maxRetransmits: 0 }));
      await pc.setLocalDescription(await pc.createOffer()); await gathered(pc); if (l.pc === pc) await mail(l, { off: pc.localDescription.sdp, n }, true);
    }
    async function offered(l, sdp, n) {
      if (!DIRECT || !(n > l.sess) || myId < l.id) return; l.sess = n; drop(l); const pc = l.pc = new RTCPeerConnection(ICE); pc.ondatachannel = e => wire(l, e.channel);
      try { await pc.setRemoteDescription({ type: 'offer', sdp }); await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc); if (l.pc === pc) await mail(l, { ans: pc.localDescription.sdp, n }, true); } catch (e) { console.warn('Direkte Verbindung', e.message); }
    }
    async function answered(l, sdp, n) { if (n !== l.sess || n === l.done || !l.pc) return; l.done = n;   // kommt über mehrere Vermittler, zählt einmal
      try { await l.pc.setRemoteDescription({ type: 'answer', sdp }); } catch (e) { console.warn('Direkte Verbindung', e.message); } }

    const beat = setInterval(() => {
      const t = now(), near = [...links.values()].some(l => l.shown && t - l.heard < GONE); if (t - lastHello > (near ? 10000 : 2000)) hello();
      push(true); refresh(); for (const [id, l] of links) { if (l.heard > 0 && t - l.heard > 120000) { drop(l); links.delete(id); continue; } if (DIRECT && myId < l.id && l.shown && t - l.heard < GONE && !direct(l) && t > l.next) offer(l).catch(e => console.warn('Direkte Verbindung', e.message)); }
    }, 1000);
    room.bye = bye; lineCheck(); return room;
  }
  addEventListener('pagehide', e => { if (active && !e.persisted) active.bye(); });

  /* Vorraum: nur dieses Gerät. Fremde Partien werden nicht aufgelistet, man findet sich allein über den Code */
  const lobby = { peers: () => [{ peer: myId, by: myId, isMe: true, sameTab: true, kind: 'viewer', presence: {} }], onPeers() { return () => {}; }, onConnection(f) { onLine.push(f); setTimeout(() => f(online()), 0); return () => { onLine = onLine.filter(q => q !== f); }; }, async presence() {}, join };
  return {
    async use(what) { if (what === 'user') return { profiles: async ids => Object.fromEntries(ids.map(i => [i, { name: names.get(i) || '' }])) }; if (what !== 'room' || !crypto.subtle || typeof mqtt === 'undefined' || typeof WebSocket === 'undefined') return null; await pub; return lobby; },
    get name() { return myName; }, set name(v) { myName = String(v).trim().slice(0, 24); try { localStorage.setItem(NAME, myName); } catch {} }, get way() { return active ? active.way : ''; }
  };
})();
