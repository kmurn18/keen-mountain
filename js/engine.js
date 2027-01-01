// Renders fixed views. Each view is refined over a few dozen passes (jittered camera and
// lights give soft shadows and smooth edges) and then rendering stops until something changes.
import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const QUAD = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';

export class Engine {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.autoClear = false;
    this.canvas = canvas;
    this.camera = new THREE.PerspectiveCamera(50, 1.5, .03, 400);
    this.samples = 40;
    this.n = 0;
    this.quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.quadScene = new THREE.Scene(); this.quadScene.add(this.quad);
    this.mix = new THREE.ShaderMaterial({
      vertexShader: QUAD, uniforms: { t: { value: null }, a: { value: 1 } },
      fragmentShader: 'uniform sampler2D t; uniform float a; varying vec2 u; void main(){ gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(12.)),a); }',
      transparent: true, blending: THREE.NormalBlending, depthTest: false, depthWrite: false,
    });
    this.blur = new THREE.ShaderMaterial({
      vertexShader: QUAD, uniforms: { t: { value: null }, d: { value: new THREE.Vector2() }, cut: { value: 0 } },
      fragmentShader: `uniform sampler2D t; uniform vec2 d; uniform float cut; varying vec2 u;
        void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-7;i<=7;i++){ float k=exp(-float(i*i)/18.); vec3 c=texture2D(t,u+d*float(i)).rgb;
        if(cut>0.){ float l=dot(c,vec3(.3,.5,.2)); c*=max(l-cut,0.)/max(l,1e-3); } s+=c*k; w+=k; } gl_FragColor=vec4(s/w,1.); }`,
      depthTest: false, depthWrite: false,
    });
    this.out = new THREE.ShaderMaterial({
      vertexShader: QUAD,
      uniforms: { t: { value: null }, b: { value: null }, ex: { value: 1 }, tint: { value: new THREE.Vector3(1, 1, 1) }, gog: { value: 0 }, scope: { value: 0 }, asp: { value: 1.5 }, dark: { value: 0 }, beam: { value: new THREE.Vector3(.5, .5, 0) }, flash: { value: 0 } },
      fragmentShader: `uniform sampler2D t,b; uniform float ex,gog,scope,asp,dark,flash; uniform vec3 tint,beam; varying vec2 u;
        vec3 tone(vec3 x){ x*=.62; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
        void main(){
          vec3 c=texture2D(t,u).rgb + texture2D(b,u).rgb*.55;
          c*=ex*tint;
          if(dark>0.){ float d=length(vec2((u.x-beam.x)*max(asp,.9),u.y-beam.y)); float b=smoothstep(.37,.06,d)*.9+smoothstep(.62,.1,d)*.22+.07*smoothstep(.2,.24,d)*smoothstep(.3,.25,d);
            c*=mix(vec3(.018,.024,.034),vec3(2.1,1.86,1.46),b*beam.z); }
          if(flash>0.){ float l=dot(c,vec3(.3,.5,.2)); c=mix(c,vec3(l)*vec3(.85,1.02,1.3),flash*.55)*(1.+flash*1.5); }
          if(gog>0.){ float l=dot(c,vec3(.35,.5,.15)); c=mix(c,vec3(l)*vec3(1.35,.82,.42),.72); }
          c=tone(c);
          c=mix(c*12.92, 1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055, step(.0031308,c));
          vec2 q=u-.5; c*=1.-dot(q,q)*.42;
          if(gog>0.){ vec2 g=vec2(q.x*1.02,q.y*1.12); float e=pow(abs(g.x)*2.,5.)+pow(abs(g.y)*2.,5.); c*=1.-smoothstep(.72,1.05,e)*.93; }
          if(scope>0.){ float d=length(vec2(q.x*asp,q.y)); c*=1.-smoothstep(.445,.46,d); }
          float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); c+=(n-.5)*.012;
          gl_FragColor=vec4(c,1.); }`,
      depthTest: false, depthWrite: false,
    });
    const pm = new THREE.PMREMGenerator(r);
    this.env = pm.fromScene(new RoomEnvironment(), .04).texture;
    this.ray = new THREE.Raycaster(); this.ray.layers.enableAll();
    this.w = this.h = 0;
  }

  resize(w, h) {
    const cap = 2.2e6, dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(cap / (w * h)));
    const k = this.res || 1, W = Math.max(2, Math.round(w * dpr * k)), H = Math.max(2, Math.round(h * dpr * k));
    if (W === this.w && H === this.h) return;
    this.w = W; this.h = H;
    this.r.setSize(W, H, false);
    for (const k of ['rtS', 'rtA', 'rtB', 'rtC']) this[k]?.dispose();
    const o = { type: THREE.HalfFloatType, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, generateMipmaps: false };
    this.rtS = new THREE.WebGLRenderTarget(W, H, { ...o, depthBuffer: true });
    this.rtA = new THREE.WebGLRenderTarget(W, H, { ...o, depthBuffer: false });
    const bw = Math.max(2, W >> 2), bh = Math.max(2, H >> 2);
    this.rtB = new THREE.WebGLRenderTarget(bw, bh, { ...o, depthBuffer: false });
    this.rtC = new THREE.WebGLRenderTarget(bw, bh, { ...o, depthBuffer: false });
    this.applyFov();
    this.dirty();
  }

  show(room, view) {
    this.room = room; this.view = view;
    const c = this.camera;
    c.position.copy(view.cam); c.up.set(0, 1, 0); c.lookAt(view.at);
    this.applyFov();
    this.dirty(true);
  }

  applyFov() {
    if (!this.view) return;
    const a = this.w / this.h, base = 1.5, c = this.camera;
    let t = Math.tan(this.view.fov * Math.PI / 360);
    if (a < base) t *= base / a;
    if (this.view.fit) { const [w, h, d] = this.view.fit; t = Math.max(h, w / a) * .55 / d; } // a sheet of paper fills the screen whatever its shape
    c.fov = Math.atan(t) * 360 / Math.PI; c.aspect = a;
    c.clearViewOffset(); c.updateProjectionMatrix(); c.updateMatrixWorld();
  }

  dirty(cut) {
    this.n = 0; if (cut) this.first = true;
    if (!this.raf) this.raf = requestAnimationFrame(() => this.frame());
  }

  frame() {
    this.raf = 0;
    if (!this.room || !this.rtS) return;
    const now = performance.now();
    if (this.n > 6 && this.last) { const dt = now - this.last; if (dt > 90) this.slow = true; }
    this.last = now;
    const total = this.slow ? Math.min(14, this.samples) : this.samples;
    let k = this.n === 0 ? Math.min(4, total) : (this.slow ? 1 : 2);
    while (k-- && this.n < total) this.sample();
    this.present();
    if (this.n < total) this.raf = requestAnimationFrame(() => this.frame());
    else this.last = 0;
  }

  pass(mat, target) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.render(this.quadScene, this.quadCam); }

  sample() {
    const i = this.n + 1, { r, camera: c, room } = this;
    const j = [2, 3, 5, 7, 11, 13].map(b => halton(i, b));
    room.jitter(j);
    c.setViewOffset(this.w, this.h, j[0] - .5, j[1] - .5, this.w, this.h);
    r.setRenderTarget(this.rtS);
    r.setClearColor(room.clear || 0x000000, 1); r.clear();
    r.render(room.scene, c);
    c.clearViewOffset();
    this.mix.uniforms.t.value = this.rtS.texture; this.mix.uniforms.a.value = 1 / i;
    this.pass(this.mix, this.rtA);
    this.n = i;
  }

  present() {
    const b = this.blur.uniforms;
    b.t.value = this.rtA.texture; b.cut.value = 1.15; b.d.value.set(1.6 / this.rtB.width, 0); this.pass(this.blur, this.rtB);
    b.t.value = this.rtB.texture; b.cut.value = 0; b.d.value.set(0, 1.6 / this.rtB.height); this.pass(this.blur, this.rtC);
    const o = this.out.uniforms;
    o.t.value = this.rtA.texture; o.b.value = this.rtC.texture; o.ex.value = (this.room.exposure || 1) * (this.view.ex || (this.view.paper ? 1.75 : this.view.close ? 1.42 : 1.22));
    o.scope.value = this.view.scope ? 1 : 0; o.asp.value = this.w / this.h; o.gog.value = this.goggles ? 1 : 0;
    o.dark.value = this.dark ? 1 : 0; o.beam.value.set(this.bx ?? .5, this.by ?? .5, this.torch ? 1 : 0); o.flash.value = this.flash || 0;
    this.pass(this.out, null);
  }

  // Torch and lightning only change the last pass, so the picture itself is not drawn again.
  aim(x, y) { this.bx = x; this.by = 1 - y; this.touch(); }
  lightning(v) { this.flash = v; this.touch(); }
  touch() { if (this.raf || this.pr || !this.room || !this.rtS) return; this.pr = requestAnimationFrame(() => { this.pr = 0; this.present(); }); }

  // Ray hits under a point given in 0..1 stage coordinates, nearest first, visible things only.
  hits(x, y) {
    this.camera.clearViewOffset(); this.camera.updateMatrixWorld(); this.room.scene.updateMatrixWorld();
    this.ray.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), this.camera);
    return this.ray.intersectObject(this.room.scene, true).filter(h => {
      for (let o = h.object; o; o = o.parent) if (!o.visible) return false;
      return !h.object.userData.ghost;
    });
  }

  // Render one object on a transparent ground, for inventory icons.
  snapshot(obj, size, { yaw = .5, pitch = .35, zoom = 1 } = {}) {
    const s = new THREE.Scene(); s.environment = this.env; s.environmentIntensity = .75;
    const d = new THREE.DirectionalLight(0xfff1dd, 2.4); d.position.set(2, 4, 3); s.add(d);
    s.add(obj); obj.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(obj), c = bb.getCenter(new THREE.Vector3()), R = bb.getSize(new THREE.Vector3()).length() / 2 / zoom;
    const cam = new THREE.OrthographicCamera(-R, R, R, -R, .01, R * 10);
    cam.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(R * 4).add(c); cam.lookAt(c);
    const S = size * 2, rt = new THREE.WebGLRenderTarget(S, S, { type: THREE.FloatType, samples: 0 });
    this.r.setRenderTarget(rt); this.r.setClearColor(0, 0); this.r.clear(); this.r.render(s, cam);
    const px = new Float32Array(S * S * 4); this.r.readRenderTargetPixels(rt, 0, 0, S, S, px); rt.dispose(); this.r.setRenderTarget(null);
    const cv = document.createElement('canvas'); cv.width = cv.height = size;
    const im = new ImageData(size, size), g = v => { v = Math.min(1, Math.max(0, v)); return 255 * (v < .0031 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055); };
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let R0 = 0, G = 0, B = 0, A = 0;
      for (let q = 0; q < 4; q++) { const p = ((S - 1 - (y * 2 + (q >> 1))) * S + x * 2 + (q & 1)) * 4; const a = Math.min(1, px[p + 3]); R0 += px[p] * a; G += px[p + 1] * a; B += px[p + 2] * a; A += a; }
      const o = (y * size + x) * 4; if (A) { im.data[o] = g(R0 / A); im.data[o + 1] = g(G / A); im.data[o + 2] = g(B / A); im.data[o + 3] = 255 * A / 4; }
    }
    cv.getContext('2d').putImageData(im, 0, 0);
    return cv.toDataURL();
  }
}
