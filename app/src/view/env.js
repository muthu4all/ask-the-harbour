// Sky, sun, sea, wind and the light from the terminal's lamps.
import * as THREE from 'three';
import { clamp } from '../engine/util.js';

const C = (h) => new THREE.Color(h);
const lerp = (a, b, t) => a + (b - a) * t;

// Colours of the sky by the height of the sun (sine of its elevation).
const SKY = [
  [-1.0, '#0a1424', '#1c2c44', '#000000', 0.0],
  [-0.22, '#0d1930', '#253650', '#000000', 0.0],
  [-0.06, '#16243f', '#5a5563', '#7a3b22', 0.05],
  [0.02, '#2f4f80', '#e39a62', '#ff8f45', 1.3],
  [0.14, '#4076b4', '#e6c49a', '#ffc080', 2.6],
  [0.36, '#2f6db3', '#b9cfde', '#ffedd2', 3.2],
  [1.0, '#2461a8', '#aecbdf', '#fff4e4', 3.7],
].map((r) => [r[0], C(r[1]), C(r[2]), C(r[3]), r[4]]);

export const uniforms = {
  uSun: { value: new THREE.Vector3(0, 1, 0) }, uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() },
  uGlow: { value: new THREE.Color() }, uStorm: { value: 0 }, uTime: { value: 0 }, uNight: { value: 0 }, uWind: { value: 0.3 },
  uLamp: { value: null }, uLampBox: { value: new THREE.Vector4(0, 0, 1, 1) }, uShips: { value: Array.from({ length: 10 }, () => new THREE.Vector4()) },
  uShipRot: { value: new Float32Array(10) }, uSeaN: { value: null }, uXray: { value: 0 }, uFlat: { value: 0 }, uQuay: { value: new THREE.Vector2(0, 1300) },
};

export const SKY_GLSL = /* glsl */`
uniform vec3 uSun; uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uGlow; uniform float uStorm; uniform float uTime; uniform float uNight;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i=0;i<5;i++){ s += a*vn(p); p = p*2.03 + 17.1; a *= .5; } return s; }
vec3 skyBase(vec3 d){
  float y = max(d.y, 0.0);
  vec3 c = mix(uHor, uZen, 1.0 - exp(-y * 4.2));
  float s = max(dot(d, normalize(uSun)), 0.0);
  c += uGlow * (pow(s, 6.0) * 0.16 + pow(s, 48.0) * 0.32) * (1.0 - uStorm * 0.85);
  return c;
}`;

