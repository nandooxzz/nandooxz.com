// Cena 3D interativa do nando e do Bro nas mesas, girando como um "turntable".
// Modelos, cores e proporções vêm da cena do esquete (Videos Gen/.claude/skills/nandooxz-esquetes/assets/scene.html),
// estilo polido, Modo Verde. Sem cidade, chão grande ou pós-processamento: só os personagens, as mesas e um disco.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const THEME = {
  key: "#bfe9c9", rim: "#00FF1D", screen: "#00FF1D", fill: "#cfe8d2",
  desk: "#031a05", deskLeg: "#010a02", accent: "#00FF1D", floor: "#020a03",
  ui: {
    bg: "#000000", bar: "#021204", ruler: "#010a02", rowA: "#010701", rowB: "#020c03", name: "#031a05",
    text: "rgba(0, 255, 29, 0.7)", dim: "rgba(0, 255, 29, 0.4)",
  },
  bpm: 140,
};
const NANDO = { skin: "#a78b7c", hair: "#3a2b23", shirt: "#0d0d0f", headphones: "#1c1c1f", pants: "#141417", chair: "#0a0d0b" };
const BRO = { neon: "#00FF1D", body: "#005104", eyes: "#000000", mustache: "#000000", hat: "#010a02" };

// pontos que precisam caber no quadro: a borda do disco e um anel na altura do chapéu do Bro
const FIT_MARGIN = 0.94;
const FIT_POINTS: THREE.Vector3[] = [
  ...Array.from({ length: 48 }, (_, i) => new THREE.Vector3(Math.cos((i / 48) * Math.PI * 2) * 1.76, -0.04, Math.sin((i / 48) * Math.PI * 2) * 1.76)),
  ...Array.from({ length: 24 }, (_, i) => new THREE.Vector3(Math.cos((i / 24) * Math.PI * 2) * 0.85, 2.4, Math.sin((i / 24) * Math.PI * 2) * 0.85)),
];

const AUTO_SPEED = 0.35; // rad/s girando sozinho
const IDLE_RESUME = 2.5; // s depois de soltar, volta a girar sozinho

export type TurntableHandle = { dispose: () => void; setActive: (on: boolean) => void };

