// 会話の立ち絵とスペルカードのカットイン。3D のモデルを大きくフィールドの下に出す（左：いなほ、右：ボス）。
// 話している側は明るく口が動き、聞いている側は少し暗くなる。表情は台詞ごとに変えられる。
// カットイン：スペル宣言のときにボスが、ボムのときにいなほが、画面を斜めに横切る。
import * as THREE from 'three';
import { GirlModel } from '../chara/GirlModel.js';
import { SPECS } from '../chara/specs.js';
import { ClawdModel } from '../chara/ClawdModel.js';
import { FIELD_DIST } from './Layout.js';

const SCALE = 250;
const CHEST = 0.86;

// 立ち絵は自機より手前に置く。会話のあいだも自機は動かせるので、同じ奥行き（z = 0）だと立ち絵の中にめり込み、
// 厚みのない所（細い Clawd の顔など）で自機の一部が突き出して見えた。重なったら、自機は立ち絵の後ろに丸ごと隠れるようにする。
// 立ち絵は奥へ最大 130 ほど張り出し（いなほのしっぽ）、自機は手前へ 15 ほどなので、160 手前に出す。
// 手前に出したぶん、位置と大きさを PK 倍にして、画面の上の見え方は今までと同じにする（カメラはフィールドの正面、距離 FIELD_DIST）。
const PZ = 160;
const PK = (FIELD_DIST - PZ) / FIELD_DIST;

// Clawd（おまけステージ）：女の子の代わりに箱のカニを大きく出す。GirlModel と同じ口で動かす
const CLAWD_SCALE = 1.5;

function makePortrait(id) {
  if (id === 'clawd') {
    const c = new ClawdModel({ outline: 1.4 });
    const root = new THREE.Group();
    root.name = 'portrait-clawd';
    root.scale.setScalar(PK);
    const inner = new THREE.Group();
    inner.scale.setScalar(CLAWD_SCALE);
    inner.rotation.x = 0.18;
    c.root.position.set(-14, 16, 0);   // 目が会話の枠より上に、体がフィールドの右の端で切れすぎない位置に
    inner.add(c.root);
    root.add(inner);
    root.visible = false;
    c.setPose('portrait');
    return { id, girl: c, root, inner, x: 0, y: 0, tx: 0, ty: 0, show: 0, want: 0, talkT: 0 };
  }
  const girl = new GirlModel(SPECS[id], { outline: 1.4 });
  const root = new THREE.Group();
  root.name = 'portrait-' + id;
  root.scale.setScalar(PK);
  const inner = new THREE.Group();
  inner.scale.setScalar(SCALE);
  inner.add(girl.root);
  girl.root.position.y = -CHEST;
  root.add(inner);
  root.visible = false;
  girl.setPose('portrait');
  return { id, girl, root, inner, x: 0, y: 0, tx: 0, ty: 0, show: 0, want: 0, talkT: 0 };
}

export class Portraits {
  constructor(G) {
    this.G = G;
    this.left = null;
    this.right = null;
    this.cut = null;   // { p, t, dur, side }
  }

  ensure(side, id) {
    const cur = this[side];
    if (cur && cur.id === id) return cur;
    if (cur) { cur.root.removeFromParent(); cur.girl.dispose(); }
    const p = makePortrait(id);
    this.G.field.scene.add(p.root);
    this[side] = p;
    return p;
  }

  /** 会話を始める：左にいなほ、右にボス。 */
  open(bossId) {
    const L = this.ensure('left', 'inaho');
    const R = bossId ? this.ensure('right', bossId) : null;
    L.want = 1;
    if (R) R.want = 1;
    for (const p of [L, R]) if (p) { p.root.visible = true; p.girl.setPose('portrait'); }
  }

  close() {
    for (const p of [this.left, this.right]) if (p) { p.want = 0; p.talkT = 0; p.girl.setTalking(false); }
  }

  /** side（'l' / 'r'）が話す。face で表情、frames のあいだ口を動かす。 */
  speak(side, face, frames = 40) {
    const me = side === 'r' ? this.right : this.left;
    const other = side === 'r' ? this.left : this.right;
    if (me) { if (face) me.girl.setFace(face); me.talkT = frames; me.active = true; }
    if (other) other.active = false;
  }

  /** スペルカード・ボムのカットイン。 */
  cutIn(side, id) {
    const p = this.ensure(side === 'r' ? 'right' : 'left', id);
    p.root.visible = true;
    p.girl.setPose(side === 'r' ? 'declare' : 'cast');
    p.girl.setFace(side === 'r' ? { eyes: 'angry', mouth: 'open', brows: 'angry' } : { eyes: 'open', mouth: 'open', brows: 'up' });
    this.cut = { p, t: 0, dur: 70, side };
  }

  update(dt) {
    const k = 1 - Math.exp(-dt * 12);
    for (const [p, s] of [[this.left, -1], [this.right, 1]]) {
      if (!p) continue;
      if (this.cut?.p === p) continue;
      p.show += (p.want - p.show) * k;
      const x = s * (105 + (1 - p.show) * 170);
      const y = -135 + (p.active ? 6 : 0);
      p.root.position.set(x * PK, y * PK, PZ);
      p.inner.rotation.y = -s * 0.38;
      p.root.visible = p.show > 0.02;
      if (!p.root.visible) continue;
      p.girl.setDim(p.active === false ? 0.55 : 1);
      if (p.talkT > 0) { p.talkT--; p.girl.setTalking(true); } else p.girl.setTalking(false);
      p.girl.update(dt, {});
    }
    const c = this.cut;
    if (c) {
      c.t++;
      const u = c.t / c.dur;
      const s = c.side === 'r' ? 1 : -1;
      // 下の角から入って中央近くで止まり、上の角へ抜ける
      const ease = u < 0.3 ? 1 - Math.pow(1 - u / 0.3, 3) : u < 0.75 ? 1 : 1 + Math.pow((u - 0.75) / 0.25, 2) * 1.6;
      const x = s * (260 - ease * 190), y = -330 + ease * 260;
      c.p.root.position.set(x * PK, y * PK, PZ);
      c.p.inner.rotation.y = -s * 0.5;
      c.p.girl.setDim(1);
      c.p.girl.update(dt, {});
      if (c.t >= c.dur) {
        c.p.root.visible = c.p.show > 0.02;
        c.p.girl.setPose('portrait');
        this.cut = null;
      }
    }
  }

  hideAll() {
    for (const p of [this.left, this.right]) if (p) { p.want = 0; p.show = 0; p.root.visible = false; }
    this.cut = null;
  }
}
