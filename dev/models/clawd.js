// 確認台のアダプター：Clawd（おまけステージのボスと、道中の子分）。
// ※ Clawd は Anthropic の Claude Code のマスコットの、非公式の二次創作（ClawdModel.js の冒頭を参照）。
import { ClawdModel } from '../../src/chara/ClawdModel.js';

export function clawdAdapter({ mini = false, title } = {}) {
  return {
    title,
    create() {
      const c = new ClawdModel({ mini, outline: mini ? 0.9 : 1.4 });
      return {
        root: c.root,
        model: c,
        update(dt, ctx) {
          const p = ctx.params || {};
          c.setPose(p.pose || 'portrait');
          if (p.face) c.setFace(p.face);
          c.setTalking(!!p.talk);
          c.update(dt, { vx: p.vx || 0 });
        },
        dispose() { c.dispose(); },
      };
    },
    modes: {
      portrait: { pose: 'portrait', face: { eyes: 'open', brows: 'normal' } },
      float: { pose: 'float', face: { eyes: 'open', brows: 'normal' } },
      walk: { pose: 'float', vx: 3, face: { eyes: 'open', brows: 'normal' } },
      angry: { pose: 'declare', face: { eyes: 'angry', brows: 'angry' } },
      happy: { pose: 'portrait', face: { eyes: 'happy', brows: 'normal' } },
      closed: { pose: 'portrait', face: { eyes: 'closed', brows: 'normal' } },
      think: { pose: 'think', face: { eyes: 'open', brows: 'up' } },
      dazed: { pose: 'dazed' },
    },
    // ゲームと同じ明かり（FieldLayer）
    lights({ THREE }) {
      const g = new THREE.Group();
      g.add(new THREE.HemisphereLight(0xfff3e6, 0x5a4a6a, 1.25));
      const k = new THREE.DirectionalLight(0xfff0dd, 1.7); k.position.set(-0.6, 0.9, 1.0); g.add(k);
      const r = new THREE.DirectionalLight(0x9fc4ff, 0.9); r.position.set(0.7, 0.4, -1.0); g.add(r);
      return g;
    },
    background: '#2a2438',
  };
}

export default clawdAdapter({ title: 'Clawd（ボス・立ち絵）' });