const domeFrag = SKY_GLSL + /* glsl */`
varying vec3 vD; uniform float uXray;
void main(){
  vec3 d = normalize(vD);
  vec3 c = skyBase(d);
  float s = max(dot(d, normalize(uSun)), 0.0);
  c += uGlow * smoothstep(0.99972, 0.99990, s) * 14.0 * (1.0 - uStorm);
  if (d.y > 0.0) {
    vec2 p = d.xz / (d.y + 0.13);
    float drift = uTime * 0.0016;
    float n = fbm(p * 0.75 + vec2(drift, drift * .4));
    float n2 = fbm(p * 2.1 - vec2(drift * 1.7, 0.));
    float cover = mix(0.56, 0.20, uStorm);
    float a = smoothstep(cover, cover + 0.30, n * .74 + n2 * .26);
    float edge = smoothstep(cover, cover + 0.55, n);
    vec3 lit = mix(uHor * 1.12 + uGlow * 0.05, uZen * 0.45 + uHor * 0.42, edge);
    lit = mix(lit, uHor * mix(0.62, 0.38, edge), uStorm);
    lit += uGlow * pow(s, 10.0) * 0.22 * (1.0 - edge) * (1.0 - uStorm);
    c = mix(c, lit, a * smoothstep(0.0, 0.16, d.y) * mix(0.78, 1.0, uStorm));
    float st = step(0.9985, h21(floor(d.xz / (d.y + .3) * 260.0)));
    c += st * uNight * 0.35 * (1. - a) * smoothstep(0.1, 0.4, d.y);
  }
  c = mix(c, vec3(.83, .80, .71), uXray);
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const seaFrag = SKY_GLSL + /* glsl */`
varying vec3 vP;
uniform sampler2D uSeaN; uniform float uWind; uniform vec4 uShips[10]; uniform float uShipRot[10]; uniform vec2 uQuay; uniform float uXray;
uniform sampler2D uLamp; uniform vec4 uLampBox;
uniform vec3 fogColor; uniform float fogDensity;
vec2 nrm(vec2 u){ return texture2D(uSeaN, u).xy * 2. - 1.; }
void main(){
  vec3 V = normalize(cameraPosition - vP);
  float dist = length(cameraPosition - vP);
  float t = uTime;
  vec2 p = vP.xz;
  vec2 n = nrm(p * .0105 + vec2(t * .0075, t * .004)) * .55 + nrm(p * .031 + vec2(-t * .013, t * .017)) * .5 + nrm(p * .089 + vec2(t * .034, -t * .021)) * .38;
  float amp = mix(.10, .34, uWind);
  float flat_ = clamp(1. - dist / 5200., .08, 1.);
  n *= amp * mix(.35, 1., flat_);
  float hull = 0., foam = 0.;
  for (int i = 0; i < 10; i++) {
    vec4 s = uShips[i]; if (s.z < 1.) continue;
    float a = uShipRot[i]; vec2 q = p - s.xy; q = vec2(cos(a)*q.x - sin(a)*q.y, sin(a)*q.x + cos(a)*q.y);
    vec2 e = abs(q) - vec2(s.z * .5 - s.w * .55, s.w * .5 - s.w * .0);
    float taper = max(abs(q.x) - (s.z * .5 - s.w * .9), 0.) / (s.w * .9);
    e.y += taper * taper * s.w * .42;
    float d = length(max(e, 0.)) + min(max(e.x, e.y), 0.);
    hull = max(hull, exp(-max(d, 0.) * .085));
    foam = max(foam, smoothstep(1.9, .0, d) * .55);
  }
  float inQuay = step(uQuay.x - 30., p.x) * step(p.x, uQuay.y + 30.);
  float qd = -p.y;
  hull = max(hull, exp(-qd * .11) * inQuay * .8);
  foam = max(foam, smoothstep(2.4, .2, qd) * inQuay * .4 * (.5 + .5 * vn(p * .6 + t * .25)));
  vec3 N = normalize(vec3(n.x, 1., n.y));
  float fr = .02 + .98 * pow(1. - max(dot(N, V), 0.), 5.);
  fr = min(fr, .82);
  vec3 R = reflect(-V, N); R.y = abs(R.y) + .02;
  vec3 sky = skyBase(normalize(R));
  float day = 1. - uNight;
  vec3 deep = mix(vec3(.004, .010, .016), vec3(.012, .058, .072), day) * mix(1., .55, uStorm);
  vec3 shallow = mix(vec3(.006, .014, .02), vec3(.032, .115, .115), day) * mix(1., .5, uStorm);
  float up = clamp(dot(N, normalize(uSun)) , 0., 1.);
  vec3 body = mix(deep, shallow, clamp(.25 + n.x * 1.4 + up * .25, 0., 1.)) * (.45 + .55 * length(uHor));
  vec3 c = mix(body, sky, fr);
  vec3 H = normalize(V + normalize(uSun));
  float sp = pow(max(dot(N, H), 0.), 420.) * 9. + pow(max(dot(N, H), 0.), 60.) * .12;
  c += uGlow * sp * (1. - uStorm) * step(0., uSun.y + .03);
  c *= 1. - hull * .55;
  vec2 cp = vec2(p.x * .8 + p.y * .6, -p.x * .6 + p.y * .8) * vec2(.05, .13) + n * 1.6; float cap = smoothstep(.60, .80, fbm(cp + t * .04)) * smoothstep(.55, .85, fbm(cp * 3.7 - t * .09)) * 1.6 * smoothstep(.4, 1., uWind) * flat_;
  c = mix(c, vec3(.75) * (length(uHor) * .55 + .03), clamp(foam + cap * .75, 0., .85));
  // lamps on the quay, smeared across the water
  vec2 lu = (vec2(p.x + n.x * 26., -p.y * .42 + 6. + n.y * 14.) - uLampBox.xy) / uLampBox.zw;
  if (lu.x > 0. && lu.x < 1. && lu.y > 0. && lu.y < 1.) c += texture2D(uLamp, lu).rgb * vec3(1., .8, .55) * uNight * .9 * exp(-qd * .016) * (.4 + 2.2 * abs(n.x));
  float f = 1. - exp(-fogDensity * fogDensity * dist * dist);
  c = mix(c, fogColor, f);
  c = mix(c, vec3(.62, .74, .76), uXray * .93);
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// A tile of ripples whose edges meet, made from many small waves.
function seaNormals() {
  const n = 256, h = new Float32Array(n * n);
  let s = 9; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const waves = Array.from({ length: 46 }, () => {
    const k = 2 + Math.floor(r() * 17), a = (r() - 0.5) * 2.5;
    return [Math.round(k * Math.cos(a)), Math.round(k * Math.sin(a)), r() * 6.28, 1 / (k ** 1.05)];
  });
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let v = 0;
    for (const w of waves) v += Math.sin((2 * Math.PI * (w[0] * x + w[1] * y)) / n + w[2]) * w[3];
    h[y * n + x] = v;
  }
  const d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = h[y * n + ((x + 1) % n)] - h[y * n + ((x + n - 1) % n)], dy = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x], i = (y * n + x) * 4;
    d[i] = clamp(128 + dx * 150, 0, 255); d[i + 1] = clamp(128 + dy * 150, 0, 255); d[i + 2] = 255; d[i + 3] = 255;
  }
  const t = new THREE.DataTexture(d, n, n);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}

