import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const G = 9.81;
const CYLINDER_RADIUS = 0.115;
const BALL_RADIUS = 0.105;
const SPHERE_K = 2 / 5; // I/(mr²), katı küre
const clock = new THREE.Clock();

const ui = {
  app: document.querySelector('#app'), hud: document.querySelector('#hud'), xrButtons: document.querySelector('#xrButtons'),
  solidTime: document.querySelector('#solidTime'), hollowTime: document.querySelector('#hollowTime'),
  straightTime: document.querySelector('#straightTime'), convexTime: document.querySelector('#convexTime'), concaveTime: document.querySelector('#concaveTime'),
  cylinderResult: document.querySelector('#cylinderResult'), trackResult: document.querySelector('#trackResult'), xrStatus: document.querySelector('#xrStatus'),
  toast: document.querySelector('#toast'), helpDialog: document.querySelector('#helpDialog')
};

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x091421);
scene.fog = new THREE.Fog(0x091421, 7, 15);

const camera = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, 0.05, 50);
camera.position.set(0, 2.55, 5.1);

// XR locomotion rig: WebXR updates the headset pose on the camera, while
// this parent group provides a lightweight artificial movement offset.
const playerRig = new THREE.Group();
scene.add(playerRig);
playerRig.add(camera);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType('local-floor');
ui.app.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.set(0, 1.0, -2.2);
controls.minDistance = 2.5;
controls.maxDistance = 10;
controls.maxPolarAngle = Math.PI * 0.49;

// --- Işık ve çevre ----------------------------------------------------------
scene.add(new THREE.HemisphereLight(0xbfe0ff, 0x18222e, 1.75));
const key = new THREE.DirectionalLight(0xffffff, 2.2);
key.position.set(2.5, 5.5, 3.5);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.left = -5; key.shadow.camera.right = 5; key.shadow.camera.top = 5; key.shadow.camera.bottom = -5;
scene.add(key);

const environmentGroup = new THREE.Group();
scene.add(environmentGroup);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshStandardMaterial({ color: 0x132030, roughness: 0.92 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
environmentGroup.add(floor);

const grid = new THREE.GridHelper(14, 28, 0x31516d, 0x1d3347);
grid.position.y = 0.006;
environmentGroup.add(grid);

const backWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshStandardMaterial({ color: 0x0d1b2a, roughness: 1 }));
backWall.position.set(0, 3, -6.4);
environmentGroup.add(backWall);

const lab = new THREE.Group();
scene.add(lab);

function makeTable(x, z, width = 2.35, depth = 1.75) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const wood = new THREE.MeshStandardMaterial({ color: 0x775437, roughness: 0.72, metalness: 0.02 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x25303b, roughness: 0.62, metalness: 0.3 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(width, 0.10, depth), wood);
  top.position.y = 0.80;
  top.castShadow = top.receiveShadow = true;
  g.add(top);
  const legGeo = new THREE.BoxGeometry(0.10, 0.78, 0.10);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = new THREE.Mesh(legGeo, dark);
    leg.position.set(sx * (width / 2 - 0.14), 0.39, sz * (depth / 2 - 0.14));
    leg.castShadow = true;
    g.add(leg);
  }
  lab.add(g);
  return g;
}

const table1 = makeTable(-1.45, -2.25, 2.45, 1.85);
const table2 = makeTable(1.45, -2.25, 2.45, 1.85);

function makeTextSprite(text, { color = '#ffffff', bg = 'rgba(7,17,31,.84)', scale = [0.9, 0.24] } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const maxTextWidth = canvas.width - 120;
  let fontSize = 92;
  do {
    ctx.font = `700 ${fontSize}px Arial`;
    fontSize -= 2;
  } while (ctx.measureText(text).width > maxTextWidth && fontSize > 28);

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy?.() || 1;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
  const spr = new THREE.Sprite(mat);
  spr.scale.set(scale[0], scale[1], 1);
  return spr;
}

function makeLabel(parent, text, position, scale = [1.15, .28]) {
  const s = makeTextSprite(text, { scale });
  s.position.copy(position);
  parent.add(s);
  return s;
}

makeLabel(table1, 'MASA 1 · EYLEMSİZLİK MOMENTİ', new THREE.Vector3(0, 1.86, -0.15), [1.95, .34]);
makeLabel(table2, 'MASA 2 · YOL GEOMETRİSİ', new THREE.Vector3(0, 1.86, -0.15), [1.80, .34]);

