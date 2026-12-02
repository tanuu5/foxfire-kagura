// ※ Clawd は Anthropic の Claude Code のマスコットで、このファイルはその非公式の二次創作（ファンによる描き起こしを箱で組み直したもの）です。
//   Clawd のデザインと、このファイル・clawdActors.js は MIT License の対象外です（LICENSE の「例外」を参照）。
//   Clawd is the mascot of Anthropic's Claude Code. This file is an unofficial fan rendition and is not covered by the MIT License (see LICENSE).
// Clawd（ドット絵の四角いカニ）の 3D モデル。箱だけで組む。単位は元の SVG（150 × 110）の 1 = 1。
// 原点は胴体の中心、+Y が上、+Z が正面（目のある面）。胴体 86 × 66、奥行き 60（見た目 1）。
// 見た目 2（look.js の LOOK = 2、URL の ?look=2）では、形を下の DIMS2 にする（胴 86 × 64.5、奥行き 32、脚は 1 列 4 本）。
//
//   const c = new ClawdModel();            // { mini: true } で道中の小さな子分（表情なし・後ろの脚なし）
//   scene.add(c.root);
//   c.setPose('float');  c.setFace({ eyes: 'happy', brows: 'normal' });
//   c.update(dt, { vx })                   // 毎フレーム。vx（ドット/コマ）で横歩き
//
// 会話の立ち絵（Portraits）とボス（actors.js）から、GirlModel と同じ口（setPose / setFace / setTalking / setDim / setFlash / update / dispose）で使う。
// 腕は肩（胴体に埋まった内側の端）を軸に回す。中心で回すと胴体から腕が浮いて見える（clawd-mascot スキルの「関節がすべて」）。
// SVG と違って +Y が上なので、腕を上げる向きは「左腕は rotation.z がマイナス、右腕はプラス」。
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon, setFlash, outlineMaterial } from './toon.js';
import { LOOK } from './look.js';

export const CLAWD_COLOR = 0xc67d5f;
const EYE_COLOR = 0x141414;
const OUTLINE = 0x3a1810;

// 寸法（見た目 1）：元の SVG の座標から（X = svgX − 75、Y = 41 − svgY）
const DIMS1 = {
  BODY: { w: 86, h: 66, d: 60 },
  EYE: { s: 13, x: 19, y: 12.5 },             // 目：13 × 13、中心は (±19, 12.5)
  ARM: { w: 24, h: 22, d: 22, x: 39, y: -5 },   // 肩（回す軸）は胴体の中の x = ±39
  LEG: { w: 11, h: 28, d: 11, y: -41, xs: [-37.5, -16.5, 16.5, 37.5], zs: [16, -16] }, // 上の 6 は胴体に埋める（上げても隙間が出ない）
  BROW: { w: 14, h: 3.2, dy: 11, dyUp: 14 },  // 眉：目の中心（EYE.y）から上へ dy（up のときは dyUp）
  // 見た目 1 のボスは、目を胴の高さのまん中（y = 0）に置いている（EYE.y が効くのは、子分の目と眉だけ）
  eyeAtY: false,
  closed: null,
};

// 寸法（見た目 2）：公式の Clawd の絵（Claude デスクトップアプリのインストール画面の動画、ゲーム Clawd Quest）をできるだけ集めて
// 寸法を推し量った、非公式の描き起こし（3D キャラの拠点の「公式Clawd」の spec.py。単位はマス）に合わせる。
//   胴：幅 8・高さ 6・奥行き 3。腕：胴の横へ 2・高さ 2（胴の高さのまん中）・奥行き 2。
//   脚：幅 1・長さ 2・奥行き 1、胴の 0・2・5・7 マス目に、奥行きのまん中で 1 列 4 本（見た目 1 は前後 2 列の 8 本）。
//   目：1 × 1、上から 2 段目、左右から 2 マス目。閉じた目は幅 1.5・高さ 0.5（目の下の段にそろえ、胴のまん中の側へ伸びる）。
// この作品での大きさは変えない：胴の幅 86 を 8 マスにする（1 マス = 10.75。高さは 66 → 64.5、奥行きは 60 → 32.25 で細くなる）
const U = 86 / 8;
const DIMS2 = {
  BODY: { w: 8 * U, h: 6 * U, d: 3 * U },
  EYE: { s: U, x: 2.5 * U, y: 1.5 * U },
  ARM: { w: 2.5 * U, h: 2 * U, d: 2 * U, x: 3.5 * U, y: 0 },   // 軸は胴の側面から 0.5 マス内側（上げても付け根にすき間が出ない）
  LEG: { w: U, h: 2 * U + 6, d: U, y: -4 * U + 3, xs: [-3.5 * U, -1.5 * U, 1.5 * U, 3.5 * U], zs: [0] }, // 上の 6 は胴に埋める
  // 眉は胴の上の縁（3 マス）からはみ出さない高さに（考え中は目ごと 3 上を見るので、そのときでも収まるように）
  BROW: { w: 1.2 * U, h: 0.3 * U, dy: 0.85 * U, dyUp: 0.95 * U },
  eyeAtY: true,
  closed: { w: 1.5 * U, h: 0.5 * U },
};