export class Env {
  constructor(renderer, scene) {
    this.r = renderer; this.scene = scene;
    uniforms.uSeaN.value = seaNormals();
    const vs = 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position.z = gl_Position.w * .99999; }';
    const mat = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: domeFrag, uniforms, side: THREE.BackSide, depthWrite: false, fog: false });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(9000, 48, 24), mat);
    this.dome.frustumCulled = false; this.dome.renderOrder = -10; scene.add(this.dome);
    scene.fog = new THREE.FogExp2('#c5d3da', 0.00016);
    const seaU = { ...uniforms, fogColor: { value: scene.fog.color }, fogDensity: { value: 0 } };
    this.seaU = seaU;
    this.sea = new THREE.Mesh(new THREE.PlaneGeometry(22000, 11000, 1, 1).rotateX(-Math.PI / 2).translate(650, 0, -5500),
      new THREE.ShaderMaterial({ vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: seaFrag, uniforms: seaU }));
    this.sea.position.y = -3.2; scene.add(this.sea);
    this.sun = new THREE.DirectionalLight('#fff', 3); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.6;
    scene.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight('#bcd', '#776', 0.5); scene.add(this.hemi);
    this.pm = new THREE.PMREMGenerator(renderer);
    this.envScene = new THREE.Scene();
    this.envDome = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({
      vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: SKY_GLSL + 'varying vec3 vD; void main(){ vec3 d = normalize(vD); vec3 c = skyBase(d); if (d.y < 0.) c = mix(uHor * .32, uHor * .16, min(1., -d.y * 3.)); gl_FragColor = vec4(c, 1.); }',
      uniforms, side: THREE.BackSide, depthWrite: false, toneMapped: false,
    }));
    this.envScene.add(this.envDome);
    this.lastKey = null; this.lastEnv = -1e9;
  }
  // hour of the day, storm strength 0..1, wind in m/s
  set(hour, storm, wind, focus, reach, real) {
    const a = ((hour - 6.1) / 12.6) * Math.PI;                         // sunrise a little after six, sunset before seven
    const el = Math.sin(a) * 0.92, az = Math.cos(a);
    const sun = uniforms.uSun.value.set(-az * 0.95, el, -0.52 - 0.22 * Math.sin(a)).normalize();
    const s = clamp(sun.y, -1, 1);
    let i = 0; while (i < SKY.length - 2 && s > SKY[i + 1][0]) i++;
    const f = clamp((s - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0]), 0, 1), A = SKY[i], B = SKY[i + 1];
    const zen = uniforms.uZen.value.copy(A[1]).lerp(B[1], f), hor = uniforms.uHor.value.copy(A[2]).lerp(B[2], f), glow = uniforms.uGlow.value.copy(A[3]).lerp(B[3], f);
    const power = lerp(A[4], B[4], f), night = 1 - THREE.MathUtils.smoothstep(s, -0.10, 0.12);
    if (storm > 0) {
      const g = new THREE.Color('#5d6870').multiplyScalar(lerp(1, 0.17, night));
      zen.lerp(g.clone().multiplyScalar(0.62), storm * 0.93); hor.lerp(g, storm * 0.9); glow.multiplyScalar(1 - storm * 0.8);
    }
    uniforms.uStorm.value = storm; uniforms.uNight.value = Math.max(night, storm * 0.42); uniforms.uWind.value = clamp((wind - 2) / 20, 0.05, 1);
    this.night = uniforms.uNight.value;
    this.scene.fog.color.copy(hor).lerp(zen, 0.10); this.scene.fog.density = lerp(0.000105, 0.00050, storm);
    this.seaU.fogDensity.value = this.scene.fog.density;
    // Below the horizon the light becomes a faint moon, so that shapes never disappear.
    const moon = s < 0.0;
    this.sun.color.copy(moon ? C('#8fa9d6') : glow).lerp(C('#ffffff'), moon ? 0 : 0.45);
    this.sun.intensity = (moon ? 0.5 * clamp(-s * 10, 0, 1) : power * 1.75) * (1 - storm * 0.88);
    this.hemi.color.copy(zen).lerp(hor, 0.4); this.hemi.groundColor.copy(hor).multiplyScalar(0.35); this.hemi.intensity = lerp(0.42, 0.95, storm) + night * 1.1;
    this.r.toneMappingExposure = lerp(0.80, 1.95, night) * lerp(1, 1.12, storm);
    // Shadows: one map fitted to what the camera looks at, moved in whole texels so that edges do not crawl.
    const d = moon ? new THREE.Vector3(-sun.x * 0.6, 0.75, -0.6).normalize() : sun.clone().setY(Math.max(sun.y, 0.09)).normalize();
    const R = clamp(reach, 90, 620), cam = this.sun.shadow.camera;
    if (Math.abs(cam.right - R) > R * 0.06) { cam.left = -R; cam.right = R; cam.top = R; cam.bottom = -R; cam.near = 10; cam.far = 2600; cam.updateProjectionMatrix(); this.sun.shadow.normalBias = 0.25 + R / 500; }
    const T = focus.clone(), texel = (2 * R) / 2048;
    const m = new THREE.Matrix4().lookAt(d, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)), inv = m.clone().invert();
    T.applyMatrix4(inv); T.x = Math.round(T.x / texel) * texel; T.y = Math.round(T.y / texel) * texel; T.applyMatrix4(m);
    this.sun.target.position.copy(T); this.sun.position.copy(T).addScaledVector(d, 1200);
    const key = `${Math.round(s * 34)},${Math.round(storm * 8)},${Math.round(az * 5)}`;
    if (key !== this.lastKey && real - this.lastEnv > 900) {
      this.lastKey = key; this.lastEnv = real;
      const rt = this.pm.fromScene(this.envScene, 0.02);
      if (this.rt) this.rt.dispose();
      this.rt = rt; this.scene.environment = rt.texture;
    }
    this.scene.environmentIntensity = lerp(lerp(0.85, 1.0, storm), 0.9, night);
  }
}