// --- Masa 1: iki silindir ----------------------------------------------------
const ramp1 = {
  start: new THREE.Vector3(0, 1.62, -0.63),
  end: new THREE.Vector3(0, 0.94, 0.61)
};
const rampDelta = ramp1.end.clone().sub(ramp1.start);
const rampLength = rampDelta.length();
const rampDir = rampDelta.clone().normalize();
const rampAngle = Math.asin(Math.abs(rampDir.y));
const rampWidthAxis = new THREE.Vector3(1, 0, 0);
const rampNormal = new THREE.Vector3().crossVectors(rampWidthAxis, rampDir).normalize();
if (rampNormal.y < 0) rampNormal.negate();
const cylinderRollAxis = new THREE.Vector3(1, 0, 0);
const cylinderBaseQuaternion = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);

function createStraightRamp(parent) {
  const center = ramp1.start.clone().add(ramp1.end).multiplyScalar(0.5);
  const geom = new THREE.BoxGeometry(1.32, 0.075, rampLength);
  const mat = new THREE.MeshStandardMaterial({ color: 0x315f7c, roughness: 0.64, metalness: 0.16 });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.copy(center);
  mesh.rotation.x = rampAngle;
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
createStraightRamp(table1);

const finish1 = new THREE.Mesh(new THREE.BoxGeometry(1.35, .025, .045), new THREE.MeshStandardMaterial({ color: 0xf5cf5b, emissive: 0x4a3400 }));
finish1.position.set(0, .91, .64); table1.add(finish1);

function makeCylinder(kind, laneX, color) {
  const length = .28;
  const shellMat = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.42 });
  let mesh;

  if (kind === 'hollow') {
    const wall = 0.028;
    const innerRadius = CYLINDER_RADIUS - wall;
    const group = new THREE.Group();

    const outerShell = new THREE.Mesh(
      new THREE.CylinderGeometry(CYLINDER_RADIUS, CYLINDER_RADIUS, length, 40, 1, true),
      shellMat
    );
    const innerShell = new THREE.Mesh(
      new THREE.CylinderGeometry(innerRadius, innerRadius, length, 40, 1, true),
      new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.18, side: THREE.BackSide })
    );

    const ringGeo = new THREE.RingGeometry(innerRadius, CYLINDER_RADIUS, 40, 1);
    const ringMat = new THREE.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0.35, side: THREE.DoubleSide });
    const frontRing = new THREE.Mesh(ringGeo, ringMat);
    frontRing.rotation.x = -Math.PI / 2;
    frontRing.position.y = length / 2;
    const backRing = frontRing.clone();
    backRing.position.y = -length / 2;

    group.add(outerShell, innerShell, frontRing, backRing);
    mesh = group;
  } else {
    mesh = new THREE.Mesh(new THREE.CylinderGeometry(CYLINDER_RADIUS, CYLINDER_RADIUS, length, 40), shellMat);
  }

  mesh.userData.interactive = true;
  mesh.userData.action = () => startCylinder(kind);
  mesh.userData.kind = kind;
  mesh.traverse?.((child) => { if (child.isMesh) child.castShadow = child.receiveShadow = true; });
  if (mesh.isMesh) mesh.castShadow = mesh.receiveShadow = true;
  table1.add(mesh);
  return {
    kind, mesh, laneX, k: kind === 'solid' ? 0.5 : 1,
    running: false, finished: false, elapsed: 0, distance: 0, velocity: 0, startAt: 0
  };
}

const cylinders = {
  solid: makeCylinder('solid', -0.34, 0xff8d5f),
  hollow: makeCylinder('hollow', 0.34, 0x64c7ff)
};

makeLabel(table1, 'DOLU', new THREE.Vector3(-0.34, 1.10, -0.74), [.46, .16]);
makeLabel(table1, 'BOŞ', new THREE.Vector3(0.34, 1.10, -0.74), [.46, .16]);