// 目の形（5 × 5 のドット。上の行から）。1 ドット = 13 / 5
const EYES = {
  open: ['#####', '#####', '#####', '#####', '#####'],
  half: ['.....', '.....', '#####', '#####', '#####'],
  closed: ['.....', '.....', '.....', '#####', '.....'],
  happy: ['.....', '..#..', '.#.#.', '#...#', '.....'],
  dizzyL: ['#....', '.##..', '...#.', '.##..', '#....'],   // ＞
  dizzyR: ['....#', '..##.', '.#...', '..##.', '....#'],   // ＜
};

const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

/** 輪郭線用：頂点をつなげて法線をならす（箱の角で線が割れないように）。 */
function hull(geo) {
  const g = geo.clone();
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  const m = mergeVertices(g, 1e-3);
  m.computeVertexNormals();
  g.dispose();
  return m;
}

function pixels(rows, size, depth) {
  const p = size / rows.length;
  const parts = [];
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '#') parts.push(box(p, p, depth, (i - 2) * p, (2 - j) * p, 0));
  }));
  const g = mergeGeometries(parts);
  parts.forEach((x) => x.dispose());
  return g;
}

// 形は全員で使い回す（寸法ごとに作るのは 1 回だけ）
const CACHE = new Map();
function shapes(D) {
  if (CACHE.has(D)) return CACHE.get(D);
  const { BODY, EYE, ARM, LEG, BROW } = D;
  const body = box(BODY.w, BODY.h, BODY.d);
  const arm = (s) => box(ARM.w, ARM.h, ARM.d, s * ARM.w / 2, 0, 0);
  const legs = (idx, rows) => mergeGeometries(idx.flatMap((k) => rows.map((z) => box(LEG.w, LEG.h, LEG.d, LEG.xs[k], LEG.y, z))));
  const G = {
    body, bodyHull: hull(body),
    armL: arm(-1), armR: arm(1),
    legsA: legs([0, 2], LEG.zs), legsB: legs([1, 3], LEG.zs),
    legsAmini: legs([0, 2], [0]), legsBmini: legs([1, 3], [0]),
    eyes: Object.fromEntries(Object.entries(EYES).map(([k, rows]) => [k, pixels(rows, EYE.s, 2)])),
    eyePair: mergeGeometries([box(EYE.s, EYE.s, 2, -EYE.x, EYE.y, 0), box(EYE.s, EYE.s, 2, EYE.x, EYE.y, 0)]),
    brow: box(BROW.w, BROW.h, 2),
  };
  if (D.closed) {
    // 閉じた目（見た目 2）：目の下の段にそろえ、胴のまん中の側へ伸ばす（左の目は +x、右の目は -x へ）
    const inward = (D.closed.w - EYE.s) / 2, dy = -(EYE.s - D.closed.h) / 2;
    G.closedL = box(D.closed.w, D.closed.h, 2, inward, dy, 0);
    G.closedR = box(D.closed.w, D.closed.h, 2, -inward, dy, 0);
  }
  G.armLHull = hull(G.armL); G.armRHull = hull(G.armR);
  for (const k of ['legsA', 'legsB', 'legsAmini', 'legsBmini']) G[k + 'Hull'] = hull(G[k]);
  CACHE.set(D, G);
  return G;
}

const raise = (o, k, dt) => o + (k - o) * (1 - Math.exp(-dt * 12));