export function createTurntable(canvas: HTMLCanvasElement, onReady?: () => void): TurntableHandle {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 2, 0.1, 50);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.3;

  const disposables: { dispose: () => void }[] = [pmrem, envTex];
  const track = <T extends { dispose: () => void }>(o: T) => (disposables.push(o), o);
  const mat = (c: THREE.ColorRepresentation, o: THREE.MeshPhysicalMaterialParameters = {}) =>
    track(new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.7, clearcoat: 0.3, clearcoatRoughness: 0.45, sheen: 0.3, sheenRoughness: 0.8, ...o }));
  const geo = <G extends THREE.BufferGeometry>(g: G) => track(g);
  const box = (w: number, h: number, d: number, m: THREE.Material) => new THREE.Mesh(geo(new THREE.BoxGeometry(w, h, d)), m);
  const rbox = (w: number, h: number, d: number, r: number, m: THREE.Material) => new THREE.Mesh(geo(new RoundedBoxGeometry(w, h, d, 5, r)), m);

  // ---------- luz: fica parada enquanto o palco gira ----------
  scene.add(new THREE.HemisphereLight("#d8e0dc", "#000000", 0.35));
  const key = new THREE.DirectionalLight(THEME.key, 0.95);
  key.position.set(3, 5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 1, far: 15 });
  key.shadow.radius = 4;
  key.shadow.bias = -0.0005;
  scene.add(key);
  const rim = new THREE.DirectionalLight(THEME.rim, 1.8);
  rim.position.set(-2, 3, -5);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(THEME.fill, 0.55);
  fill.position.set(0, 2, 6);
  scene.add(fill);

  // tudo que gira fica no palco; o centro da cena fica no eixo
  const stage = new THREE.Group();
  scene.add(stage);
  const world = new THREE.Group();
  world.position.set(0, 0, 0.2);
  stage.add(world);

  // disco do chão, com uma borda neon fina
  const disc = new THREE.Mesh(geo(new THREE.CylinderGeometry(1.75, 1.75, 0.04, 64)), mat(THEME.floor, { roughness: 1, clearcoat: 0 }));
  disc.position.y = -0.02;
  disc.receiveShadow = true;
  stage.add(disc);
  const ringMat = track(new THREE.MeshBasicMaterial({ color: THEME.accent, transparent: true, opacity: 0.55 }));
  const ring = new THREE.Mesh(geo(new THREE.TorusGeometry(1.75, 0.008, 6, 96)), ringMat);
  ring.rotation.x = Math.PI / 2;
  stage.add(ring);

  // ---------- bigode handlebar ----------
  function mustache(color: string, scale: number) {
    const s = new THREE.Shape();
    s.moveTo(0, 0.02);
    s.bezierCurveTo(0.05, 0.06, 0.12, 0.05, 0.16, 0.0);
    s.bezierCurveTo(0.19, -0.03, 0.22, -0.02, 0.23, 0.03);
    s.bezierCurveTo(0.23, -0.05, 0.15, -0.075, 0.09, -0.045);
    s.bezierCurveTo(0.05, -0.025, 0.02, -0.02, 0, -0.01);
    s.bezierCurveTo(-0.02, -0.02, -0.05, -0.025, -0.09, -0.045);
    s.bezierCurveTo(-0.15, -0.075, -0.23, -0.05, -0.23, 0.03);
    s.bezierCurveTo(-0.22, -0.02, -0.19, -0.03, -0.16, 0.0);
    s.bezierCurveTo(-0.12, 0.05, -0.05, 0.06, 0, 0.02);
    const g = geo(new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2, curveSegments: 16 }));
    const m = new THREE.Mesh(g, mat(color, { roughness: 0.7 }));
    m.scale.setScalar(scale);
    return m;
  }

  // ---------- mesas ----------
  for (const x of [-0.65, 0.65]) {
    const g = new THREE.Group();
    const top = box(1.1, 0.06, 0.8, mat(THEME.desk));
    top.position.y = 0.76;
    g.add(top);
    for (const [lx, lz] of [[-0.5, -0.33], [0.5, -0.33], [-0.5, 0.33], [0.5, 0.33]]) {
      const leg = box(0.05, 0.76, 0.05, mat(THEME.deskLeg));
      leg.position.set(lx, 0.38, lz);
      g.add(leg);
    }
    g.position.x = x;
    world.add(g);
  }

  // ---------- nando ----------
  const nando = new THREE.Group();
  nando.position.set(-0.65, 0, -0.55);
  world.add(nando);
  const skinMat = mat(NANDO.skin);
  const shirtMat = mat(NANDO.shirt, { roughness: 0.9 });
  const pantsMat = mat(NANDO.pants, { roughness: 0.9 });

  // posição da cabeça igual à do corpo procedural do esquete (torso inclinado 0.22 rad a partir do quadril)
  const torsoRot = new THREE.Euler(0.22, 0, 0);
  const neckBase = new THREE.Vector3(0, 0.66, 0).applyEuler(torsoRot).add(new THREE.Vector3(0, 0.72, 0));
  const neckTop = neckBase.clone().add(new THREE.Vector3(0, 0.12, 0.02));

  const nHead = new THREE.Group();
  nHead.position.set(0, neckTop.y + 0.2, neckTop.z + 0.02);
  const face = new THREE.Mesh(geo(new THREE.IcosahedronGeometry(0.26, 6)), mat(NANDO.skin, { roughness: 0.55, sheen: 0.6 }));
  face.scale.set(1, 1.12, 0.95);
  nHead.add(face);
  const hair = new THREE.Mesh(geo(new THREE.IcosahedronGeometry(0.27, 6)), mat(NANDO.hair, { roughness: 0.9 }));
  hair.scale.set(1.04, 0.62, 1.0);
  hair.position.set(0, 0.16, -0.03);
  nHead.add(hair);
  const eyeMat = mat("#0a0a0a");
  const nEyes: THREE.Mesh[] = [];
  for (const ex of [-0.09, 0.09]) {
    const e = box(0.05, 0.05, 0.02, eyeMat);
    e.position.set(ex, 0.02, 0.245);
    nHead.add(e);
    nEyes.push(e);
  }
  const brow = box(0.26, 0.025, 0.02, mat(NANDO.hair));
  brow.position.set(0, 0.1, 0.25);
  nHead.add(brow);
  const nStache = mustache(NANDO.hair, 0.55);
  nStache.position.set(0, -0.085, 0.225);
  nHead.add(nStache);
  const phones = new THREE.Group();
  const phonesMat = mat(NANDO.headphones);
  const band = new THREE.Mesh(geo(new THREE.TorusGeometry(0.325, 0.024, 8, 32, Math.PI)), phonesMat);
  band.position.y = 0.02;
  phones.add(band);
  const phoneRingMat = track(new THREE.MeshBasicMaterial({ color: THEME.accent }));
  for (const sx of [-1, 1]) {
    const cup = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.085, 0.085, 0.07, 20)), phonesMat);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(sx * 0.29, 0.0, 0);
    phones.add(cup);
    const r = new THREE.Mesh(geo(new THREE.TorusGeometry(0.06, 0.008, 6, 24)), phoneRingMat);
    r.rotation.y = Math.PI / 2;
    r.position.set(sx * 0.327, 0.0, 0);
    phones.add(r);
  }
  nHead.add(phones);
  nando.add(nHead);

  // pernas e cadeira (o esquete não mostra, mas aqui dá pra ver por trás da mesa)
  const UP = new THREE.Vector3(0, 1, 0);
  function limb(parent: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) {
    const dir = new THREE.Vector3().subVectors(b, a);
    const mesh = new THREE.Mesh(geo(new THREE.CylinderGeometry(r, r, dir.length(), 20)), m);
    mesh.position.copy(a).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
    parent.add(mesh);
    return mesh;
  }
  const shoeMat = mat("#050505");
  for (const sx of [-1, 1]) {
    const hip = new THREE.Vector3(sx * 0.09, 0.71, 0.0);
    const knee = new THREE.Vector3(sx * 0.11, 0.69, 0.34);
    const foot = new THREE.Vector3(sx * 0.11, 0.07, 0.38);
    limb(nando, hip, knee, 0.058, pantsMat);
    limb(nando, knee, foot, 0.048, pantsMat);
    const kneeBall = new THREE.Mesh(geo(new THREE.SphereGeometry(0.058, 20, 12)), pantsMat);
    kneeBall.position.copy(knee);
    nando.add(kneeBall);
    const shoe = rbox(0.1, 0.07, 0.2, 0.03, shoeMat);
    shoe.position.set(foot.x, 0.035, foot.z + 0.04);
    nando.add(shoe);
  }
  const chairMat = mat(NANDO.chair, { roughness: 0.8 });
  const chair = new THREE.Group();
  const seat = rbox(0.5, 0.06, 0.46, 0.025, chairMat);
  seat.position.set(0, 0.64, 0.06);
  chair.add(seat);
  const back = rbox(0.46, 0.46, 0.05, 0.025, chairMat);
  back.position.set(0, 0.98, -0.24);
  back.rotation.x = -0.12;
  chair.add(back);
  const post = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.025, 0.025, 0.56, 12)), chairMat);
  post.position.set(0, 0.34, 0.04);
  chair.add(post);
  const backPost = box(0.04, 0.32, 0.03, chairMat);
  backPost.position.set(0, 0.76, -0.22);
  chair.add(backPost);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const foot = box(0.03, 0.03, 0.26, chairMat);
    foot.position.set(Math.sin(a) * 0.13, 0.04, 0.04 + Math.cos(a) * 0.13);
    foot.rotation.y = a;
    chair.add(foot);
  }
  nando.add(chair);

  // notebook com a tela do FL Studio, redesenhada no tempo
  const laptop = new THREE.Group();
  const lapMat = mat("#111111");
  laptop.add(box(0.5, 0.025, 0.34, lapMat));
  const lid = box(0.5, 0.33, 0.02, lapMat);
  lid.position.set(0, 0.17, 0.16);
  lid.rotation.x = 0.25;
  laptop.add(lid);
  const flCanvas = document.createElement("canvas");
  flCanvas.width = 704;
  flCanvas.height = 432;
  const flTex = track(new THREE.CanvasTexture(flCanvas));
  flTex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(geo(new THREE.PlaneGeometry(0.44, 0.27)), track(new THREE.MeshBasicMaterial({ map: flTex })));
  screen.position.set(0, 0.17, 0.147);
  screen.rotation.set(0.25, Math.PI, 0);
  laptop.add(screen);
  const logoTex = track(new THREE.TextureLoader().load("/vibe/fl-studio-logo.png"));
  logoTex.colorSpace = THREE.SRGBColorSpace;
  const logo = new THREE.Mesh(
    geo(new THREE.PlaneGeometry(0.17, 0.17)),
    track(new THREE.MeshStandardMaterial({ map: logoTex, transparent: true, emissive: 0xffffff, emissiveMap: logoTex, emissiveIntensity: 0.35, roughness: 0.6 })),
  );
  logo.position.set(0, 0.17, 0.173);
  logo.rotation.x = 0.25;
  laptop.add(logo);
  laptop.position.set(-0.65, 0.8, -0.05);
  world.add(laptop);
  const screenLight = new THREE.PointLight(THEME.screen, 0.6, 1.6);
  screenLight.position.set(-0.65, 1.1, -0.2);
  world.add(screenLight);

  const FL_TRACKS = ["kick", "808", "hi-hat", "snare", "melody", "perc"];
  const FL_BARS = 8;
  const flRand = mulberry32(57);
  const flBlocks = FL_TRACKS.map((_, ti) => {
    const out: [number, number, number][] = [];
    for (let b = ti === 4 ? 0 : 1 + Math.floor(flRand() * 2); b < FL_BARS; ) {
      const len = 1 + Math.floor(flRand() * 3);
      out.push([b, Math.min(len, FL_BARS - b), 0.55 + flRand() * 0.45]);
      b += len + (flRand() < 0.3 ? 1 : 0);
    }
    return out;
  });
  const flCtx = flCanvas.getContext("2d")!;
  function drawFL(t: number) {
    const g = flCtx;
    const Wc = 704, Hc = 432, top = 34, left = 112, mixW = 92, rowH = (Hc - top - 26) / FL_TRACKS.length;
    const gridW = Wc - left - mixW, barW = gridW / FL_BARS;
    const U = THEME.ui;
    const beats = (t * THEME.bpm) / 60;
    const pos = (beats / 4) % FL_BARS;
    g.fillStyle = U.bg; g.fillRect(0, 0, Wc, Hc);
    g.fillStyle = U.bar; g.fillRect(0, 0, Wc, top);
    g.fillStyle = THEME.accent;
    g.beginPath(); g.moveTo(14, 9); g.lineTo(30, 17); g.lineTo(14, 25); g.fill();
    g.font = "500 17px 'JetBrains Mono', ui-monospace, monospace";
    g.fillStyle = U.dim;
    g.fillText("playlist - arrangement", 170, 23);
    g.fillStyle = U.ruler; g.fillRect(left, top, gridW, 22);
    g.font = "500 13px 'JetBrains Mono', ui-monospace, monospace";
    for (let b = 0; b < FL_BARS; b++) { g.fillStyle = U.dim; g.fillText(String(b + 1), left + b * barW + 4, top + 16); }
    FL_TRACKS.forEach((name, ti) => {
      const y = top + 22 + ti * rowH;
      g.fillStyle = ti % 2 ? U.rowA : U.rowB; g.fillRect(left, y, gridW, rowH);
      g.fillStyle = U.name; g.fillRect(0, y, left - 2, rowH - 2);
      g.fillStyle = U.text;
      g.font = "500 15px 'JetBrains Mono', ui-monospace, monospace";
      g.fillText(name, 10, y + rowH / 2 + 5);
      for (const [b0, len, k] of flBlocks[ti]) {
        const x = left + b0 * barW + 1, w = len * barW - 2;
        const active = pos >= b0 && pos < b0 + len;
        g.fillStyle = hexA(THEME.accent, active ? 0.85 : 0.35 + 0.25 * k);
        g.fillRect(x, y + 4, w, rowH - 8);
        g.fillStyle = "rgba(0,0,0,0.45)";
        for (let n = 0; n < len * 8; n++) {
          const h = ((n * 7 + ti * 3) % 5) / 5;
          if (4 + n * (barW / 8) > w) break;
          g.fillRect(x + 4 + n * (barW / 8), y + rowH - 8 - (rowH - 14) * (0.25 + h * 0.6), barW / 14, 3);
        }
      }
      g.fillStyle = U.bg; g.fillRect(left, y + rowH - 1, gridW, 1);
    });
    for (let b = 1; b < FL_BARS; b++) { g.fillStyle = U.bg; g.fillRect(left + b * barW, top + 22, 1, Hc - top - 48); }
    const px = left + pos * barW;
    g.fillStyle = THEME.accent; g.fillRect(px - 1, top, 3, Hc - top - 26);
    g.beginPath(); g.moveTo(px - 7, top); g.lineTo(px + 8, top); g.lineTo(px + 1, top + 9); g.fill();
    g.fillStyle = U.bar; g.fillRect(Wc - mixW, top, mixW, Hc - top);
    for (let m = 0; m < 6; m++) {
      const env = Math.exp(-(beats % 1) * (3 + m)) * (0.55 + 0.45 * Math.abs(Math.sin(beats * 0.5 + m * 1.3)));
      const mh = (Hc - top - 60) * Math.min(1, 0.15 + env);
      const mx = Wc - mixW + 8 + m * 14;
      g.fillStyle = U.bg; g.fillRect(mx, top + 14, 9, Hc - top - 60);
      g.fillStyle = THEME.accent; g.fillRect(mx, top + 14 + (Hc - top - 60) - mh, 9, mh);
    }
    g.fillStyle = U.bar; g.fillRect(0, Hc - 26, Wc, 26);
    g.fillStyle = U.dim; g.font = "500 13px 'JetBrains Mono', ui-monospace, monospace";
    g.fillText("@prod.nandooxz", 10, Hc - 8);
    flTex.needsUpdate = true;
  }

  // ---------- o Bro: cubo neon com bigode e chapéu de mago, sentado na mesa ----------
  const neonMat = (o: THREE.MeshPhysicalMaterialParameters = {}) =>
    mat(BRO.body, { emissive: BRO.neon, emissiveIntensity: 0.22, roughness: 0.55, ...o });
  const bro = new THREE.Group();
  const broBody = rbox(0.95, 0.8, 0.8, 0.2, neonMat());
  bro.add(broBody);
  const halo = new THREE.Mesh(
    geo(new RoundedBoxGeometry(1.06, 0.91, 0.91, 5, 0.25)),
    track(new THREE.MeshBasicMaterial({ color: BRO.neon, transparent: true, opacity: 0.12, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false })),
  );
  bro.add(halo);
  const broEyeMat = mat(BRO.eyes);
  const bEyes: THREE.Mesh[] = [];
  for (const ex of [-0.2, 0.2]) {
    const e = rbox(0.1, 0.16, 0.03, 0.012, broEyeMat);
    e.position.set(ex, 0.1, 0.4);
    bro.add(e);
    bEyes.push(e);
  }
  const bArms: THREE.Mesh[] = [];
  const armMat = neonMat({ emissiveIntensity: 0.16 });
  for (const ax of [-0.55, 0.55]) {
    const arm = rbox(0.15, 0.15, 0.42, 0.06, armMat);
    arm.position.set(ax, -0.18, 0.18);
    bro.add(arm);
    bArms.push(arm);
  }
  const bStache = mustache(BRO.mustache, 1.0);
  bStache.position.set(0, -0.08, 0.39);
  bro.add(bStache);
  const hat = new THREE.Group();
  const hatMat = mat(BRO.hat, { roughness: 0.8 });
  hat.add(new THREE.Mesh(geo(new THREE.CylinderGeometry(0.5, 0.52, 0.035, 40)), hatMat));
  const crown = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.12, 0.3, 0.42, 32)), hatMat);
  crown.position.y = 0.22;
  hat.add(crown);
  const hatBand = new THREE.Mesh(
    geo(new THREE.CylinderGeometry(0.29, 0.305, 0.05, 32, 1, true)),
    track(new THREE.MeshBasicMaterial({ color: BRO.neon, side: THREE.DoubleSide })),
  );
  hatBand.position.y = 0.05;
  hat.add(hatBand);
  const tipPivot = new THREE.Group();
  tipPivot.position.y = 0.43;
  tipPivot.rotation.set(-0.7, 0, 0.25);
  const tip = new THREE.Mesh(geo(new THREE.ConeGeometry(0.12, 0.3, 32)), hatMat);
  tip.position.y = 0.15;
  tipPivot.add(tip);
  hat.add(tipPivot);
  hat.position.set(0.02, 0.43, -0.02);
  hat.rotation.z = -0.08;
  bro.add(hat);
  const broBase = new THREE.Vector3(0.65, 1.21, -0.2);
  bro.position.copy(broBase);
  world.add(bro);

  // sombras em tudo que é sólido
  const castAll = (root: THREE.Object3D) =>
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && !(m.material as THREE.Material & { isMeshBasicMaterial?: boolean }).isMeshBasicMaterial) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
  castAll(world);

  // ---------- corpo do nando: rig do Blender, cabeça procedural presa no osso "head" ----------
  let rigMixer: THREE.AnimationMixer | null = null;
  let headbang: THREE.AnimationAction | null = null;
  let disposed = false;
  new GLTFLoader().load(
    "/vibe/nando.glb",
    (g) => {
      if (disposed) return;
      const rig = g.scene;
      nando.add(rig);
      rig.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        const name = (m.material as THREE.Material).name || "";
        m.material = name.startsWith("M_skin") ? skinMat : shirtMat;
        m.castShadow = true;
        m.receiveShadow = true;
      });
      scene.updateMatrixWorld(true);
      const pivot = new THREE.Group();
      nHead.getWorldPosition(pivot.position);
      nHead.getWorldQuaternion(pivot.quaternion);
      scene.add(pivot);
      scene.updateMatrixWorld(true);
      rig.getObjectByName("head")?.attach(pivot);
      pivot.add(nHead);
      nHead.position.set(0, 0, 0);
      nHead.quaternion.identity();
      rigMixer = new THREE.AnimationMixer(rig);
      const clip = g.animations.find((c) => c.name === "headbang") || g.animations[0];
      if (clip) {
        headbang = rigMixer.clipAction(clip);
        headbang.play();
      }
      onReady?.();
    },
    undefined,
    () => onReady?.(),
  );

  // ---------- interação: arrastar gira, toque no personagem faz ele reagir ----------
  let yaw = -0.35;
  let vel = 0; // rad/s depois de soltar (inércia)
  let dragging = false;
  let lastX = 0, lastT = 0, downX = 0, downY = 0, idle = IDLE_RESUME;
  let broJump = -10, nandoNod = -10;
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  const onDown = (e: PointerEvent) => {
    dragging = true;
    lastX = downX = e.clientX;
    downY = e.clientY;
    lastT = performance.now();
    vel = 0;
    canvas.setPointerCapture?.(e.pointerId);
    canvas.style.cursor = "grabbing";
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    const now = performance.now();
    const dx = e.clientX - lastX;
    const d = (dx / Math.max(1, canvas.clientWidth)) * Math.PI * 1.6;
    yaw += d;
    const dt = Math.max(1, now - lastT) / 1000;
    vel = THREE.MathUtils.lerp(vel, d / dt, 0.5);
    lastX = e.clientX;
    lastT = now;
    idle = 0;
  };
  const onUp = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    canvas.style.cursor = "grab";
    if (performance.now() - lastT > 80) vel = 0;
    // toque curto sem arrastar: quem foi tocado reage
    if (Math.hypot(e.clientX - downX, e.clientY - downY) < 6) {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects([bro, nando], true)[0];
      if (hit) {
        let o: THREE.Object3D | null = hit.object;
        while (o && o !== bro && o !== nando) o = o.parent;
        if (o === bro) broJump = clock;
        else nandoNod = clock;
      }
    }
  };
  canvas.style.cursor = "grab";
  canvas.style.touchAction = "pan-y"; // arrastar na horizontal gira; na vertical a página rola
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  // ---------- tamanho ----------
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // enquadra o palco inteiro (disco girando + chapéu do Bro no pulo), em qualquer proporção do quadro:
    // afasta a câmera até todos os pontos de controle caberem, e centraliza na vertical
    const elev = 0.32;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const target = new THREE.Vector3(0, 1.0, 0);
    const v = new THREE.Vector3();
    const place = (dist: number) => {
      camera.position.set(0, target.y + Math.sin(elev) * dist, Math.cos(elev) * dist);
      camera.lookAt(target);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
    };
    const extent = () => {
      let maxX = 0, minY = Infinity, maxY = -Infinity;
      for (const p of FIT_POINTS) {
        v.copy(p).project(camera);
        maxX = Math.max(maxX, Math.abs(v.x));
        minY = Math.min(minY, v.y);
        maxY = Math.max(maxY, v.y);
      }
      return { maxX, minY, maxY };
    };
    let dist = 5;
    for (let pass = 0; pass < 3; pass++) {
      let lo = 2, hi = 40;
      for (let i = 0; i < 24; i++) {
        dist = (lo + hi) / 2;
        place(dist);
        const e = extent();
        if (Math.max(e.maxX, e.maxY, -e.minY) > FIT_MARGIN) lo = dist; else hi = dist;
      }
      dist = hi;
      place(dist);
      const e = extent();
      target.y += ((e.minY + e.maxY) / 2) * dist * tanHalf;
    }
    place(dist);
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // ---------- animação ----------
  let clock = 0;
  let raf = 0;
  let active = true;
  let last = performance.now();
  let flAcc = 1;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    const t = clock;

    if (!dragging) {
      idle += dt;
      vel *= Math.exp(-dt * 3);
      const auto = THREE.MathUtils.smoothstep(idle, IDLE_RESUME * 0.6, IDLE_RESUME) * AUTO_SPEED;
      yaw += (vel + auto) * dt;
    }
    stage.rotation.y = yaw;

    // nando: headbang no tempo da batida (o clip foi animado a 120 BPM)
    if (rigMixer && headbang) {
      const d = headbang.getClip().duration;
      headbang.time = ((t * THEME.bpm) / 120) % d;
      rigMixer.update(0);
    }
    const nod = t - nandoNod < 0.8 ? Math.sin(((t - nandoNod) / 0.8) * Math.PI * 4) * 0.25 * (1 - (t - nandoNod) / 0.8) : 0;
    nHead.rotation.x = Math.sin(t * 0.8) * 0.02 + nod;
    nHead.rotation.y = 0.35;
    const nBlink = t % 4.3 < 0.12 ? 0.15 : 1;
    nEyes.forEach((e) => (e.scale.y = nBlink));

    // Bro: feliz, respirando; toque = pulo com giro
    const jt = t - broJump;
    const jumping = jt >= 0 && jt < 0.7;
    const jk = jumping ? jt / 0.7 : 0;
    const hop = jumping ? Math.sin(jk * Math.PI) * 0.25 : 0;
    const squash = jumping ? Math.sin(jk * Math.PI * 2) * 0.05 : Math.sin(t * 1.3) * 0.008;
    bro.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5);
    bro.position.y = broBase.y + Math.sin(t * 1.3) * 0.012 + hop;
    bro.rotation.y = -0.3 + (jumping ? jk * Math.PI * 2 : 0);
    bEyes.forEach((e) => (e.scale.y = jumping ? 1 : 0.5));
    bArms.forEach((a, i) => (a.rotation.x = jumping ? -Math.sin(jk * Math.PI) * 0.9 : Math.sin(t * 2.3 + i * 1.7) * 0.06));

    // tela do FL a 30 fps basta
    flAcc += dt;
    if (flAcc >= 1 / 30) {
      flAcc = 0;
      drawFL(t);
    }
    renderer.render(scene, camera);
  };

  const setActive = (on: boolean) => {
    if (disposed || on === active) return;
    active = on;
    cancelAnimationFrame(raf);
    if (on) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  raf = requestAnimationFrame(tick);

  return {
    setActive,
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}

function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexA(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}
