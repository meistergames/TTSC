// Live rooms for multiplayer games (quiz): Supabase Realtime "broadcast" over a plain WebSocket (Phoenix protocol, no library).
// Messages only pass through; nothing is stored. Demo mode uses a BroadcastChannel, so tabs of one browser can play together.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

// room(name, onMsg(event, payload), {demo, token, onUp}) → { send(event, payload), close() }
// onUp(true|false) tells when the connection is (re)joined or lost; after a reconnect the game should resend its state.
export function room(name, onMsg, { demo = false, token = null, onUp = () => {} } = {}) {
  if (demo || !SUPABASE_URL) {
    const bc = 'BroadcastChannel' in self ? new BroadcastChannel('ttsc-rt-' + name) : null;
    if (bc) bc.onmessage = e => onMsg(e.data.ev, e.data.p);
    setTimeout(() => onUp(true), 0);
    return { send: (ev, p) => bc?.postMessage({ ev, p }), close: () => bc?.close() };
  }
  const topic = 'realtime:' + name;
  let ws = null, ref = 0, joinRef = null, beat = null, closed = false, up = false, retry = 0;
  const queue = [];
  const raw = m => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); };
  const setUp = v => { if (up !== v) { up = v; onUp(v); } };
  function connect() {
    if (closed) return;
    ws = new WebSocket(SUPABASE_URL.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(SUPABASE_KEY) + '&vsn=1.0.0');
    ws.onopen = () => {
      joinRef = String(++ref);
      const payload = { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } };
      if (token) payload.access_token = token;
      raw({ topic, event: 'phx_join', payload, ref: joinRef, join_ref: joinRef });
      beat = setInterval(() => raw({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++ref) }), 25000);
    };
    ws.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (m.topic !== topic) return;
      if (m.event === 'phx_reply' && m.ref === joinRef) {
        if (m.payload?.status === 'ok') { retry = 0; setUp(true); while (queue.length) send(...queue.shift()); }
        return;
      }
      if (m.event === 'broadcast' && m.payload) onMsg(m.payload.event, m.payload.payload);
      if (m.event === 'phx_error' || m.event === 'phx_close') ws.close();
    };
    ws.onclose = () => { clearInterval(beat); setUp(false); if (!closed) setTimeout(connect, Math.min(8000, 800 * 2 ** retry++)); };
    ws.onerror = () => { try { ws.close(); } catch (x) { /* ignore */ } };
  }
  function send(ev, p) {
    if (!up) { if (queue.length < 50) queue.push([ev, p]); return; }
    raw({ topic, event: 'broadcast', payload: { type: 'broadcast', event: ev, payload: p }, ref: String(++ref), join_ref: joinRef });
  }
  connect();
  return { send, close() { closed = true; try { raw({ topic, event: 'phx_leave', payload: {}, ref: String(++ref), join_ref: joinRef }); ws?.close(); } catch (x) { /* ignore */ } clearInterval(beat); } };
}