export class ClawdModel {
  /** o.look：見た目の版（1 / 2。省略時は look.js の LOOK＝URL の ?look=）。 */
  constructor({ mini = false, outline = 0.6, color = CLAWD_COLOR, look = LOOK } = {}) {
    const D = (this.D = look === 2 ? DIMS2 : DIMS1);
    const { BODY, EYE, ARM } = D;
    const S = shapes(D);
    this.mini = mini;
    this.base = new THREE.Color(color);
    this.mat = toon(color, { shared: false, rim: 0.32, rimColor: 0xffe2c8 });
    this.eyeMat = new THREE.MeshBasicMaterial({ color: EYE_COLOR });
    const lineMat = outlineMaterial(OUTLINE, outline);
    const mesh = (geo, hullGeo, parent, name) => {
      const m = new THREE.Mesh(geo, this.mat);
      m.name = name;
      parent.add(m);
      if (hullGeo && outline > 0) {
        const o = new THREE.Mesh(hullGeo, lineMat);
        o.name = name + '-outline';
        o.raycast = () => {};
        m.add(o);
      }
      return m;
    };

    this.root = new THREE.Group();
    this.root.name = mini ? 'clawd-mini' : 'clawd';
    this.bodyG = new THREE.Group();      // 体ごと跳ねる・傾く（SVG の crabAll）
    this.root.add(this.bodyG);
    mesh(S.body, S.bodyHull, this.bodyG, 'body');
    // 腕：肩の位置に軸の group を置き、腕は外へ伸ばす
    this.armL = new THREE.Group(); this.armL.position.set(-ARM.x, ARM.y, 0);
    this.armR = new THREE.Group(); this.armR.position.set(ARM.x, ARM.y, 0);
    this.bodyG.add(this.armL, this.armR);
    mesh(S.armL, S.armLHull, this.armL, 'armL');
    mesh(S.armR, S.armRHull, this.armR, 'armR');
    // 脚：互い違いの 2 組（A：外側左と内側右、B：内側左と外側右）
    this.legsA = mesh(mini ? S.legsAmini : S.legsA, mini ? S.legsAminiHull : S.legsAHull, this.bodyG, 'legsA');
    this.legsB = mesh(mini ? S.legsBmini : S.legsB, mini ? S.legsBminiHull : S.legsBHull, this.bodyG, 'legsB');
    // 目：正面の面から少しだけ出す（面と重ねるとちらつく）
    const zf = BODY.d / 2 + 0.6;
    this.eyes = new THREE.Group();
    this.eyes.position.z = zf;
    this.bodyG.add(this.eyes);
    if (mini) {
      const e = new THREE.Mesh(S.eyePair, this.eyeMat);
      e.name = 'eyes';
      this.eyes.add(e);
      this.eyeL = this.eyeR = null;
    } else {
      // 表情ごとの形を持っておき、見せるものだけを出す
      this.eyeL = this.makeEye(S, -EYE.x, 'L');
      this.eyeR = this.makeEye(S, EYE.x, 'R');
      this.browL = new THREE.Mesh(S.brow, this.eyeMat); this.browL.position.set(-EYE.x, EYE.y + D.BROW.dy, 0);
      this.browR = new THREE.Mesh(S.brow, this.eyeMat); this.browR.position.set(EYE.x, EYE.y + D.BROW.dy, 0);
      this.browL.visible = this.browR.visible = false;
      this.eyes.add(this.browL, this.browR);
    }

    this.t = Math.random() * 10;
    this.pose = 'float';
    this.talking = false;
    this.face = { eyes: 'open', brows: 'normal' };
    this.blinkT = 2 + Math.random() * 2;
    this.blinking = 0;
    this.walk = 0;       // 横歩きの進み（脚を交互に上げる）
    this.upL = 0; this.upR = 0;
    this.lookY = 0;
  }

  makeEye(S, x, side) {
    const g = new THREE.Group();
    g.position.x = x;
    g.userData.shapes = {};
    for (const [k, geo0] of Object.entries(S.eyes)) {
      if ((k === 'dizzyL' && side === 'R') || (k === 'dizzyR' && side === 'L')) continue;
      // 閉じた目は、見た目 2 では左右で形が違う（内側へ伸びる）
      const geo = k === 'closed' && S.closedL ? (side === 'L' ? S.closedL : S.closedR) : geo0;
      const m = new THREE.Mesh(geo, this.eyeMat);
      m.name = 'eye' + side + '-' + k;
      m.visible = k === 'open';
      g.add(m);
      g.userData.shapes[k.startsWith('dizzy') ? 'dizzy' : k] = m;
    }
    this.eyes.add(g);
    return g;
  }

  /** 表情：eyes（open / half / closed / happy / angry / sad / dizzy）、brows（normal / angry / sad / up）。口はない。 */
  setFace(o = {}) { Object.assign(this.face, o); }
  setPose(p) { this.pose = p; }
  setTalking(on) { this.talking = !!on; }
  setDim(v) { this.mat.color.copy(this.base).multiplyScalar(v); }
  setFlash(v) { setFlash(this.mat, v); }

  showEye(eye, kind) {
    if (!eye) return;
    const S = eye.userData.shapes;
    for (const k in S) S[k].visible = k === kind;
  }

