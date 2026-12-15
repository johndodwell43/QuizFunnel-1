// On-device face finding, used only to guide the camera ("move closer") and to crop far-away
// photos. Runs in the browser: no frame or photo leaves the device for this.
// The detector (MediaPipe) loads only when the camera opens or a photo is added. If it can't
// load, everything still works, just without the guidance.

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite';

// frac = face width / frame width. null = no face found.
export function distanceHint(frac) {
  if (frac == null) return 'none';
  if (frac < 0.38) return 'closer';
  if (frac > 0.8) return 'back';
  return 'good';
}

// For a photo taken from far away: the box to keep (face plus a margin, leaning down toward
// the mouth). Returns null when the face already fills enough of the photo.
export function cropBox(face, W, H) {
  if (!face || !W || !H || face.width / W >= 0.4) return null;
  const w = Math.min(W, face.width * 2.2);
  const h = Math.min(H, face.height * 2.4);
  const cx = face.x + face.width / 2;
  const cy = face.y + face.height / 2;
  const x = Math.max(0, Math.min(W - w, cx - w / 2));
  const y = Math.max(0, Math.min(H - h, cy - h * 0.45));
  return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) };
}

const cache = {};
function load(mode) {
  if (!cache[mode]) {
    cache[mode] = (async () => {
      const { FaceDetector, FilesetResolver } = await import('@mediapipe/tasks-vision');
      const files = await FilesetResolver.forVisionTasks(WASM);
      return FaceDetector.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL }, runningMode: mode });
    })();
    cache[mode].catch(() => { delete cache[mode]; });
  }
  return cache[mode];
}

const biggest = (res) => {
  const boxes = (res?.detections || []).map((d) => d.boundingBox).filter(Boolean);
  if (!boxes.length) return null;
  const b = boxes.reduce((a, c) => (c.width > a.width ? c : a));
  return { x: b.originX, y: b.originY, width: b.width, height: b.height };
};

// Live camera: resolves to a function(video) -> face box or null.
export async function videoFaceFinder() {
  const det = await load('VIDEO');
  return (video) => biggest(det.detectForVideo(video, performance.now()));
}

// One photo: face box or null. Gives up quietly after `ms` so a slow network never stalls the flow.
export function findFaceInImage(src, ms = 4000) {
  const job = load('IMAGE').then((det) => biggest(det.detect(src))).catch(() => null);
  return Promise.race([job, new Promise((r) => setTimeout(() => r(null), ms))]);
}
