// Calls /api/smile with retries. Returns { image } or throws Error(reason).
// reason: 'offline' | 'too-big' | 'bad-image' | 'no-gap' | 'busy' (after retries).
export async function requestPreview(image, { fetchImpl = fetch, tries = 2, timeoutMs = 60000, wait = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  let last = 'busy';
  for (let i = 0; i < tries; i++) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const r = await fetchImpl('/api/smile', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ image }),
        signal: ctrl?.signal
      });
      let j = {};
      try { j = await r.json(); } catch { /* not JSON */ }
      if (r.ok && j.ok && typeof j.image === 'string') return { image: j.image };
      if (r.status === 400 || r.status === 413 || r.status === 422) throw Object.assign(new Error(j.reason || 'bad-image'), { final: true });
      last = 'busy';
    } catch (e) {
      if (e.final) throw e;
      last = typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'busy';
    } finally {
      if (timer) clearTimeout(timer);
    }
    if (i < tries - 1) await wait(1200 * (i + 1));
  }
  throw new Error(last);
}