  /**
   * 毎フレーム。o = { vx（横の速さ、ドット/コマ） }。
   * pose：float（浮かぶ）/ portrait（立ち絵）/ cast（片方のはさみを上げる）/ declare（バンザイ）/ think（考え中）
   *       / type（キーボードを打つ）/ hurt（ひるむ）/ dazed（目を回す）
   */
  update(dt, o = {}) {
    if (!(dt > 0)) dt = 1 / 60;
    dt = Math.min(dt, 0.05);
    this.t += dt;
    const t = this.t, pose = this.pose;
    const vx = Number.isFinite(o.vx) ? o.vx : 0;
    const moving = Math.abs(vx) > 0.25;
    // 脚：動くあいだは速く交互に、止まっているあいだはゆっくり水をかく
    this.walk += dt * (moving ? 7 + Math.min(10, Math.abs(vx) * 2.2) : 1.6);
    const ph = Math.sin(this.walk * Math.PI);
    const lift = moving ? 5 : 2;
    this.legsA.position.y = Math.max(0, ph) * lift;
    this.legsB.position.y = Math.max(0, -ph) * lift;
    // 体：ふわふわ浮かぶ。歩くときは一歩ごとに小さく跳ねる。話すときはぴょこぴょこ
    let bob = Math.sin(t * 2.6) * 1.6;
    if (moving) bob += Math.abs(ph) * 2.2;
    if (this.talking) bob += Math.abs(Math.sin(t * 13)) * 3.2;
    this.bodyG.position.y = bob;
    this.bodyG.rotation.z = pose === 'dazed' ? Math.sin(t * 2.4) * 0.14 : pose === 'hurt' ? 0.08 : -vx * 0.012;
    // 腕：上げる量（+ が上）。左は rotation.z をマイナスに、右はプラスに
    let uL = 0.12 + Math.sin(t * 2.4) * 0.1, uR = 0.12 + Math.sin(t * 2.4 + 1.3) * 0.1;
    if (pose === 'portrait') { uL = 0.06 + Math.sin(t * 1.6) * 0.05; uR = 0.06 + Math.sin(t * 1.6 + 1) * 0.05; }
    if (pose === 'cast') { uL = 0.1; uR = 0.85; }
    if (pose === 'declare') { uL = uR = 0.62 + Math.sin(t * 9) * 0.05; }
    if (pose === 'think') { uL = 1.0; uR = 0.05; }
    if (pose === 'type') { uL = -0.55 + Math.max(0, Math.sin(t * 16)) * 0.18; uR = -0.55 + Math.max(0, -Math.sin(t * 16)) * 0.18; }
    if (pose === 'hurt') { uL = uR = -0.55; }
    if (pose === 'dazed') { uL = -0.3 + Math.sin(t * 2) * 0.12; uR = -0.3 - Math.sin(t * 2) * 0.12; }
    if (this.talking && pose !== 'declare') { const w = Math.sin(t * 11) * 0.12; uL += w; uR -= w; }
    this.upL = raise(this.upL, uL, dt);
    this.upR = raise(this.upR, uR, dt);
    this.armL.rotation.z = -this.upL;
    this.armR.rotation.z = this.upR;

    // 表情（まばたきを重ねる）
    if (!this.eyeL) return;
    const f = this.face;
    let eyes = f.eyes || 'open';
    if (pose === 'dazed' || pose === 'hurt') eyes = 'dizzy';
    this.blinkT -= dt;
    if (this.blinkT <= 0) { this.blinking = 0.11; this.blinkT = 2.4 + Math.random() * 3; }
    if (this.blinking > 0) { this.blinking -= dt; if (eyes === 'open' || eyes === 'angry' || eyes === 'sad' || eyes === 'half') eyes = 'closed'; }
    const shape = eyes === 'angry' || eyes === 'sad' ? 'open' : eyes;
    this.showEye(this.eyeL, shape);
    this.showEye(this.eyeR, shape);
    // 考え中は上を見る
    this.lookY = raise(this.lookY, pose === 'think' ? 3 : 0, dt);
    const D = this.D;
    this.eyeL.position.y = this.eyeR.position.y = (D.eyeAtY ? D.EYE.y : 0) + this.lookY;
    const brows = eyes === 'dizzy' ? 'normal' : f.brows === 'normal' && (f.eyes === 'angry' || f.eyes === 'sad') ? f.eyes : f.brows;
    const show = brows === 'angry' || brows === 'sad' || brows === 'up';
    this.browL.visible = this.browR.visible = show;
    if (show) {
      // angry：内側（目と目のあいだ）が下がる ／ sad：内側が上がる ／ up：まっすぐ高く
      const a = brows === 'angry' ? -0.38 : brows === 'sad' ? 0.32 : 0;
      this.browL.rotation.z = a;
      this.browR.rotation.z = -a;
      this.browL.position.y = this.browR.position.y = D.EYE.y + (brows === 'up' ? D.BROW.dyUp : D.BROW.dy) + this.lookY;
    }
  }

  dispose() {
    // 形は使い回しなので捨てない。1 体ごとの材質だけ
    this.mat.dispose();
    this.eyeMat.dispose();
  }
}
