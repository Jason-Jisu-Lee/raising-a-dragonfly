import { createApp, setFrame, bakeScene, Z, rampFrom, buildPalette, registerPalette, keyLight,
  shapeFn, shapeEllipse, shapeOp, formRound, paintSurface } from '../../fangface/engine/pixelcore.js';

const W = 18, H = 28, MID = 9, TOP = 4, LOW = 27;
setFrame(W, H);
const SHELL = rampFrom([0x2a1206, 0x6a3008, 0xb35400, 0xff8000, 0xffb35c, 0xffe0b0], 12);
const GOLD = rampFrom([0x3e3018, 0x8f7642, 0xc9a45c, 0xe3c88a], 5);
registerPalette('icon', buildPalette({ ramps: [SHELL, GOLD], colors: [0x000000] }));

const half = (y) => { const t = (y + .5 - TOP) / (LOW - TOP); return t < 0 || t > 1 ? 0 : 6.6 * Math.sin(Math.PI * Math.pow(t, .72)) + (t < .12 ? 1 : 0) };
const body = shapeFn(0, TOP, W, LOW - TOP + 1, (x, y) => Math.abs(x + .5 - MID) <= half(y) ? 1 : 0);
const rings = (F) => Math.floor(F.v) % 4 === 3 ? -2 : 0;
const pads = (F) => Math.floor(F.v) % 3 === 2 ? -1 : 0;

const scene = (app) => ({
  camera: { x: 0, y: 0 },
  enter() {
    const baked = bakeScene({ seed: 5, view: [W, H], size: [W, H], layers: [{ name: 'play', z: Z.ACTOR, parallax: 1 }], stages: [
      { name: 'body', paint(ctx) {
        const pb = ctx.layers.play;
        paintSurface(pb, body, formRound({ of: 'sphere', box: [2, TOP, 14, LOW - TOP + 1], bands: 5, light: [-0.6, -0.8], tilt: [1, 0.45, -0.1, -0.6, -1] }), { ramp: SHELL, body: 7, pattern: rings }, { z: Z.ACTOR });
        const pad = shapeOp(shapeEllipse(7.4, 15, 4.2, 7.5), body, 'and');
        paintSurface(pb, pad, formRound({ of: 'sphere', box: [pad.x, pad.y, pad.w, pad.h], bands: 4, light: [-0.6, -0.8], tilt: [0.8, 0.3, -0.2, -0.5] }), { ramp: SHELL, body: 9, pattern: pads }, { z: Z.ACTOR - 0.05 });
        const stalk = shapeFn(8, 0, 2, TOP + 1, () => 1);
        paintSurface(pb, stalk, formRound({ of: 'cylinder', box: [8, 0, 2, TOP + 1] }), { ramp: GOLD, body: 2 }, { z: Z.ACTOR + 0.02 });
      } },
    ] });
    app.renderer.setEnvironment({
      palette: 'icon', sky: { top: [0, 0, 0], bottom: [0, 0, 0] },
      ambient: { near: [0.05, 0.04, 0.035], far: [0.05, 0.04, 0.035] },
      ...keyLight({ azimuth: 135, elevation: 40, intensity: 1.4 }),
      bloom: { halo: 0 }, lights: { dither: 0 },
    });
    app.renderer.preloadPalette('icon');
    app.setLayers(baked.layers);
  },
  render() {},
  inspect: () => ({}),
  boxes: () => [{ name: 'chrysalis', x: 2, y: 0, w: 14, h: 28 }],
});

const app = await createApp({ canvas: document.getElementById('view'), width: W, height: H, seed: 5, scenes: { main: scene }, initial: 'main' });
app.start();
