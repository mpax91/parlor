// Parlor cross-device sync. Bind a KV namespace to this Pages project as PARLOR_SYNC.
// POST { code, data: { key: { v: string|null, t: ms } } } -> merged { data } (newest write per key wins)
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export async function onRequestPost({ request, env }) {
  if (!env.PARLOR_SYNC) return json({ error: 'Sync storage is not set up (bind KV as PARLOR_SYNC)' }, 503);
  const len = +(request.headers.get('content-length') || 0);
  if (len > 8_000_000) return json({ error: 'Too large' }, 413);
  let body; try { body = await request.json(); } catch { return json({ error: 'Bad JSON' }, 400); }
  const code = String(body.code || '');
  if (!/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) return json({ error: 'Bad code' }, 400);
  const key = 'u:' + code;
  const cur = JSON.parse((await env.PARLOR_SYNC.get(key)) || '{}');
  let dirty = false;
  for (const [k, o] of Object.entries(body.data || {})) {
    if (!o || typeof o.t !== 'number' || k.length > 120) continue;
    if (!cur[k] || o.t > cur[k].t) { cur[k] = { v: o.v == null ? null : String(o.v), t: o.t }; dirty = true; }
  }
  if (dirty) await env.PARLOR_SYNC.put(key, JSON.stringify(cur));
  return json({ data: cur });
}
export const onRequest = () => json({ error: 'Use POST' }, 405);