function setCylinderPose(c, s = 0) {
  const t = THREE.MathUtils.clamp(s / rampLength, 0, 1);
  const p = ramp1.start.clone().lerp(ramp1.end, t).addScaledVector(rampNormal, CYLINDER_RADIUS + 0.045);
  p.x = c.laneX;
  c.mesh.position.copy(p);

  const rollQ = new THREE.Quaternion().setFromAxisAngle(cylinderRollAxis, s / CYLINDER_RADIUS);
  c.mesh.quaternion.copy(cylinderBaseQuaternion);
  c.mesh.quaternion.premultiply(rollQ);
}

function resetCylinder(kind) {
  const c = cylinders[kind];
  c.running = c.finished = false; c.elapsed = c.distance = c.velocity = 0;
  setCylinderPose(c, 0);
  ui[kind === 'solid' ? 'solidTime' : 'hollowTime'].textContent = '—';
}
function resetCylinders() {
  resetCylinder('solid'); resetCylinder('hollow');
  ui.cylinderResult.textContent = 'Silindire tıklayarak da bırakabilirsin.';
}

function startCylinder(kind) {
  const c = cylinders[kind];
  if (c.running) return;
  if (c.finished) resetCylinder(kind);
  c.running = true; c.startAt = performance.now();
  toast(`${kind === 'solid' ? 'Dolu' : 'Boş'} silindir bırakıldı.`);
}

function updateCylinder(c, dt) {
  if (!c.running) return;
  const acceleration = G * Math.sin(rampAngle) / (1 + c.k);
  c.elapsed += dt;
  c.velocity += acceleration * dt;
  c.distance += c.velocity * dt;
  if (c.distance >= rampLength) {
    c.distance = rampLength; c.running = false; c.finished = true;
  }
  setCylinderPose(c, c.distance);
  const label = c.kind === 'solid' ? ui.solidTime : ui.hollowTime;
  label.textContent = `${c.elapsed.toFixed(2)} s`;
  if (c.finished) updateCylinderComparison();
}

function updateCylinderComparison() {
  if (!(cylinders.solid.finished && cylinders.hollow.finished)) return;
  const a = cylinders.solid.elapsed, b = cylinders.hollow.elapsed;
  ui.cylinderResult.textContent = `Dolu silindir ${(b - a).toFixed(2)} s daha erken ulaştı. Daha küçük eylemsizlik momenti → daha büyük doğrusal ivme.`;
}

// --- Masa 2: üç farklı yol ---------------------------------------------------
const trackDefs = [
  { id: 'straight', name: 'DÜZ', x: -0.62, color: 0xf0c75e },
  { id: 'convex', name: 'KONVEKS', x: 0, color: 0x5fe0a1 },
  { id: 'concave', name: 'KONKAV', x: 0.62, color: 0xb98cff }
];
const yHigh = 1.59, yLow = 0.94, zBack = -0.66, zFront = 0.62;

function makeCurve(def) {
  const x = def.x;
  const p0 = new THREE.Vector3(x, yHigh, zBack);
  const p3 = new THREE.Vector3(x, yLow, zFront);
  if (def.id === 'convex') return new THREE.CubicBezierCurve3(
    p0, new THREE.Vector3(x, 1.26, -0.30), new THREE.Vector3(x, 1.00, 0.22), p3
  );
  if (def.id === 'concave') return new THREE.CubicBezierCurve3(
    p0, new THREE.Vector3(x, 1.52, -0.30), new THREE.Vector3(x, 1.30, 0.20), p3
  );
  const d = p3.clone().sub(p0);
  return new THREE.CubicBezierCurve3(p0, p0.clone().addScaledVector(d, 1/3), p0.clone().addScaledVector(d, 2/3), p3);
}

function ribbonFromCurve(curve, width, color) {
  const steps = 42;
  const positions = [], indices = [];
  for (let i=0; i<=steps; i++) {
    const u = i/steps;
    const p = curve.getPoint(u);
    positions.push(p.x-width/2, p.y, p.z, p.x+width/2, p.y, p.z);
  }
  for (let i=0; i<steps; i++) {
    const a=i*2,b=a+1,c=a+2,d=a+3;
    indices.push(a,c,b,b,c,d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions,3));
  geo.setIndex(indices); geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness:.52, metalness:.10, side:THREE.DoubleSide }));
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

