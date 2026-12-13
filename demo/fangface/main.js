import { createApp, setFrame, bakeScene, Z, rampFrom, buildPalette, registerPalette, keyLight,
  shapeFn, shapeEllipse, shapeCurve, shapeOp, formRound, formRelief, paintSurface } from './engine/pixelcore.js';

const W = 32, H = 32;
setFrame(W, H);
const P = new URLSearchParams(globalThis.location?.search ?? '');
const JAWS = [
  [[[10.5, 20.5], [11.8, 24.5], [13.4, 28], [13.5, 30.5]], 6.5, 2],
  [[[10, 20.5], [10.9, 24.5], [12.7, 28.2], [13.3, 30.6]], 7.8, 2.2],
  [[[10.5, 20.5], [11.9, 24.8], [13.3, 28.6], [13.6, 31.4]], 6.2, 1],
][(+(P.get('v') ?? 1)) - 1];
const EYE = rampFrom([0x1f3640, 0x2e4c57, 0x5690a5, 0x7fd4f2, 0xa5e1f6, 0xcfe6e4], 14);
const FACE = rampFrom([0x2a2a24, 0x8f7642, 0xc9a45c, 0xe3c88a, 0xf4e6b8], 7);
const GOLD = rampFrom([0x3e3018, 0x8f7642, 0xc9a45c, 0xe3c88a, 0xf4e6b8], 7);
const RED = rampFrom([0x5a1a14, 0xc2442c, 0xe8866a], 4);
registerPalette('icon', buildPalette({ ramps: [EYE, FACE, GOLD, RED], colors: [0x000000] }));

const tilted = (cx, cy, rx, ry, a) => shapeFn(Math.floor(cx - ry - 1), Math.floor(cy - ry - 1), Math.ceil(ry * 2 + 3), Math.ceil(ry * 2 + 3), (x, y) => {
  const px = x + .5 - cx, py = y + .5 - cy, c = Math.cos(a), s = Math.sin(a), u = (px * c + py * s) / rx, v = (py * c - px * s) / ry
  return u * u + v * v <= 1 ? 1 : 0
});
const facets = (F) => { const u = Math.floor(F.u), v = Math.floor(F.v); return v % 2 === 0 && (u + (v >> 1)) % 2 === 0 ? -1 : 0 };
const bands = (F) => { const v = Math.floor(F.v); return v === 3 || v === 7 ? -3 : 0 };

const scene = (app) => ({
  camera: { x: 0, y: 0 },
  enter() {
    const baked = bakeScene({ seed: 7, view: [W, H], size: [W, H], layers: [{ name: 'play', z: Z.ACTOR, parallax: 1 }], stages: [
      { name: 'jaws', paint(ctx) {
        const pb = ctx.layers.play;
        for (const sg of [1, -1]) {
          const X = (x) => sg > 0 ? x : W - x;
          const pts = JAWS[0].map(([x, y]) => [X(x), y]);
          const jaw = shapeCurve(pts, { width: (t) => JAWS[1] - (JAWS[1] - JAWS[2]) * t });
          paintSurface(pb, jaw, formRelief({ shape: jaw, round: 2, seed: 3 }), { ramp: GOLD, body: 3, light: { gloss: 0.4 } }, { z: Z.ACTOR });
          const tip = shapeOp(jaw, shapeFn(0, 27, W, 6, () => 1), 'and');
          paintSurface(pb, tip, formRelief({ shape: tip, round: 1, seed: 4 }), { ramp: RED, body: 2, light: { gloss: 0.4 } }, { z: Z.ACTOR - 0.01 });
        }
      } },
      { name: 'face', paint(ctx) {
        const pb = ctx.layers.play, f = shapeEllipse(16, 16, 4.6, 6.2);
        paintSurface(pb, f, formRound({ of: 'cylinder', box: [f.x, f.y, f.w, f.h] }), { ramp: FACE, body: 4, pattern: bands }, { z: Z.ACTOR - 0.09 });
      } },
      { name: 'eyes', paint(ctx) {
        const pb = ctx.layers.play;
        for (const sg of [1, -1]) {
          const cx = sg > 0 ? 9.4 : W - 9.4, e = tilted(cx, 10.5, 7.6, 10, sg * 0.45);
          paintSurface(pb, e, formRound({ of: 'sphere', box: [Math.round(cx - 7.6), 1, 16, 20], bands: 5, light: [-0.6, -0.8], tilt: [0.95, 0.55, 0.15, -0.35, -0.75] }), { ramp: EYE, body: 6, pattern: facets }, { z: Z.ACTOR - 0.03 });
          const pupil = shapeEllipse(cx + sg * 2.6, 13, 1.5, 1.5), glint = shapeEllipse(cx - 3, 5.5, 1.7, 1.2);
          paintSurface(pb, glint, formRound({ of: 'sphere', box: [glint.x, glint.y, glint.w, glint.h] }), { ramp: EYE, body: 13, light: { unlit: true } }, { z: Z.ACTOR - 0.12 });
          paintSurface(pb, pupil, formRound({ of: 'sphere', box: [pupil.x, pupil.y, pupil.w, pupil.h] }), { ramp: EYE, body: 0, light: { unlit: true } }, { z: Z.ACTOR - 0.12 });
        }
        const seam = shapeFn(15, 0, 2, 7, () => 1);
        paintSurface(pb, shapeOp(seam, shapeOp(tilted(9.4, 10.5, 7.6, 10, .45), tilted(W - 9.4, 10.5, 7.6, 10, -.45), 'or'), 'and'), formRound({ of: 'cylinder', box: [15, 0, 2, 7] }), { ramp: EYE, body: 1, light: { unlit: true } }, { z: Z.ACTOR - 0.06 });
      } },
    ] });
    app.renderer.setEnvironment({
      palette: 'icon', sky: { top: [0, 0, 0], bottom: [0, 0, 0] },
      ambient: { near: [0.1, 0.11, 0.13], far: [0.1, 0.11, 0.13] },
      ...keyLight({ azimuth: 135, elevation: 18, intensity: 1.75 }),
      bloom: { halo: 0 }, lights: { dither: 0 },
    });
    app.renderer.preloadPalette('icon');
    app.setLayers(baked.layers);
  },
  render() {},
  inspect: () => ({}),
  boxes: () => [{ name: 'face', x: 4, y: 0, w: 24, h: 32 }],
});

const app = await createApp({ canvas: document.getElementById('view'), width: W, height: H, seed: 7, scenes: { main: scene }, initial: 'main' });
app.start();
