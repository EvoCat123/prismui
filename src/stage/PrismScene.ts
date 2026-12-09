import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * The live backdrop: a flowing mesh gradient, a real glass prism (physical
 * transmission + dispersion) and a beam of light that splits into a fan in
 * the user's three mesh colours. Imperative and React-free so the 60fps loop
 * never triggers a re-render.
 */

const FOV = 35;
const CAM_Z = 10;

const vert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Custom shaders write sRGB straight to the canvas (no colour-space conversion),
// so the mesh matches the hex values the user picked.
const meshFrag = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uC1, uC2, uC3, uBg;
  uniform vec2 uScale;
  uniform float uT, uLight;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float blob(vec2 p, vec2 c, float r) { vec2 d = p - c; return exp(-dot(d, d) / (r * r)); }

  void main() {
    vec2 p = (vUv - 0.5) * uScale;
    float t = uT;
    vec2 a = vec2(-0.30 + 0.16 * sin(t * 0.53), 0.26 + 0.12 * cos(t * 0.41)) * uScale;
    vec2 b = vec2( 0.34 + 0.14 * cos(t * 0.37), -0.04 + 0.16 * sin(t * 0.47)) * uScale;
    vec2 c = vec2( 0.02 + 0.20 * sin(t * 0.29 + 2.0), -0.36 + 0.10 * cos(t * 0.61)) * uScale;
    float k = mix(0.78, 0.62, uLight);
    vec3 col = uBg;
    col = mix(col, uC1, blob(p, a, 0.46) * k);
    col = mix(col, uC2, blob(p, b, 0.42) * k);
    col = mix(col, uC3, blob(p, c, 0.40) * k);
    float v = smoothstep(1.15, 0.25, length((vUv - 0.5) * 1.6));
    col = mix(col, col * mix(0.5, 1.0, v), 1.0 - uLight);
    col += (hash(gl_FragCoord.xy + fract(t)) - 0.5) / 160.0;  // dither: no banding
    gl_FragColor = vec4(col, 1.0);
  }
`;

const fanFrag = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uC1, uC2, uC3;
  uniform float uReveal, uIntensity, uT;

  vec3 ramp(float y) {
    vec3 a = mix(uC1, uC2, smoothstep(0.0, 0.5, y));
    return mix(a, uC3, smoothstep(0.5, 1.0, y));
  }
  vec3 spectrum(float y) {
    return clamp(abs(mod(y * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  }

  void main() {
    float along = vUv.x;
    float across = vUv.y;
    vec3 col = mix(spectrum(across * 0.85), ramp(across), 0.6);
    float edge = smoothstep(0.0, 0.14, across) * smoothstep(1.0, 0.86, across);
    float fade = pow(1.0 - along, 1.35) * smoothstep(0.0, 0.05, along);
    float reveal = 1.0 - smoothstep(uReveal - 0.12, uReveal, along);
    float shimmer = 0.86 + 0.14 * sin(across * 34.0 - uT * 1.6 + along * 5.0);
    gl_FragColor = vec4(col * edge * fade * reveal * shimmer * uIntensity, 1.0);
  }
`;

const beamFrag = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uReveal, uIntensity;
  void main() {
    float core = exp(-pow((vUv.y - 0.5) * 9.0, 2.0));
    float glow = exp(-pow((vUv.y - 0.5) * 3.0, 2.0)) * 0.35;
    float lead = smoothstep(0.0, 0.35, vUv.x);
    float reveal = smoothstep(uReveal, uReveal - 0.08, 1.0 - vUv.x);
    gl_FragColor = vec4(vec3(1.0) * (core + glow) * lead * reveal * uIntensity, 1.0);
  }