// Any material can be lit by the lamp map: a picture, seen from above, of where the floodlights fall.
export function lampLit(mat, { ao = 0, extraVertex = '', extraColor = '', key = '' } = {}) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: uniforms.uLamp, uLampBox: uniforms.uLampBox, uNight: uniforms.uNight, uXray: uniforms.uXray, uFlat: uniforms.uFlat });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;\n' + (extraVertex.decl || ''))
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n' + (extraVertex.uv || ''))
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 wp = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp;
        #endif
        vWp = (modelMatrix * wp).xyz; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform sampler2D uLamp; uniform vec4 uLampBox; uniform float uNight; uniform float uXray; uniform float uFlat;\n' + (extraColor.decl || ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (extraColor.code || '') + (ao ? `\ndiffuseColor.rgb *= mix(${(1 - ao).toFixed(2)}, 1., smoothstep(0., 9., vWp.y));` : ''))
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb, ${key === 'box' ? 'mix(vec3(.86,.83,.74), diffuseColor.rgb * 1.1, .82)' : 'vec3(.86,.83,.74) * (.42 + .62 * dot(diffuseColor.rgb, vec3(.33)) + .16 * clamp(vNormal.z, 0., 1.))'}, uXray * .92);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec2 lu = (vWp.xz - uLampBox.xy) / uLampBox.zw;
          if (lu.x > 0. && lu.x < 1. && lu.y > 0. && lu.y < 1. && uNight > .01) {
            vec3 L = texture2D(uLamp, lu).rgb;
            float up = .45 + .55 * clamp(normalize(cross(dFdx(vWp), dFdy(vWp))).y, 0., 1.);
            totalEmissiveRadiance += diffuseColor.rgb * L * vec3(1.0, .86, .66) * uNight * 4.6 * up * mix(1., .35, clamp((vWp.y - 14.) / 30., 0., 1.));
          } }`);
  };
  mat.customProgramCacheKey = () => 'lamp' + ao + key;
  return mat;
}