const tracks = {};
for (const def of trackDefs) {
  const curve = makeCurve(def);
  const ramp = ribbonFromCurve(curve, .36, def.color);
  table2.add(ramp);
  const lengths = curve.getLengths(240);
  const totalLength = lengths[lengths.length - 1];
  tracks[def.id] = { ...def, curve, lengths, totalLength, ramp };
  makeLabel(table2, def.name, new THREE.Vector3(def.x, 1.08, -0.79), [.48, .15]);
}

const finish2 = new THREE.Mesh(new THREE.BoxGeometry(1.55,.026,.045), new THREE.MeshStandardMaterial({ color:0xffffff, emissive:0x202020 }));
finish2.position.set(0,.91,.65); table2.add(finish2);

const ball = new THREE.Mesh(new THREE.SphereGeometry(BALL_RADIUS, 28, 18), new THREE.MeshStandardMaterial({ color:0xfff1dc, roughness:.28, metalness:.18 }));
ball.castShadow = true;
ball.userData.interactive = true;
ball.userData.action = () => startTrack(selectedTrack);
table2.add(ball);

let selectedTrack = 'straight';
const ballState = { running:false, finished:false, elapsed:0, distance:0, velocity:0, trackId:'straight', rotationAxis:new THREE.Vector3(1,0,0) };

function distanceToU(track, distance) {
  const target = THREE.MathUtils.clamp(distance, 0, track.totalLength);
  const arr = track.lengths;
  let lo = 0, hi = arr.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] < target) lo = mid + 1; else hi = mid;
  }
  const i = Math.max(1, lo);
  const l0 = arr[i-1], l1 = arr[i];
  const f = l1 === l0 ? 0 : (target - l0)/(l1-l0);
  return ((i-1)+f)/(arr.length-1);
}

function setBallPose(trackId, distance = 0) {
  const tr = tracks[trackId];
  const u = distanceToU(tr, distance);
  const p = tr.curve.getPoint(u);
  const tangent = tr.curve.getTangent(u).normalize();
  ball.position.copy(p).add(new THREE.Vector3(0, BALL_RADIUS + .025, 0));
  return tangent;
}

function selectTrack(id, announce = true) {
  selectedTrack = id;
  document.querySelectorAll('.track-card').forEach(el => el.classList.toggle('selected', el.dataset.track === id));
  if (!ballState.running) {
    ballState.trackId = id; ballState.finished = false; ballState.distance = ballState.velocity = ballState.elapsed = 0;
    ball.quaternion.identity(); setBallPose(id,0);
  }
  if (announce) ui.trackResult.textContent = `${tracks[id].name} pist seçildi. Topu bırakmaya hazır.`;
}

function resetBall() {
  ballState.running = ballState.finished = false; ballState.elapsed = ballState.distance = ballState.velocity = 0;
  ball.quaternion.identity(); setBallPose(selectedTrack,0);
  ui.trackResult.textContent = `${tracks[selectedTrack].name} pist seçildi. Top başlangıca alındı.`;
}

function startTrack(id) {
  if (!tracks[id]) return;
  if (ballState.running) return;
  selectTrack(id, false);
  if (ballState.finished) resetBall();
  ballState.trackId = id; ballState.running = true;
  toast(`${tracks[id].name} pistte top bırakıldı.`);
}

function updateBall(dt) {
  if (!ballState.running) return;
  const tr = tracks[ballState.trackId];
  const u = distanceToU(tr, ballState.distance);
  const tangent = tr.curve.getTangent(u).normalize();
  const a = Math.max(0, -G * tangent.y / (1 + SPHERE_K));
  ballState.elapsed += dt;
  ballState.velocity += a * dt;
  const ds = ballState.velocity * dt;
  ballState.distance += ds;
  if (ballState.distance >= tr.totalLength) {
    ballState.distance = tr.totalLength; ballState.running = false; ballState.finished = true;
  }
  const tangentNow = setBallPose(ballState.trackId, ballState.distance);
  const rollAxis = new THREE.Vector3(tangentNow.z, 0, -tangentNow.x).normalize();
  if (rollAxis.lengthSq() > .1) ball.rotateOnWorldAxis(rollAxis, ds / BALL_RADIUS);
  ui[`${ballState.trackId}Time`].textContent = `${ballState.elapsed.toFixed(2)} s`;
  if (ballState.finished) {
    ui.trackResult.textContent = `${tr.name} pist: ${ballState.elapsed.toFixed(2)} s. Başka bir pist seçerek aynı topu karşılaştır.`;
    updateTrackComparison();
  }
}

