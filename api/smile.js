import { parseDataUrl, gatewayToken, makePreview, MAX_IMAGE_BYTES, TEST_MODELS } from './smileCore.js';

// POST /api/smile { image: "data:image/jpeg;base64,..." } -> { ok, image, model, ms }
// Nothing about the photo is stored or logged. Only a short failure code is logged.
export const config = { maxDuration: 60 };

const isProd = () => process.env.VERCEL_ENV === 'production';

export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ ok: false, reason: 'method' });
    return;
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body || '{}'); } catch { body = {}; }
  }
  const img = parseDataUrl(body?.image);
  if (!img) { res.status(400).json({ ok: false, reason: 'bad-image' }); return; }
  if (img.bytes > MAX_IMAGE_BYTES) { res.status(413).json({ ok: false, reason: 'too-big' }); return; }

  const token = gatewayToken(req);
  if (!token) {
    console.error('smile failed reason=no-gateway-token');
    res.status(503).json({ ok: false, reason: 'unavailable' });
    return;
  }

  // Preview deployments only: ?model= picks one model, for the side-by-side model test.
  const pick = !isProd() && TEST_MODELS.includes(body?.model) ? [body.model] : undefined;
  try {
    // Preview deployments only, for diagnosis with a blank test image: { zdr: false } drops the
    // zero-data-retention requirement. Production always requires it.
    const zdr = isProd() || body?.zdr !== false;
    const out = await makePreview(img, token, { ...(pick ? { models: pick, perTryMs: 55000 } : {}), zdr });
    res.status(200).json({ ok: true, ...out });
  } catch (e) {
    if (e.reason === 'no-gap') { res.status(422).json({ ok: false, reason: 'no-gap' }); return; }
    const reason = String(e.reason || 'error').replace(/[^a-z0-9_-]/gi, '').slice(0, 60);
    console.error(`smile failed reason=${reason}`);
    res.status(502).json({ ok: false, reason });
  }
}
