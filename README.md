# WebXR Physics Lab

A lightweight, browser-based collection of interactive **MR/VR physics experiments** built with **Three.js** and the **WebXR Device API**.

The goal of this repository is to show how small educational XR experiments can be created with standard web technologies, hosted as static files, and opened directly in a browser or compatible headset such as **Meta Quest 3**.

The repository is intended both as a usable experiment collection and as a reference for developers, educators, and students who want to build similar WebXR learning experiences.

---

## Experiments

The repository may contain multiple independent physics experiments.

### Rolling Motion and Inclined Planes

A two-table experiment for exploring rolling motion.

- Compare a solid cylinder and a hollow cylinder rolling down the same incline.
- Compare the travel time of a sphere on straight, convex, and concave tracks.
- Includes timers, reset controls, desktop interaction, and basic VR controller interaction.

More experiments can be added as separate scenes, modules, or pages.

---

## Technology

The project is intentionally lightweight.

Core technologies:

- HTML5
- CSS3
- JavaScript ES Modules
- Three.js
- WebGL
- WebXR Device API

The repository avoids requiring a full game engine or complex build system for simple experiments.

For many educational simulations, the physics can be implemented directly with equations and small numerical integrations instead of adding a large general-purpose physics engine.

---

## How the Project Is Built

This section provides a short guide for anyone who wants to understand the structure or use the project as inspiration for their own experiments.

### 1. Create a Basic Three.js Scene

A typical experiment begins with the standard Three.js components:

```js
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.05,
  50
);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.xr.enabled = true;

document.body.appendChild(renderer.domElement);
```

The scene then receives lights, a floor, experiment tables, ramps, objects, and other visual elements.

---

### 2. Use Real-World Scale

For XR scenes, it is useful to think in meters.

For example:

```js
table.position.y = 0.8;
```

This places the table approximately 80 cm above the virtual floor.

Using realistic dimensions makes the experiment feel much more natural when viewed inside a headset.

A useful rule is:

```text
1 Three.js unit ≈ 1 meter
```

---

### 3. Build Experiment Objects from Simple Geometry

Many educational experiments do not require external 3D models.

Three.js primitives are often enough:

```js
new THREE.BoxGeometry(...)
new THREE.CylinderGeometry(...)
new THREE.SphereGeometry(...)
new THREE.PlaneGeometry(...)
```

This keeps the project small, fast to load, and easy to modify.

External GLTF/GLB models can still be added when more visual detail is needed.

---

### 4. Keep Physics Separate from Rendering

A useful pattern is to keep the physics state independent from the Three.js mesh.

Example:

```js
const state = {
  velocity: 0,
  distance: 0,
  elapsed: 0,
  running: false
};
```

Each animation frame:

1. Update the physics values.
2. Calculate the new position.
3. Apply that position to the Three.js object.
4. Update the UI.

For simple demonstrations, this is often easier to understand than coupling everything to a physics engine.

---

### 5. Implement the Physics Model

Choose the simplest model that correctly demonstrates the concept being taught.

For example, rolling motion can be calculated using:

```text
a = g sin(theta) / (1 + I / mr²)
```

For curved paths, the tangent of the curve can be sampled and the component of gravity along the tangent can be integrated over time.

This makes it possible to create physically meaningful motion without pre-rendered animation.

For more complex experiments involving collisions, joints, stacking, or many rigid bodies, a physics library such as Rapier, Cannon-es, or Ammo.js may be more appropriate.

---

### 6. Create Interaction with Raycasting

Desktop interaction can be implemented with a standard Three.js `Raycaster`.

The same idea can also be used with WebXR controllers.

Typical flow:

```text
Controller
    ↓
Ray
    ↓
Interactive object
    ↓
Trigger / select
    ↓
Run experiment action
```

Each clickable object can store its own action:

```js
mesh.userData.action = () => {
  startExperiment();
};
```

This makes it easy to reuse the same interaction logic for buttons, balls, cylinders, switches, and other experiment objects.

---

### 7. Add WebXR

Three.js provides WebXR support through the renderer:

```js
renderer.xr.enabled = true;
```

A VR session can be requested with:

```js
navigator.xr.requestSession("immersive-vr");
```

For mixed reality / passthrough capable devices:

```js
navigator.xr.requestSession("immersive-ar");
```

Remote WebXR experiences normally need to be served over **HTTPS**.

---

### 8. Add Simple VR Locomotion

For small educational environments, locomotion does not need to be complicated.

