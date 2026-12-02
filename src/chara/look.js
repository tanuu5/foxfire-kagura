// ※ このファイルと、4 人のキャラクター（いなほ・ぽこ・すず・つくよ）のデザインは MIT License の対象外です（LICENSE の「例外」を参照）。
//   The code in this file and the characters' designs are not covered by the MIT License (see the exception in LICENSE).
// キャラクターの見た目の版。
//   1：v1.2 までの塗り（MeshToonMaterial のやわらかい陰 ＋ 全身で 1 色の陰の色み ＋ 半球光）
//   2：くろえ（3D キャラの拠点）の描き方を取り入れた塗り（試作）
//      ・2 段の塗り：明るい側は地の色、暗い側は「地の色 × 素材ごとの陰の色み」。明るい側の中にゆるい濃淡を 1 つ
//      ・顔の肌だけ、光をカメラのほうへ寄せて塗る（鼻の横やほおに影の切れはしが出ないように）。首は影の色
//      ・後ろから来る光は、ふちだけを照らす
//      ・髪のつや：房の流れと「目と上の間の向き」が直角になる所に出る帯（Kajiya-Kay）を、房のまん中だけに絞る（葉の形）
//      ・輪郭線：塗りの色に寄せた色（色トレス）。同じ位置の頂点の法線をならした向きへ太らせる（毛先で殻が裂けない）
// URL の ?look=2 で 2 に、?look=1 で 1 にする。試作のあいだの既定は 1（公開している見た目のまま）。
import * as THREE from 'three';

const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('look') : null;
export const LOOK = q === '2' || q === 'v2' ? 2 : 1;

/** 塗りの種類（頂点の aMat）。見た目 2 で、陰の色み・明るい側に入るしきい値・つやを選ぶ。 */
export const MAT = { cloth: 0, skin: 1, hair: 2, face: 3, shade: 4, fur: 5 };
const KINDS = ['cloth', 'skin', 'hair', 'face', 'shade', 'fur'];

/**
 * 見た目 2 の数字。陰の色みは線形の色に掛ける値（くろえの三面図の影の部分から測った値が元：
 * 肌 (0.88, 0.62, 0.52)、髪 (0.66, 0.57, 0.52)、布 (0.80, 0.72, 0.70)）。キャラごとの差は spec.look2 で上書きする。
 */
export const LOOK2 = {
  tint: { cloth: [0.8, 0.72, 0.7], skin: [0.88, 0.62, 0.52], hair: [0.66, 0.57, 0.52], fur: [0.7, 0.6, 0.55] },
  // 明るい側に入るしきい値（面の向きと光の向きの内積）。顔と髪は低く（少しでも光を向けば明るい側）
  thr: { cloth: 0.12, skin: 0.02, hair: -0.06, face: -0.12, shade: 2, fur: 0 },
  faceFront: 1.4,   // 顔の光を、カメラのほうへどれだけ寄せるか
  gain: 0.9,        // 全体の明るさ（会話の立ち絵で、見た目 1 と同じくらいの明るさになる値）
  chroma: 1,        // 光の色みを残す割合（0 で塗った色のまま、1 で光の色をそのまま掛ける）。1 未満にすると、夕暮れのステージで浮いて見えた
  // 全体に掛ける色み。見た目 1 では、陰の色み（uShade：0xffe6ea）が明るい側にも 3 割ほどかかって、全体がほんのり暖かかった。
  // 4 人の色（specs.js）はその見え方で決めてあるので、引き継ぐ
  warm: [1, 0.9, 0.91],
  // 髪のつや：amt（強さ）、p（帯の細さ）、mix（地の色から color へ寄せる割合）、
  // tilt（帯の高さ：「目と上の間の向き」の上の重み。1 で面が 45° 上を向く所、0.55 で約 30°＝額の上）、y（頭のローカルで、帯を出す高さの範囲 m）
  shine: { amt: 1, p: 28, mix: 0.45, color: '#ffffff', tilt: 0.55, y: [0.05, 0.19] },
  // 輪郭線：trace（塗りの色へ寄せる割合）、mul（塗りの色に掛けて線の色にする）
  line: { trace: 0.65, mul: [0.34, 0.27, 0.29] },
  // 顔の形（頭のローカル、m）。見た目 1 は、目の中心（y = -0.012）から口（-0.072）まで 6.0 cm に対して、
  // 口からあご先（-0.136）まで 6.4 cm あり、口から下が間延びしていた（くろえは口から下が「目から口」の 6 割ほど）。
  //   chin：顔の前側の下半分を縦に詰める割合（あご先で効き、口のあたりではほとんど効かない。後頭部はそのまま）。
  //         0.12 であご先が 1.6 cm 上がり、口からあご先が 4.4 cm（目から口の 0.7 倍ほど）になる。
  //         0.15 だと丸顔になり、0.2 だと丸くなりすぎた
  //   mouthY：口の高さ
  //   drop：頭を下げる量。あごが上がった分（1.6 cm）より少し多く下げ、首も 0.6 cm ほど短く見せる（2.6 cm まで、後ろの襟に頭は当たらない）
  //   slim：ほおからあごの横幅を絞る割合（目の高さは絞らない。あごで最大）。あごを詰めただけだと丸顔になったので、軽く細くする
  //         （8% では差がわずか、16% では V 字が強かった）
  face: { chin: 0.12, mouthY: -0.076, drop: 0.022, slim: 0.12 },
};

/** spec.look2 で上書きした、見た目 2 の数字。 */
export function look2Of(over = {}) {
  return {
    ...LOOK2,
    ...over,
    tint: { ...LOOK2.tint, ...(over.tint || {}) },
    thr: { ...LOOK2.thr, ...(over.thr || {}) },
    shine: { ...LOOK2.shine, ...(over.shine || {}) },
    line: { ...LOOK2.line, ...(over.line || {}) },
    face: { ...LOOK2.face, ...(over.face || {}) },
  };
}

/** シェーダーに渡す配列（塗りの種類の順）。顔・首は肌の色みを使う。 */
export function look2Arrays(L) {
  const tintOf = (k) => L.tint[k] || (k === 'face' || k === 'shade' ? L.tint.skin : L.tint.cloth);
  return {
    tint: KINDS.map((k) => new THREE.Vector3(...tintOf(k))),
    thr: KINDS.map((k) => L.thr[k] ?? 0.1),
  };
}
