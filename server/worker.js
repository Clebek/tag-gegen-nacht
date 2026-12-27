// Tag gegen Nacht: Spielserver für zwei bis vier. Reicht Nachrichten innerhalb eines Raums weiter, kennt keine Spielregeln und speichert nichts.
// Adresse: wss://…/raum/CODE?v=FASSUNG&id=KENNUNG
// An die Browser: „KENNUNG|Nachricht“ von einem anderen im Raum, „!weg|KENNUNG“, wenn es geht, und „pong“ auf „ping“.
// Nur Seiten mit derselben Fassung treffen sich. Wer das Protokoll ändert, zählt FASSUNG in gemeinsam/verbindung.js hoch.
import { DurableObject } from 'cloudflare:workers';

const MAX = 7, CHARS = 20000, HOSTS = /^https:\/\/clebek\.github\.io$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export default {
  async fetch(req, env) {
    const u = new URL(req.url), m = u.pathname.match(/^\/raum\/([A-Z]{4})$/), v = u.searchParams.get('v') || '';
    if (u.pathname === '/') return new Response('Der Server von Tag gegen Nacht läuft.', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    if (!m || !/^\d{1,4}$/.test(v) || !/^[0-9a-f]{16}$/.test(u.searchParams.get('id') || '')) return new Response('Nicht gefunden', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket erwartet', { status: 426 });
    if (!HOSTS.test(req.headers.get('Origin') || '')) return new Response('Nicht erlaubt', { status: 403 });
    return env.RAUM.get(env.RAUM.idFromName(v + '-' + m[1])).fetch(req);
  }
};

export class Raum extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); // beantwortet „ping“, ohne dass der Raum dafür aufwacht
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  others(id) { return this.ctx.getWebSockets().filter(w => { const a = w.deserializeAttachment(); return w.readyState === 1 && a && a.id !== id; }); }
  async fetch(req) {
    const id = new URL(req.url).searchParams.get('id'), pair = new WebSocketPair(), ws = pair[1];
    if (this.others(id).length >= MAX) { ws.accept(); ws.close(4429, 'voll'); return new Response(null, { status: 101, webSocket: pair[0] }); }
    // Dieselbe Seite noch einmal, etwa nach einem Netzwechsel: die alte Leitung still ersetzen
    for (const w of this.ctx.getWebSockets(id)) { w.serializeAttachment(null); try { w.close(4409, 'ersetzt'); } catch {} }
    this.ctx.acceptWebSocket(ws, [id]); ws.serializeAttachment({ id });
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  webSocketMessage(ws, msg) {
    const a = ws.deserializeAttachment(); if (!a || typeof msg !== 'string' || msg.length > CHARS) return;
    for (const w of this.others(a.id)) try { w.send(a.id + '|' + msg); } catch {}
  }
  webSocketClose(ws) { this.gone(ws); }
  webSocketError(ws) { this.gone(ws); }
  gone(ws) {
    const a = ws.deserializeAttachment(); if (!a) return; ws.serializeAttachment(null);
    for (const w of this.others(a.id)) try { w.send('!weg|' + a.id); } catch {}
    try { ws.close(1000); } catch {}
  }
}