A simple approach is to read the thumbstick axes from the XR controller gamepad and move a parent `Group` that contains the XR camera and controllers.

Conceptually:

```text
Player Rig
├── XR Camera
├── Left Controller
└── Right Controller
```

Moving the rig moves the user through the virtual environment while preserving head and controller tracking.

Teleportation can also be implemented with a raycast against the floor, but smooth joystick movement is often sufficient for compact laboratory scenes.

---

### 9. Keep UI and Experiment State Simple

A useful architecture for a small experiment is:

```text
Scene
├── Environment
├── Experiment
│   ├── Geometry
│   ├── Interactive Objects
│   └── Physics State
├── XR Controllers
└── HTML HUD
```

HTML can be used for:

- Timers
- Instructions
- Experiment selection
- Reset buttons
- Results
- Help panels

3D buttons can be added when interaction inside VR is important.

---

## Creating a New Experiment

A simple workflow for adding another experiment to the repository:

1. Define the learning objective.
2. Decide which physical quantities must be simulated.
3. Create the scene using simple Three.js geometry.
4. Store experiment variables in a small state object.
5. Write the physics update function.
6. Connect the state to the 3D objects.
7. Add reset and start controls.
8. Add raycast interaction.
9. Test on desktop first.
10. Enable and test WebXR.
11. Check scale and readability inside the headset.
12. Deploy the static files over HTTPS.

A useful design principle is to simulate only what is needed for the learning objective.

A smaller and clearer model is often better than a technically complex simulation that hides the underlying concept.

---

## Suggested Experiment Structure

As the repository grows, experiments can be organized like this:

```text
/
├── index.html
├── src/
│   ├── core/
│   │   ├── xr.js
│   │   ├── interaction.js
│   │   └── locomotion.js
│   │
│   ├── experiments/
│   │   ├── rolling-motion/
│   │   ├── projectile-motion/
│   │   ├── forces/
│   │   └── optics/
│   │
│   └── styles/
│
├── assets/
├── README.md
└── THIRD_PARTY.md
```

Shared XR, interaction, UI, and locomotion code can then be reused by multiple experiments.

---

## Running Locally

No build step is required for the current lightweight setup.

A simple local server can be used.

### Python

```bash
python -m http.server 8080
```

Then open:

```text
http://localhost:8080
```

Do not open the project directly with `file://` if ES modules are being used.

---

## Hosting

The project can be deployed to any static hosting provider.

Examples:

- GitHub Pages
- Cloudflare Pages
- Netlify
- Vercel
- Any HTTPS-enabled static web server

WebXR sessions should be served through HTTPS when accessed remotely.

---

## Meta Quest

For Meta Quest devices:

1. Deploy the project to an HTTPS URL.
2. Open the URL in Meta Quest Browser.
3. Enter VR from the experiment interface.
4. Use the controllers to interact with supported experiment elements.

Depending on the experiment, interaction may include:

- Controller ray selection
- Trigger input
- Thumbstick locomotion
- Physical room-scale movement

---

## Design Principles

Experiments in this repository should aim to remain:

- Lightweight
- Easy to host
- Easy to understand
- Easy to modify
- Fast to load
- Browser-first
- XR-compatible
- Educationally focused

Prefer simple geometry and clear physics models unless additional complexity is genuinely needed.

---

## Browser Compatibility

Desktop mode should work in modern browsers with WebGL support.

Immersive WebXR functionality depends on the browser and XR device.

The repository is primarily designed with modern standalone WebXR headsets in mind.

---

## Contributing

Contributions, experiment ideas, improvements, and alternative implementations are welcome.

If you add a new experiment, consider documenting:

- Learning objective
- Physics assumptions
- Controls
- Main equations
- XR interaction method
- Known limitations

This makes each experiment useful not only as a demo, but also as a learning resource for future contributors.

---

## License

Choose a license based on how you want the repository to be reused.

For an open-source educational example, the **MIT License** is a common choice.

## Proje hafızası — TahaMCP v1.0

Ortak proje hafızası protokolü: TahaMCP v1.0 (sahip yönetimli).

- [Ajan başlangıcı](AGENTS.md)
- [Proje durumu](STATUS.md)
- [Bağlam ve dosya dizini](INDEX.md)
- [Kararlar](DECISIONS.md)
- [Medya kayıtları](MEDIA.md)

Mevcut proje kuralları, iş emirleri ve teknik kaynaklar geçerlidir. Bu bölüm bir dağıtım veya ürün sürümü değişikliği değildir.