`;

const toVec3 = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

function fanGeometry() {
  // Trapezoid in unit space: narrow at the prism (x = 0), wide at x = 1.
  const g = new THREE.BufferGeometry();
  const w0 = 0.05;
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, -w0, 0, 1, -0.5, 0, 1, 0.5, 0, 0, w0, 0], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
}

export class PrismScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  private env: THREE.Texture;
  private bg: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private fan: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private beam: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private prism = new THREE.Group();
  private prismGeo: THREE.CylinderGeometry;
  private prismMat: THREE.MeshPhysicalMaterial;
  private edges: THREE.LineSegments<THREE.EdgesGeometry, THREE.LineBasicMaterial>;
  private time = 0;
  private flow = 0.4;
  private reveal: number;
  private fanAngle = -0.42;
  private light = false;

  constructor(canvas: HTMLCanvasElement, private reducedMotion: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.reveal = reducedMotion ? 2 : 0;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.environment = this.env;
    this.camera.position.set(0, 0, CAM_Z);

    const colourUniforms = () => ({
      uC1: { value: new THREE.Vector3() },
      uC2: { value: new THREE.Vector3() },
      uC3: { value: new THREE.Vector3() },
    });

    this.bg = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: meshFrag,
        uniforms: { ...colourUniforms(), uBg: { value: new THREE.Vector3() }, uScale: { value: new THREE.Vector2(1, 1) }, uT: { value: 0 }, uLight: { value: 0 } },
        depthWrite: false,
      }),
    );
    this.bg.position.z = -3;
    this.scene.add(this.bg);

    const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
    this.fan = new THREE.Mesh(
      fanGeometry(),
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: fanFrag,
        uniforms: { ...colourUniforms(), uReveal: { value: 0 }, uIntensity: { value: 0.9 }, uT: { value: 0 } },
        ...additive,
      }),
    );
    this.fan.position.z = -0.6;
    this.scene.add(this.fan);

    this.beam = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: beamFrag, uniforms: { uReveal: { value: 0 }, uIntensity: { value: 1 } }, ...additive }),
    );
    this.beam.position.z = -0.4;
    this.scene.add(this.beam);

    // Triangular prism: a 3-sided cylinder turned so the triangle faces the camera, apex up.
    this.prismGeo = new THREE.CylinderGeometry(1, 1, 1.15, 3, 1);
    this.prismGeo.rotateX(-Math.PI / 2);
    this.prismMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0,
      roughness: 0.04,
      transmission: 1,
      thickness: 1.4,
      ior: 1.52,
      dispersion: 6,
      specularIntensity: 1,
      envMapIntensity: 1.4,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      attenuationColor: new THREE.Color('#dfe6ff'),
      attenuationDistance: 4,
    });
    const body = new THREE.Mesh(this.prismGeo, this.prismMat);
    this.edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(this.prismGeo),
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }),
    );
    this.prism.add(body, this.edges);
    this.scene.add(this.prism);

    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(-4, 6, 6);
    this.scene.add(key, new THREE.AmbientLight(0xffffff, 0.25));
  }

  resize(width: number, height: number) {
    if (width < 2 || height < 2) return;
    this.renderer.setSize(width, height, false);
    const aspect = width / height;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();

    const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const bgH = 2 * (CAM_Z + 3) * tan * 1.04;
    this.bg.scale.set(bgH * aspect, bgH, 1);
    const m = Math.min(width, height);
    this.bg.material.uniforms.uScale.value.set(width / m, height / m);

    // Lay out in world units at z = 0.
    const vh = 2 * CAM_Z * tan;
    const vw = vh * aspect;
    const portrait = aspect < 1.2;
    const s = Math.min(vh * 0.14, vw * 0.16);
    const px = portrait ? vw * 0.02 : -vw * 0.1;
    const py = vh * (portrait ? 0.27 : 0.25);
    this.prism.position.set(px, py, 0);
    this.prism.scale.setScalar(s);

    // Beam from off-screen left into the prism's left face.
    const bx0 = -vw / 2 - 0.5;
    const bx1 = px - s * 0.42;
    const by0 = py - s * 0.05 + (bx1 - bx0) * 0.16;
    const by1 = py - s * 0.05;
    const len = Math.hypot(bx1 - bx0, by1 - by0);
    this.beam.position.set((bx0 + bx1) / 2, (by0 + by1) / 2, -0.4);
    this.beam.scale.set(len, s * 0.32, 1);
    this.beam.rotation.z = Math.atan2(by1 - by0, bx1 - bx0);

    // Fan from the prism's right face, sweeping down-right behind the card.
    this.fan.position.set(px + s * 0.3, py - s * 0.12, -0.6);
    this.fan.scale.set(vw * 1.05, vh * 0.72, 1);
    this.fanAngle = portrait ? -0.62 : -0.38;
  }

  setPalette(colors: readonly string[], light: boolean, bg: string) {
    this.light = light;
    const set = (mat: THREE.ShaderMaterial) => {
      mat.uniforms.uC1.value.copy(toVec3(colors[0]));
      mat.uniforms.uC2.value.copy(toVec3(colors[1]));
      mat.uniforms.uC3.value.copy(toVec3(colors[2]));
    };
    set(this.bg.material);
    set(this.fan.material);
    this.bg.material.uniforms.uBg.value.copy(toVec3(bg));
    this.bg.material.uniforms.uLight.value = light ? 1 : 0;
    this.fan.material.uniforms.uIntensity.value = light ? 0.42 : 0.9;
    this.beam.material.uniforms.uIntensity.value = light ? 0.55 : 1;
    this.edges.material.color.set(light ? '#5B6478' : '#FFFFFF');
    this.edges.material.opacity = light ? 0.45 : 0.55;
  }

  /** 0–100 slider value */
  setFlow(speed: number) {
    this.flow = speed / 100;
  }

  /** tx/ty: smoothed tilt in -1..1 */
  frame(dt: number, tx: number, ty: number) {
    const motion = this.reducedMotion ? 0.15 : 1;
    this.time += dt * (0.08 + this.flow * 1.1) * motion;
    this.reveal = Math.min(2, this.reveal + dt * 0.9);

    const u = this.bg.material.uniforms;
    u.uT.value = this.time;
    this.fan.material.uniforms.uT.value = this.time;
    this.beam.material.uniforms.uReveal.value = Math.min(1.1, this.reveal * 1.8);
    this.fan.material.uniforms.uReveal.value = Math.max(0, Math.min(1.15, (this.reveal - 0.45) * 1.5));

    const sway = this.reducedMotion ? 0 : Math.sin(this.time * 0.9) * 0.06;
    this.prism.rotation.set(0.22 - ty * 0.32, -0.62 + tx * 0.55 + sway, 0);
    this.fan.rotation.z = this.fanAngle + tx * 0.12 - ty * 0.05;

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.bg.geometry.dispose();
    this.bg.material.dispose();
    this.fan.geometry.dispose();
    this.fan.material.dispose();
    this.beam.geometry.dispose();
    this.beam.material.dispose();
    this.prismGeo.dispose();
    this.prismMat.dispose();
    this.edges.geometry.dispose();
    this.edges.material.dispose();
    this.env.dispose();
    this.renderer.dispose();
  }
}