function updateTrackComparison() {
  const times = trackDefs.map(d => ({ id:d.id, name:d.name, value: parseFloat(ui[`${d.id}Time`].textContent) })).filter(x => Number.isFinite(x.value));
  if (times.length < 2) return;
  times.sort((a,b)=>a.value-b.value);
  const best = times[0];
  ui.trackResult.textContent += ` Şu ana kadar en hızlı: ${best.name} (${best.value.toFixed(2)} s).`;
}

selectTrack('straight', false);
resetCylinders();

// --- 3B fiziksel düğmeler ----------------------------------------------------
const interactives = [];
function registerInteractive(obj, action) {
  obj.userData.interactive = true; obj.userData.action = action;
  interactives.push(obj);
}
for (const c of Object.values(cylinders)) {
  c.mesh.traverse(o => { if (o.isMesh) registerInteractive(o, () => startCylinder(c.kind)); });
}
registerInteractive(ball, () => startTrack(selectedTrack));

function make3DButton(parent, text, pos, color, action, width=.46) {
  const group = new THREE.Group();
  group.position.copy(pos);
  const base = new THREE.Mesh(new THREE.BoxGeometry(width,.075,.22), new THREE.MeshStandardMaterial({ color, roughness:.4, metalness:.25 }));
  base.castShadow = true;
  group.add(base);
  const label = makeTextSprite(text, { bg:'rgba(0,0,0,0)', scale:[width*.9,.11] });
  label.position.set(0,.065,.01); label.rotation.x = -Math.PI/2;
  group.add(label);
  parent.add(group);
  registerInteractive(base, action);
  return group;
}

make3DButton(table1, 'YARIŞ', new THREE.Vector3(-.38,.89,.83), 0x14836c, () => { resetCylinders(); startCylinder('solid'); startCylinder('hollow'); }, .58);
make3DButton(table1, 'RESET', new THREE.Vector3(.38,.89,.83), 0x6d3f46, resetCylinders, .58);

for (const def of trackDefs) {
  make3DButton(table2, def.name, new THREE.Vector3(def.x,.89,.84), def.color, () => { selectTrack(def.id); startTrack(def.id); }, .48);
}

// --- Mouse / touch raycast ---------------------------------------------------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown', (e) => {
  if (renderer.xr.isPresenting) return;
  pointer.x = (e.clientX / innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactives, true);
  const hit = hits.find(h => h.object.userData?.interactive);
  if (hit?.object.userData.action) hit.object.userData.action();
});

// --- XR controller ray interaction + joystick locomotion ---------------------
const tempMatrix = new THREE.Matrix4();
const xrControllers = [];

for (let i=0; i<2; i++) {
  const controller = renderer.xr.getController(i);
  xrControllers.push(controller);

  controller.addEventListener('connected', (event) => {
    controller.userData.inputSource = event.data;
  });
  controller.addEventListener('disconnected', () => {
    controller.userData.inputSource = null;
  });

  controller.addEventListener('selectstart', () => {
    tempMatrix.identity().extractRotation(controller.matrixWorld);
    raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
    raycaster.ray.direction.set(0,0,-1).applyMatrix4(tempMatrix);
    const hits = raycaster.intersectObjects(interactives, true);
    const hit = hits.find(h => h.object.userData?.interactive);
    if (hit?.object.userData.action) hit.object.userData.action();
  });

  const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0), new THREE.Vector3(0,0,-1)]);
  const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color:0x9dd8ff }));
  line.scale.z = 3.5;
  controller.add(line);
  playerRig.add(controller);
}

const XR_MOVE_SPEED = 1.35; // metre/saniye, rahat laboratuvar hareketi
const XR_STICK_DEADZONE = 0.16;
const xrForward = new THREE.Vector3();
const xrRight = new THREE.Vector3();
const xrMove = new THREE.Vector3();

function getThumbstickAxes(gamepad) {
  const axes = gamepad?.axes;
  if (!axes || axes.length < 2) return null;

  // WebXR "xr-standard" kontrolcülerde Quest Touch thumbstick çoğunlukla 2/3'tedir.
  // Bazı tarayıcı/cihaz eşlemelerinde 0/1 kullanıldığı için güvenli fallback bırakıyoruz.
  if (axes.length >= 4) {
    const secondaryMagnitude = Math.hypot(axes[2] || 0, axes[3] || 0);
    const primaryMagnitude = Math.hypot(axes[0] || 0, axes[1] || 0);
    if (secondaryMagnitude >= primaryMagnitude || secondaryMagnitude > XR_STICK_DEADZONE) {
      return { x: axes[2] || 0, y: axes[3] || 0 };
    }
  }
  return { x: axes[0] || 0, y: axes[1] || 0 };
}

