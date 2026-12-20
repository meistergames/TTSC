// Edge function "notify": called by database triggers (supabase/push.sql) and the daily reminder.
// Works out who should get what (logic.js) and sends Web Push messages to their phones.
import webpush from 'npm:web-push@3.6.7';
import { plan, parseTicker } from './logic.js';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
webpush.setVapidDetails(Deno.env.get('VAPID_SUBJECT') || 'mailto:info@ttscbuchen.de', Deno.env.get('VAPID_PUBLIC')!, Deno.env.get('VAPID_PRIVATE')!);

const db = async (path: string, init: RequestInit = {}) => {
  const r = await fetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', ...(init.headers || {}) } });
  if (!r.ok) throw new Error(`${path}: ${r.status} ${await r.text()}`);
  return r.status === 204 ? null : r.json();
};

Deno.serve(async (req) => {
  if (req.headers.get('x-hook-secret') !== Deno.env.get('HOOK_SECRET')) return new Response('forbidden', { status: 403 });
  let { type, rows = [] } = await req.json();
  // live: the database sends the TTSC matches running now; read each fussball.de ticker, store score and phase,
  // put in the result at the final whistle (that starts the rating / prediction push), notify the newest goal
  if (type === 'live') {
    const goals: unknown[] = []; let updated = 0;
    for (const e of rows) {
      let j = null;
      try {
        const t = await (await fetch(`https://www.fussball.de/ajax.liveticker/-/spiel/${e.fb_id}`, { headers: { 'User-Agent': 'Mozilla/5.0 (TTSC Buchen team app; info@ttscbuchen.de)' } })).text();
        j = t.trim() ? JSON.parse(t) : null;
      } catch (_) { continue; }
      const live = parseTicker(j, !!e.home);
      if (!live || live.phase === 'pre') continue;
      const old = e.live || {}, { at: _a, ...oldCore } = old;
      const patch: Record<string, unknown> = {};
      if (JSON.stringify(oldCore) !== JSON.stringify(live)) patch.live = { ...live, at: new Date().toISOString() };
      if (live.final && e.result_us == null) { patch.result_us = live.us; patch.result_them = live.them; }
      if (!Object.keys(patch).length) continue;
      await db(`events?id=eq.${e.id}`, { method: 'PATCH', body: JSON.stringify(patch), headers: { Prefer: 'return=minimal' } });
      updated++;
      if (live.goals.length > (old.goals || []).length) goals.push({ event: e, goal: live.goals[live.goals.length - 1] });
    }
    console.log('live', rows.length, 'matches,', updated, 'updated,', goals.length, 'goal pushes');
    if (!goals.length) return Response.json({ updated });
    type = 'goal'; rows = goals;
  }
  // stories past their 24 hours: delete the photos from storage, then the rows (views, reactions, reports go with them)
  if (type === 'storyclean') {
    const old = await db(`stories?select=id,path&expires_at=lte.${new Date().toISOString()}`);
    if (old.length) {
      const r = await fetch(`${URL_}/storage/v1/object/stories`, { method: 'DELETE', headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: old.map((x: { path: string }) => x.path) }) });
      if (r.ok) await db(`stories?id=in.(${old.map((x: { id: string }) => x.id).join(',')})`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
      console.log('storyclean', old.length, 'expired,', r.ok ? 'deleted' : 'storage error ' + r.status);
    }
    return Response.json({ cleaned: old.length });
  }
  // a report: add the author's name of the story
  if (type === 'story_reports' && rows.length) {
    const st = await db(`stories?select=id,name&id=in.(${rows.map((r: { story_id: string }) => r.story_id).join(',')})`);
    rows = rows.map((r: { story_id: string }) => ({ ...r, author: st.find((x: { id: string }) => x.id === r.story_id)?.name || '' }));
  }
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });
  const profiles = await db('profiles?select=id,name,role,plays,lang');
  const extra = type === 'reminders'
    ? { events: await db(`events?select=id,type,title,opponent,home,date,time&date=gt.${today}`), rsvps: await db('rsvps?select=event_id,player_id'), today }
    : type === 'rate' && rows[0]?.id ? { raters: (await db(`match_ratings?select=rater_id&event_id=eq.${rows[0].id}`)).map((r: { rater_id: string }) => r.rater_id),
        tips: await db(`predictions?select=user_id,us,them,joker&event_id=eq.${rows[0].id}`) }
    : type === 'tipremind' ? { tips: await db(`predictions?select=user_id,event_id&event_id=in.(${rows.map((e: { id: string }) => e.id).join(',')})`) }
    : {};
  const messages = plan({ type, rows, profiles, ...extra });
  if (!messages.length) return Response.json({ sent: 0 });

  const ids = [...new Set(messages.map(m => m.to))];
  const subs: { endpoint: string; user_id: string; p256dh: string; auth: string }[] = await db(`push_subs?select=*&user_id=in.(${ids.join(',')})`);
  let sent = 0, gone = 0;
  await Promise.all(messages.flatMap(m => subs.filter(s => s.user_id === m.to).map(async s => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        JSON.stringify({ title: m.title, body: m.body, url: m.url, tag: m.tag }), { TTL: 60 * 60 * 24, urgency: 'normal' });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) { gone++; await db(`push_subs?endpoint=eq.${encodeURIComponent(s.endpoint)}`, { method: 'DELETE' }); }
      else console.error('push failed', code, String(e));
    }
  })));
  return Response.json({ sent, gone });
});
