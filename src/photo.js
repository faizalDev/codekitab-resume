// Turns a photo from the phone or computer into a small passport-shaped JPEG, on the device.
// Redrawing it also removes the location and camera details stored inside phone photos.
import { PHOTO, jpegSize } from '../shared/model.js';

const { w: W, h: H } = PHOTO;

// Resolves to a data URL, or null when the student closes the dialog
export async function cropPhoto(file, dlg, closeButton) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height)); // phone photos are far larger than needed
  const img = document.createElement('canvas');
  img.width = Math.max(1, Math.round(bmp.width * k)); img.height = Math.max(1, Math.round(bmp.height * k));
  const ic = img.getContext('2d');
  ic.fillStyle = '#fff'; ic.fillRect(0, 0, img.width, img.height); // see-through PNGs get a white background
  ic.imageSmoothingQuality = 'high';
  ic.drawImage(bmp, 0, 0, img.width, img.height);
  bmp.close();

  dlg.innerHTML = `${closeButton}<h2 id="dlg-t">Position your photo</h2>
    <p class="lead">Drag the photo so your face is in the middle.</p>
    <canvas id="crop" width="${W}" height="${H}" tabindex="0" role="img" aria-label="Your photo. Drag it, or use the arrow keys to move it"></canvas>
    <label class="zoomer">Zoom <input type="range" id="crop-zoom" min="1" max="4" step="0.02" value="1"></label>
    <button type="button" class="btn btn-go wide-btn" id="crop-ok">Use this photo</button>`;
  const cv = dlg.querySelector('#crop'), c = cv.getContext('2d'), zoom = dlg.querySelector('#crop-zoom');
  const base = Math.max(W / img.width, H / img.height);
  let s = base, x = (W - img.width * s) / 2, y = (H - img.height * s) * 0.2; // faces are usually near the top
  const draw = () => {
    x = Math.min(0, Math.max(W - img.width * s, x)); y = Math.min(0, Math.max(H - img.height * s, y));
    c.imageSmoothingQuality = 'high';
    c.drawImage(img, x, y, img.width * s, img.height * s);
  };
  draw();
  zoom.oninput = () => { // keep the middle of the frame where it is
    const n = base * zoom.value, r = n / s;
    x = W / 2 - (W / 2 - x) * r; y = H / 2 - (H / 2 - y) * r; s = n; draw();
  };
  let from = null; // {id, x, y} of the finger or mouse button being dragged
  cv.onpointerdown = (e) => { if (from) return; from = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch { /* already lifted */ } };
  cv.onpointermove = (e) => {
    if (from?.id !== e.pointerId) return;
    const f = W / cv.clientWidth;
    x += (e.clientX - from.x) * f; y += (e.clientY - from.y) * f; from.x = e.clientX; from.y = e.clientY; draw();
  };
  cv.onpointerup = cv.onpointercancel = (e) => { if (from?.id === e.pointerId) from = null; };
  cv.onkeydown = (e) => {
    const d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
    if (d) { e.preventDefault(); x += d[0]; y += d[1]; draw(); }
  };
  if (!dlg.open) dlg.showModal();
  return new Promise((resolve, reject) => {
    let out = null;
    dlg.querySelector('#crop-ok').onclick = () => {
      out = cv.toDataURL('image/jpeg', 0.88);
      if (!jpegSize(out)) { reject(new Error('photo could not be saved')); return; }
      dlg.close();
    };
    dlg.addEventListener('close', () => resolve(out), { once: true });
  });
}