function updateXRLocomotion(dt) {
  if (!renderer.xr.isPresenting) return;

  // Öncelik sol kontrolcüde; yoksa gamepad sunan ilk kontrolcüyü kullan.
  let source = xrControllers
    .map(c => c.userData.inputSource)
    .find(input => input?.handedness === 'left' && input.gamepad);
  if (!source) {
    source = xrControllers.map(c => c.userData.inputSource).find(input => input?.gamepad);
  }
  if (!source?.gamepad) return;

  const stick = getThumbstickAxes(source.gamepad);
  if (!stick) return;

  let x = Math.abs(stick.x) >= XR_STICK_DEADZONE ? stick.x : 0;
  let y = Math.abs(stick.y) >= XR_STICK_DEADZONE ? stick.y : 0;
  if (x === 0 && y === 0) return;

  // Analog kuvvetini 1'i aşmayacak şekilde normalize et.
  const magnitude = Math.min(1, Math.hypot(x, y));
  const inputLength = Math.hypot(x, y) || 1;
  x = (x / inputLength) * magnitude;
  y = (y / inputLength) * magnitude;

  // Hareket yönünü kullanıcının baktığı yatay yöne göre hesapla.
  const xrCamera = renderer.xr.getCamera(camera);
  xrForward.set(0, 0, -1).applyQuaternion(xrCamera.quaternion);
  xrForward.y = 0;
  if (xrForward.lengthSq() < 1e-6) xrForward.set(0, 0, -1);
  xrForward.normalize();

  // Yatay ileri vektöründen sağ yönünü üret.
  xrRight.set(-xrForward.z, 0, xrForward.x).normalize();

  xrMove.set(0, 0, 0)
    .addScaledVector(xrRight, x)
    .addScaledVector(xrForward, -y);

  if (xrMove.lengthSq() > 1) xrMove.normalize();
  playerRig.position.addScaledVector(xrMove, XR_MOVE_SPEED * dt);
  playerRig.position.y = 0;
}

// --- XR düğmeleri ve AR davranışı -------------------------------------------
function makeXRModeButton(mode, startLabel, stopLabel) {
  const button = document.createElement('button');
  button.className = 'xr-mode-btn';
  button.textContent = `${startLabel} kontrol ediliyor…`;
  button.disabled = true;
  let currentSession = null;

  navigator.xr.isSessionSupported(mode).then((supported) => {
    button.disabled = !supported;
    button.textContent = supported ? startLabel : `${startLabel} desteklenmiyor`;
  }).catch(() => {
    button.disabled = true;
    button.textContent = `${startLabel} kullanılamıyor`;
  });

  button.addEventListener('click', async () => {
    if (currentSession) {
      await currentSession.end();
      return;
    }
    try {
      // Deney masaları gerçek/virtual zemine göre konumlandığı için local-floor zorunlu.
      renderer.xr.setReferenceSpaceType('local-floor');
      const sessionInit = mode === 'immersive-ar'
        ? { requiredFeatures:['local-floor'], optionalFeatures:['dom-overlay'], domOverlay:{ root:document.body } }
        : { requiredFeatures:['local-floor'], optionalFeatures:['bounded-floor','hand-tracking'] };
      const session = await navigator.xr.requestSession(mode, sessionInit);
      currentSession = session;
      button.textContent = stopLabel;
      session.addEventListener('end', () => {
        currentSession = null;
        button.textContent = startLabel;
      }, { once:true });
      await renderer.xr.setSession(session);
    } catch (err) {
      console.warn('XR session error:', err);
      toast(`${startLabel} başlatılamadı: ${err?.message || 'izin / cihaz desteğini kontrol et'}`);
    }
  });
  return button;
}

