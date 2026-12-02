// キャラクターの材質：やわらかいトゥーンの陰 ＋ ふちの光 ＋ 白い点滅 ＋「揺れの骨」による曲げ。
// 髪・しっぽ・袖・袴のすそは、頂点の aBone（骨の番号）と aT（根元 0 → 先 1）を見て、シェーダーの中で曲げる。
// 骨ごとの値は uniforms の配列（1 体ぶん）：uPivot[i]（曲げの中心）、uRot[i]（先での回転 x, y, z）、uWave[i]（波：xyz = 軸×振れ幅、w = 位相）。
// 1 体のすべての部品が同じ材質（と配列）を使い、輪郭線も同じ曲げをする。
import * as THREE from 'three';
import { LOOK, look2Of, look2Arrays } from './look.js';

export const MAX_BONES = 16;

let softGrad = null;
/** やわらかい 2 段＋ハイライトの陰（アニメ塗りの肌・服向け）。 */
export function softGradient() {
  if (softGrad) return softGrad;
  const w = 64;
  const data = new Uint8Array(w * 4);
  for (let i = 0; i < w; i++) {
    const x = i / (w - 1);
    const t = THREE.MathUtils.smoothstep(x, 0.36, 0.5);
    const v = 0.56 + 0.44 * t + 0.05 * THREE.MathUtils.smoothstep(x, 0.86, 0.95);
    const b = Math.round(Math.min(1, v) * 255);
    data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = b;
    data[i * 4 + 3] = 255;
  }
  softGrad = new THREE.DataTexture(data, w, 1, THREE.RGBAFormat);
  softGrad.minFilter = softGrad.magFilter = THREE.LinearFilter;
  softGrad.generateMipmaps = false;
  softGrad.needsUpdate = true;
  return softGrad;
}

/** 1 体ぶんの骨の値（材質どうしで共有する uniforms）。 */
export function makeBones() {
  return {
    uPivot: { value: Array.from({ length: MAX_BONES }, () => new THREE.Vector3()) },
    uRot: { value: Array.from({ length: MAX_BONES }, () => new THREE.Vector3()) },
    uWave: { value: Array.from({ length: MAX_BONES }, () => new THREE.Vector4()) },
  };
}

// 頂点を骨で曲げる GLSL（toon と輪郭線で共通）
const DEFORM_PARS = /* glsl */ `
  attribute float aBone;
  attribute float aT;
  uniform vec3 uPivot[${MAX_BONES}];
  uniform vec3 uRot[${MAX_BONES}];
  uniform vec4 uWave[${MAX_BONES}];
  mat3 rotXYZ(vec3 a) {
    float cx = cos(a.x), sx = sin(a.x), cy = cos(a.y), sy = sin(a.y), cz = cos(a.z), sz = sin(a.z);
    mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cx, sx, 0.0, -sx, cx);
    mat3 ry = mat3(cy, 0.0, -sy, 0.0, 1.0, 0.0, sy, 0.0, cy);
    mat3 rz = mat3(cz, sz, 0.0, -sz, cz, 0.0, 0.0, 0.0, 1.0);
    return rz * ry * rx;
  }
  mat3 boneR;
  vec3 bonePivot;
  void boneSetup() {
    int b = int(aBone + 0.5);
    boneR = mat3(1.0);
    bonePivot = vec3(0.0);
    if (b <= 0 || b >= ${MAX_BONES}) return;
    float t = clamp(aT, 0.0, 1.0);
    vec4 w = uWave[b];
    vec3 ang = uRot[b] * pow(max(t, 0.0), 1.35) + w.xyz * sin(w.w - t * 3.6) * t;
    boneR = rotXYZ(ang);
    bonePivot = uPivot[b];
  }
`;

