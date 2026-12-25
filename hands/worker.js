// Поиск рук в отдельном потоке: картинка в очках не дёргается, пока он думает
import { FilesetResolver, HandLandmarker } from './vision_bundle.mjs';
let lm; const here = self.location.href.replace(/[^/]*$/, '');
onmessage = async ({ data: d }) => {
  if (d.start) { try { const f = await FilesetResolver.forVisionTasks(here + 'wasm', true), make = delegate => HandLandmarker.createFromOptions(f, { baseOptions: { modelAssetPath: here + 'hand_landmarker.task', delegate }, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: .6, minHandPresenceConfidence: .6, minTrackingConfidence: .5 }); lm = await make(d.start); const c = new OffscreenCanvas(64, 64); c.getContext('2d').fillRect(0, 0, 64, 64); lm.detectForVideo(c.transferToImageBitmap(), 1); postMessage({ ready: 1 }); } catch (e) { postMessage({ error: String(e?.message || e) }); } return; }
  const t = performance.now(); let hands = []; try { hands = lm.detectForVideo(d.img, d.t).landmarks; } catch (e) { console.warn(e); } d.img.close(); postMessage({ hands, ms: performance.now() - t });
};