function setupXRButtons() {
  if (!navigator.xr) {
    ui.xrStatus.textContent = 'WebXR bu tarayıcıda kullanılamıyor.';
    return;
  }
  ui.xrButtons.appendChild(makeXRModeButton('immersive-vr', 'VR’A GİR', 'VR’DAN ÇIK'));
  ui.xrButtons.appendChild(makeXRModeButton('immersive-ar', 'MR / AR', 'MR / AR’DAN ÇIK'));
  Promise.all([
    navigator.xr.isSessionSupported('immersive-vr').catch(()=>false),
    navigator.xr.isSessionSupported('immersive-ar').catch(()=>false)
  ]).then(([vrOk, arOk]) => {
    ui.xrStatus.textContent = `WebXR: ${vrOk ? 'VR ✓' : 'VR —'} · ${arOk ? 'MR/AR ✓' : 'MR/AR —'}`;
  });
}
setupXRButtons();

renderer.xr.addEventListener('sessionstart', () => {
  playerRig.position.set(0, 0, 0);
  const session = renderer.xr.getSession();
  const isAR = session?.environmentBlendMode && session.environmentBlendMode !== 'opaque';
  environmentGroup.visible = !isAR;
  scene.background = isAR ? null : new THREE.Color(0x091421);
  scene.fog = isAR ? null : new THREE.Fog(0x091421, 7, 15);
  ui.hud.style.opacity = isAR ? '.72' : '1';
});
renderer.xr.addEventListener('sessionend', () => {
  playerRig.position.set(0, 0, 0);
  environmentGroup.visible = true;
  scene.background = new THREE.Color(0x091421);
  scene.fog = new THREE.Fog(0x091421, 7, 15);
  ui.hud.style.opacity = '1';
});

// --- UI ----------------------------------------------------------------------
document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
  const t1 = tab.dataset.tab === 'table1';
  document.querySelector('#table1Panel').classList.toggle('active', t1);
  document.querySelector('#table2Panel').classList.toggle('active', !t1);
  if (!renderer.xr.isPresenting) focusTable(t1 ? 1 : 2);
}));

document.querySelector('#releaseSolid').onclick = () => startCylinder('solid');
document.querySelector('#releaseHollow').onclick = () => startCylinder('hollow');
document.querySelector('#raceCylinders').onclick = () => { resetCylinders(); startCylinder('solid'); startCylinder('hollow'); };
document.querySelector('#resetCylinders').onclick = resetCylinders;
document.querySelector('#runSelectedTrack').onclick = () => startTrack(selectedTrack);
document.querySelector('#resetBall').onclick = resetBall;
document.querySelectorAll('.track-card').forEach(el => el.addEventListener('click', () => selectTrack(el.dataset.track)));
document.querySelector('#helpBtn').onclick = () => ui.helpDialog.showModal();
document.querySelector('#closeHelp').onclick = () => ui.helpDialog.close();

let focusTween = null;
function focusTable(which) {
  const targetX = which === 1 ? -1.45 : 1.45;
  focusTween = {
    start: performance.now(), duration: 650,
    fromPos: camera.position.clone(), toPos: new THREE.Vector3(targetX * .35, 2.35, 4.35),
    fromTarget: controls.target.clone(), toTarget: new THREE.Vector3(targetX, 1.15, -2.25)
  };
}
function updateFocusTween(now) {
  if (!focusTween) return;
  const u = Math.min(1, (now-focusTween.start)/focusTween.duration);
  const e = u < .5 ? 2*u*u : 1 - Math.pow(-2*u+2,2)/2;
  camera.position.lerpVectors(focusTween.fromPos, focusTween.toPos, e);
  controls.target.lerpVectors(focusTween.fromTarget, focusTween.toTarget, e);
  if (u >= 1) focusTween = null;
}

let toastTimer;
function toast(message) {
  ui.toast.textContent = message; ui.toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => ui.toast.classList.remove('show'), 1600);
}

window.addEventListener('resize', () => {
  camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
});

// Clamp dt; XR tab switching / backgrounding should not teleport objects.
renderer.setAnimationLoop((time) => {
  const dt = Math.min(clock.getDelta(), 1/30);
  updateCylinder(cylinders.solid, dt);
  updateCylinder(cylinders.hollow, dt);
  updateBall(dt);
  updateXRLocomotion(dt);
  if (!renderer.xr.isPresenting) {
    updateFocusTween(time);
    controls.update();
  }
  renderer.render(scene, camera);
});