// ---------- 見た目 2（look.js）：くろえの描き方 ----------
// 光の当たり方は three.js の光の繰り返し（RE_Direct）を差し替えて集める。どの種類の光（平行・点・スポット）でも同じ決まりで数える：
//   lookFull：前（カメラ側）から来る光の色の合計 ＝「明るい側」の明るさ
//   lookStep：そのうち、面に当たっている分（2 段に切って、明るい側の中のゆるい濃淡を掛けたもの）
//   lookBack：後ろから来る光（ふちだけを照らす）
// 最後に「地の色 × 明るさ × mix(陰の色み, 1, 当たっている割合)」で塗る。半球光は面の向きによらない明るさとして足す
// （下を向いた面に、地面側の紫がかった灰色が乗らないように）。
const LOOK2_LIGHT_PARS = /* glsl */ `
  uniform float uLookGain;
  uniform float uLookFaceFront;
  uniform float uLookChroma;
  uniform vec3 uLookWarm;
  int lookCls = 0;
  float lookThr = 0.1;
  vec3 lookFull = vec3( 0.0 );
  vec3 lookStep = vec3( 0.0 );
  vec3 lookBack = vec3( 0.0 );
  void RE_Direct_Look( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
    // 顔（3）：光をカメラのほうへ寄せる。首（4）：いつも影
    vec3 L = lookCls == 3 ? normalize( directLight.direction + vec3( 0.0, 0.0, uLookFaceFront ) ) : directLight.direction;
    float ndl = dot( geometryNormal, L );
    float w = max( fwidth( ndl ), 1e-4 );
    float lit = lookCls == 4 ? 0.0 : smoothstep( lookThr - w, lookThr + w, ndl );
    float soft = mix( 0.9, 1.0, smoothstep( lookThr, 1.0, ndl ) );
    float front = smoothstep( -0.25, 0.35, directLight.direction.z );
    lookFull += directLight.color * front;
    lookStep += directLight.color * front * lit * soft;
    lookBack += directLight.color * ( 1.0 - front ) * lit;
  }
  #undef RE_Direct
  #define RE_Direct RE_Direct_Look
  vec3 lookE() {
    vec3 fill = ambientLightColor;
    #if NUM_HEMI_LIGHTS > 0
    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
      fill += mix( hemisphereLights[ i ].groundColor, hemisphereLights[ i ].skyColor, 0.7 );
    }
    #pragma unroll_loop_end
    #endif
    // 光の色みを残す割合（uLookChroma）と、全体の色み（uLookWarm：見た目 1 のほんのり暖かい見え方を引き継ぐ）
    vec3 e = ( lookFull + fill ) * RECIPROCAL_PI * uLookGain;
    return mix( vec3( dot( e, vec3( 0.2126, 0.7152, 0.0722 ) ) ), e, uLookChroma ) * uLookWarm;
  }
  float lookLit() {
    float lf = dot( lookFull, vec3( 0.333 ) );
    return lf > 1e-4 ? clamp( dot( lookStep, vec3( 0.333 ) ) / lf, 0.0, 1.0 ) : ( lookCls == 4 ? 0.0 : 1.0 );
  }
`;

const LOOK2_VERT_PARS = /* glsl */ `
  attribute float aMat;
  varying float vMat;
  varying vec2 vLookUv;
  varying vec3 vLookPos;
  varying vec3 vLookUp;
`;
// 頭のローカルの「上」を目の空間へ（髪のつやの向き）。位置は曲げる前（頭のローカル：つやを出す高さの範囲に使う）
const LOOK2_VERT = /* glsl */ `
  vMat = aMat;
  vLookUv = uv;
  vLookPos = position;
  vLookUp = normalize( mat3( modelViewMatrix ) * vec3( 0.0, 1.0, 0.0 ) + vec3( 1e-6 ) );
`;
const LOOK2_CHAR_PARS = /* glsl */ `
  uniform vec3 uLookTint[ 6 ];
  uniform float uLookThr[ 6 ];
  uniform vec4 uShine;        // x：強さ、y：帯の細さ（指数）、z：地の色から uShineColor へ寄せる割合、w：帯の高さ（上の向きの重み）
  uniform vec2 uShineY;       // つやを出す高さの範囲（頭のローカル）
  uniform vec3 uShineColor;
  varying float vMat;
  varying vec2 vLookUv;
  varying vec3 vLookPos;
  varying vec3 vLookUp;
`;
const LOOK2_CHAR_OUT = /* glsl */ `
  {
    vec3 base = diffuseColor.rgb;
    vec3 E = lookE();
    float f = lookLit();
    outgoingLight = base * E * mix( uLookTint[ lookCls ], vec3( 1.0 ), f );
    vec3 V = normalize( vViewPosition + vec3( 1e-6 ) );
    float nv = clamp( dot( normal, V ), 0.0, 1.0 );
    // 後ろから来る光：ふちだけ
    outgoingLight += base * lookBack * RECIPROCAL_PI * smoothstep( 0.55, 0.9, 1.0 - nv ) * 0.9;
    // 髪のつや（Kajiya-Kay）：髪の流れ（頭の上の向きを面に寝かせた向き）が「目と上の間の向き」と直角になる所に帯。
    // 房のまん中（u = 0.25）ほど広く、端ほど細く切って、葉の形にする。外の面（u < 0.5）・頭の上のほうだけ
    vec3 Up = normalize( vLookUp + vec3( 1e-6 ) );
    vec3 Tg = Up - normal * dot( Up, normal );
    float tl = length( Tg );
    // 「目と上の間の向き」。上を弱めるほど、帯が額のほうへ下がる（uShine.w：1 で 45°、0.55 で約 30° の高さ）
    vec3 Hv = normalize( V + Up * uShine.w + vec3( 1e-6 ) );
    float th = dot( Tg / max( tl, 1e-4 ), Hv );
    // 頭のてっぺん（面が真上を向く所）では流れの向きが決まらないので、出さない
    float kk = pow( max( 1.0 - th * th, 0.0 ), uShine.y ) * smoothstep( 0.25, 0.5, tl );
    float du = abs( vLookUv.x - 0.25 ) * 4.0;
    float outer = 1.0 - step( 0.5, vLookUv.x );
    // 高さの範囲（頭のローカル）。房の根元（v が小さい、かぶせから細く生える所）には出さない：上から見ると細い切れはしが並ぶため
    float yr = smoothstep( uShineY.x, uShineY.x + 0.025, vLookPos.y ) * ( 1.0 - smoothstep( uShineY.y - 0.025, uShineY.y, vLookPos.y ) )
             * smoothstep( 0.12, 0.22, vLookUv.y );
    float le = kk - 0.3 - 1.0 * du * du;
    float aa = max( fwidth( le ), 1e-4 );
    float leaf = smoothstep( -aa, aa, le ) * outer * yr * ( lookCls == 2 ? 1.0 : 0.0 );
    vec3 sc = mix( base, uShineColor, uShine.z ) * E * mix( 0.8, 1.0, f );
    outgoingLight = mix( outgoingLight, sc, leaf * uShine.x );
    // ふちの光・白い点滅・全体の明るさ・消え（見た目 1 と同じ）
    outgoingLight += uRimColor * uRim * smoothstep( 0.6, 0.98, 1.0 - nv ) * 0.4;
    outgoingLight = mix( outgoingLight, vec3( 1.0 ), clamp( uFlash, 0.0, 1.0 ) );
    outgoingLight *= uDim;
    diffuseColor.a *= uFade;
  }
`;

