// Browser-side photo helpers. The photo never leaves the device except in the one request
// that makes the preview. Nothing here stores it.

export const MAX_SIDE = 1024;

// Fit (w, h) inside max x max, keeping the ratio. Never upscales.
export function fitSize(w, h, max = MAX_SIDE) {
  if (!w || !h) return { w: 0, h: 0 };
  const s = Math.min(1, max / Math.max(w, h));
  return { w: Math.round(w * s), h: Math.round(h * s) };
}

// Decode any phone photo (HEIC on iOS Safari comes through as JPEG via the file input),
// honour EXIF rotation, shrink to <= 1024px, return a JPEG data URL.
export async function fileToJpeg(file, max = MAX_SIDE) {
  if (!file || !/^image\//.test(file.type || 'image/')) throw new Error('not-image');
  let src;
  try {
    src = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    src = await new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => { URL.revokeObjectURL(url); resolve(im); };
      im.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode')); };
      im.src = url;
    });
  }
  const { w, h } = fitSize(src.width, src.height, max);
  if (!w) throw new Error('decode');
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d').drawImage(src, 0, 0, w, h);
  if (src.close) src.close();
  return c.toDataURL('image/jpeg', 0.88);
}

// Burn the "AI simulation" label into the image itself, so a saved or shared copy keeps it.
export async function stampLabel(dataUrl, label) {
  const im = await new Promise((resolve, reject) => {
    const x = new Image();
    x.onload = () => resolve(x);
    x.onerror = () => reject(new Error('decode'));
    x.src = dataUrl;
  });
  const c = document.createElement('canvas');
  c.width = im.naturalWidth;
  c.height = im.naturalHeight;
  const g = c.getContext('2d');
  g.drawImage(im, 0, 0);
  const fs = Math.max(14, Math.round(c.width * 0.028));
  g.font = `600 ${fs}px 'Plus Jakarta Sans Variable', -apple-system, Helvetica, Arial, sans-serif`;
  const pad = Math.round(fs * 0.6);
  const tw = g.measureText(label).width;
  g.fillStyle = 'rgba(10, 22, 40, 0.72)';
  g.fillRect(pad, c.height - fs - pad * 3, tw + pad * 2, fs + pad * 2);
  g.fillStyle = '#ffffff';
  g.textBaseline = 'middle';
  g.fillText(label, pad * 2, c.height - pad * 2 - fs / 2);
  return c.toDataURL('image/jpeg', 0.9);
}
