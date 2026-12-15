// Smile preview: fills the visitor's missing tooth/teeth in their own photo.
// PRIVACY: the photo lives only in this request's memory. It is never written to disk, a
// database, a log or analytics. The image is sent to the model through Vercel AI Gateway
// and the result is returned straight to the browser.

export const GATEWAY = 'https://ai-gateway.vercel.sh/v1';

// Order = what we try. The first is the pick from the realism/speed test (docs/smile-preview-model-test.md);
// the second is the fallback when the first errors or times out.
export const MODELS = ['google/gemini-3.1-flash-image', 'google/gemini-2.5-flash-image'];
export const TEST_MODELS = [
  'google/gemini-3.1-flash-image',
  'google/gemini-2.5-flash-image',
  'google/gemini-3-pro-image',
  'openai/gpt-image-2',
  'bfl/flux-kontext-pro'
];

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // the browser sends ~1024px JPEG, well under this

export const NO_GAP = 'NO_GAP';
export const PROMPT = [
  'Edit this photo of a real person showing their teeth. Only change the teeth.',
  'The photo may be a smile (front teeth) or an open mouth showing the back teeth (premolars and molars).',
  'Wherever a tooth is missing (a gap, dark space or bare gum where a tooth should be), front or back, add a natural-looking replacement tooth.',
  'Each added tooth must be the right kind for its position (incisor, canine, premolar or molar) and match the neighbouring natural teeth exactly:',
  'the same shade and colour (do NOT whiten), the same translucency, size, shape, wear and slight irregularity, and the same gum line.',
  'Keep every existing tooth exactly as it is. Do not straighten, whiten or "perfect" the teeth.',
  'Keep the face, lips, tongue, skin, hair, lighting, background, framing and image size identical.',
  'The result must look like an untouched phone photo of the same person.',
  `If you cannot see any missing tooth, or no teeth are visible, do not return an image: reply with only the text ${NO_GAP}.`
].join(' ');

export function parseDataUrl(dataUrl) {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
  if (!m) return null;
  const bytes = Math.floor((m[2].length * 3) / 4);
  return { mime: m[1], b64: m[2], bytes };
}

export function gatewayToken(req, env = process.env) {
  return env.AI_GATEWAY_API_KEY || env.VERCEL_OIDC_TOKEN || req?.headers?.['x-vercel-oidc-token'] || '';
}

// The gateway's own short error code (e.g. no_zdr_providers_available). Never any request content.
async function failReason(r) {
  let type = '';
  try {
    const j = await r.json();
    type = String(j?.error?.type || j?.type || j?.error?.code || '').replace(/[^a-z0-9_]/gi, '').slice(0, 40);
  } catch { /* not JSON */ }
  return `http-${r.status}${type ? '-' + type : ''}`;
}

async function viaChat(model, img, token, signal, fetchImpl, zdr = true) {
  const r = await fetchImpl(`${GATEWAY}/chat/completions`, {
    method: 'POST',
    signal,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      model,
      modalities: ['text', 'image'],
      stream: false,
      // Zero data retention: the gateway only routes to a provider that keeps nothing.
      // If none is available the request fails (the page says "busy") rather than run without it.
      ...(zdr ? { providerOptions: { gateway: { zeroDataRetention: true } } } : {}),
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: PROMPT },
            { type: 'image_url', image_url: { url: `data:${img.mime};base64,${img.b64}` } }
          ]
        }
      ]
    })
  });
  if (!r.ok) throw Object.assign(new Error('gateway'), { reason: await failReason(r) });
  const j = await r.json();
  const url = j?.choices?.[0]?.message?.images?.[0]?.image_url?.url;
  if (!url && String(j?.choices?.[0]?.message?.content || '').includes(NO_GAP)) {
    throw Object.assign(new Error('no gap'), { reason: 'no-gap' });
  }
  if (!url || !url.startsWith('data:image/')) throw Object.assign(new Error('no image'), { reason: 'no-image' });
  return url;
}

async function viaEdits(model, img, token, signal, fetchImpl) {
  const form = new FormData();
  form.append('model', model);
  form.append('prompt', PROMPT);
  form.append('providerOptions', JSON.stringify({ gateway: { zeroDataRetention: true } }));
  form.append('image', new Blob([Buffer.from(img.b64, 'base64')], { type: img.mime }), 'photo.jpg');
  const r = await fetchImpl(`${GATEWAY}/images/edits`, {
    method: 'POST',
    signal,
    headers: { authorization: `Bearer ${token}` },
    body: form
  });
  if (!r.ok) throw Object.assign(new Error('gateway'), { reason: await failReason(r) });
  const j = await r.json();
  const b64 = j?.data?.[0]?.b64_json;
  if (b64) return `data:image/png;base64,${b64}`;
  const url = j?.data?.[0]?.url;
  if (url && url.startsWith('data:image/')) return url;
  throw Object.assign(new Error('no image'), { reason: 'no-image' });
}

export function callModel(model, img, token, { signal, fetchImpl = fetch, zdr = true } = {}) {
  return model.startsWith('google/') ? viaChat(model, img, token, signal, fetchImpl, zdr) : viaEdits(model, img, token, signal, fetchImpl);
}

// Try each model with its own time limit. Returns { image, model, ms } or throws with a short reason.
export async function makePreview(img, token, { models = MODELS, perTryMs = 28000, fetchImpl = fetch, zdr = true } = {}) {
  let last = 'failed';
  for (const model of models) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), perTryMs);
    const t0 = Date.now();
    try {
      const image = await callModel(model, img, token, { signal: ctrl.signal, fetchImpl, zdr });
      return { image, model, ms: Date.now() - t0 };
    } catch (e) {
      if (e.reason === 'no-gap') throw e; // a clear answer, not a failure: don't ask another model
      last = ctrl.signal.aborted ? 'timeout' : e.reason || 'error';
    } finally {
      clearTimeout(timer);
    }
  }
  throw Object.assign(new Error('preview failed'), { reason: last });
}