function look2Uniforms(L) {
  const A = look2Arrays(L);
  return {
    uLookGain: { value: L.gain },
    uLookFaceFront: { value: L.faceFront },
    uLookChroma: { value: L.chroma },
    uLookWarm: { value: new THREE.Vector3(...L.warm) },
    uLookTint: { value: A.tint },
    uLookThr: { value: A.thr },
    uShine: { value: new THREE.Vector4(L.shine.amt, L.shine.p, L.shine.mix, L.shine.tilt) },
    uShineY: { value: new THREE.Vector2(L.shine.y[0], L.shine.y[1]) },
    uShineColor: { value: new THREE.Color(L.shine.color) },
  };
}

/**
 * 顔の絵（目・口・ほお）の材質を、見た目 2 にする：陰を付けず、まわりの光の明るさだけを掛ける
 * （肌と同じ数え方。点の光も入る）。setDim は材質の color で効く（そのまま）。
 */
export function lookFaceMaterial(mat, o = {}) {
  const L = look2Of(o.look2);
  const U = { uLookGain: { value: L.gain }, uLookFaceFront: { value: L.faceFront }, uLookChroma: { value: L.chroma }, uLookWarm: { value: new THREE.Vector3(...L.warm) } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <lights_toon_pars_fragment>', '#include <lights_toon_pars_fragment>\n' + LOOK2_LIGHT_PARS)
      .replace('#include <lights_fragment_begin>', 'lookCls = 3; lookThr = -2.0;\n#include <lights_fragment_begin>')
      .replace('#include <opaque_fragment>', 'outgoingLight = diffuseColor.rgb * lookE();\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'faceLook2';
  return mat;
}

/**
 * 1 体ぶんのトゥーン材質（頂点色）。bones は makeBones() の値。
 * o：{ rim, rimColor, map, transparent, alphaTest, side, emissive, look（1 / 2）, look2（spec.look2：見た目 2 の数字の上書き） }
 */
export function charMaterial(bones, o = {}) {
  const look = o.look ?? LOOK;
  const m = new THREE.MeshToonMaterial({
    color: 0xffffff,
    vertexColors: o.vertexColors ?? true,
    gradientMap: softGradient(),
    map: o.map || null,
    transparent: !!o.transparent,
    alphaTest: o.alphaTest ?? 0,
    side: o.side ?? THREE.FrontSide,
    emissive: o.emissive ?? 0x000000,
    depthWrite: o.depthWrite ?? true,
  });
  m.name = o.name || 'chara';
  const U = {
    uRim: { value: o.rim ?? 0.5 },
    uRimColor: { value: new THREE.Color(o.rimColor ?? 0xffe8d0) },
    uFlash: { value: 0 },
    uFade: { value: 1 },
    uShade: { value: new THREE.Color(o.shade ?? 0xffe6ea) },   // 陰の色味（灰色ではなく、少し赤みのある陰に）
    uDim: { value: 1 },                                          // 全体の明るさ（会話で話していない側を暗く）
  };
  if (look === 2) Object.assign(U, look2Uniforms(look2Of(o.look2)));
  m.userData.u = U;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, bones);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + DEFORM_PARS + (look === 2 ? LOOK2_VERT_PARS : ''))
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nboneSetup();\nobjectNormal = boneR * objectNormal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = boneR * (transformed - bonePivot) + bonePivot;' + (look === 2 ? LOOK2_VERT : ''));
    const common = '#include <common>\nuniform float uRim;\nuniform vec3 uRimColor;\nuniform float uFlash;\nuniform float uFade;\nuniform vec3 uShade;\nuniform float uDim;';
    if (look === 2) {
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', common)
        .replace('#include <lights_toon_pars_fragment>', '#include <lights_toon_pars_fragment>\n' + LOOK2_LIGHT_PARS + LOOK2_CHAR_PARS)
        .replace('#include <lights_fragment_begin>', 'lookCls = int( vMat + 0.5 );\nlookThr = uLookThr[ lookCls ];\n#include <lights_fragment_begin>')
        .replace('#include <opaque_fragment>', LOOK2_CHAR_OUT + '\n#include <opaque_fragment>');
      return;
    }
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', common)
      .replace('#include <opaque_fragment>', `
        {
          // 陰になったところを少し色づける（明るさ ÷ 地の色 で陰の深さを測る）
          float lum = dot(outgoingLight, vec3(0.333)) / max(dot(diffuseColor.rgb, vec3(0.333)), 1e-3);
          outgoingLight *= mix(uShade, vec3(1.0), smoothstep(0.45, 0.95, lum));
          vec3 vd = normalize(vViewPosition + vec3(1e-6));
          float fr = 1.0 - clamp(dot(normalize(normal + vec3(1e-6)), vd), 0.0, 1.0);
          outgoingLight += uRimColor * uRim * smoothstep(0.6, 0.98, fr) * 0.4;
          outgoingLight = mix(outgoingLight, vec3(1.0), clamp(uFlash, 0.0, 1.0));
          outgoingLight *= uDim;
          diffuseColor.a *= uFade;
        }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'charToon' + (look === 2 ? '2' : '') + (o.map ? 'Map' : '');
  return m;
}

/** 輪郭線（裏返した殻）。同じ骨で曲げる。width はフィールドのドット相当（画面上でほぼ一定）。 */
export function charOutline(bones, { color = 0x2b1d22, width = 0.55, worldScale = 1, look = LOOK, look2 } = {}) {
  if (look === 2) {
    // 見た目 2：線の色を塗りの色へ寄せ（色トレス）、同じ位置の法線をならした向き（aOutN：geom.outlineNormals）へ太らせる
    const L = look2Of(look2);
    return new THREE.ShaderMaterial({
      name: 'charOutline2',
      uniforms: {
        uColor: { value: new THREE.Color(color) }, uWidth: { value: width }, uFade: { value: 1 },
        uTrace: { value: L.line.trace }, uLineMul: { value: new THREE.Vector3(...L.line.mul) }, ...bones,
      },
      side: THREE.BackSide,
      vertexColors: true,
      vertexShader: /* glsl */ `
        ${DEFORM_PARS}
        attribute vec3 aOutN;
        uniform float uWidth;
        varying vec3 vCol;
        void main() {
          boneSetup();
          vec3 p = boneR * (position - bonePivot) + bonePivot;
          vec3 n = boneR * aOutN;
          vCol = color;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vec3 vn = normalize(normalMatrix * n + vec3(1e-6));
          float k = uWidth * max(-mv.z, 0.01) / 1130.0;
          mv.xyz += vn * k;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uFade;
        uniform float uTrace;
        uniform vec3 uLineMul;
        varying vec3 vCol;
        void main() { if (uFade < 0.5) discard; gl_FragColor = vec4(mix(uColor, vCol * uLineMul, uTrace), 1.0); }`,
    });
  }
  const m = new THREE.ShaderMaterial({
    name: 'charOutline',
    uniforms: { uColor: { value: new THREE.Color(color) }, uWidth: { value: width }, uFade: { value: 1 }, ...bones },
    side: THREE.BackSide,
    vertexShader: /* glsl */ `
      ${DEFORM_PARS}
      uniform float uWidth;
      void main() {
        boneSetup();
        vec3 p = boneR * (position - bonePivot) + bonePivot;
        vec3 n = boneR * normal;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vec3 vn = normalize(normalMatrix * n + vec3(1e-6));
        // 画面の上でほぼ一定の太さ（フィールドのカメラの距離 ≒ 1130 を基準に）
        float k = uWidth * max(-mv.z, 0.01) / 1130.0;
        mv.xyz += vn * k;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uFade;
      void main() { if (uFade < 0.5) discard; gl_FragColor = vec4(uColor, 1.0); }`,
  });
  return m;
}
