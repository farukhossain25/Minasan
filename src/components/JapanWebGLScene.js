import * as THREE from 'three';

const RED = 0xd9483b;
const DARK_RED = 0xa92f2c;
const WOOD = 0x6b4535;

function material(color, options = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0.02, ...options });
}

function mesh(geometry, mat, parent, position = [0, 0, 0], cast = true, receive = true) {
  const item = new THREE.Mesh(geometry, mat);
  item.position.set(...position);
  item.castShadow = cast;
  item.receiveShadow = receive;
  parent.add(item);
  return item;
}

function box(parent, size, color, position, options) {
  return mesh(new THREE.BoxGeometry(...size), material(color, options), parent, position);
}

function cylinder(parent, radii, height, color, position, options) {
  const [top, bottom = top, segments = 32] = radii;
  return mesh(new THREE.CylinderGeometry(top, bottom, height, segments), material(color, options), parent, position);
}

function createTorii(world, x, z, scale = 1) {
  const group = new THREE.Group();
  box(group, [0.2, 2.15, 0.2], RED, [-0.9, 1.08, 0]);
  box(group, [0.2, 2.15, 0.2], DARK_RED, [0.9, 1.08, 0]);
  box(group, [0.34, 0.16, 0.36], DARK_RED, [-0.9, 0.08, 0]);
  box(group, [0.34, 0.16, 0.36], DARK_RED, [0.9, 0.08, 0]);
  box(group, [2.45, 0.2, 0.28], RED, [0, 2.14, 0]);
  box(group, [2.75, 0.16, 0.36], DARK_RED, [0, 2.35, 0]);
  box(group, [2.2, 0.13, 0.22], RED, [0, 1.75, 0]);
  box(group, [0.24, 0.42, 0.18], 0x2d2933, [0, 1.99, 0.03]);
  const cap = box(group, [2.95, 0.1, 0.42], RED, [0, 2.47, 0]);
  cap.rotation.z = -0.018;
  group.position.set(x, 0.15, z);
  group.scale.setScalar(scale);
  group.rotation.y = -0.18;
  world.add(group);
  return group;
}

function createPagoda(world, x, z, scale = 1) {
  const group = new THREE.Group();
  for (let level = 0; level < 3; level += 1) {
    const y = 0.45 + level * 0.84;
    const width = 1.2 - level * 0.15;
    box(group, [width, 0.63, width], 0xecd4ad, [0, y, 0]);
    box(group, [width * 0.35, 0.48, 0.05], WOOD, [0, y - 0.02, width / 2 + 0.02]);
    const roof = mesh(new THREE.ConeGeometry(width * 0.96, 0.46, 4), material(0x36313e), group, [0, y + 0.5, 0]);
    roof.rotation.y = Math.PI / 4;
    box(group, [width * 1.35, 0.08, width * 1.35], 0x7e4339, [0, y + 0.3, 0]);
  }
  cylinder(group, [0.05], 0.65, 0xb48845, [0, 3.05, 0]);
  const jewel = mesh(new THREE.SphereGeometry(0.11, 16, 12), material(0xf2c66d, { metalness: 0.55, roughness: 0.25 }), group, [0, 3.39, 0]);
  jewel.castShadow = true;
  group.position.set(x, 0.15, z);
  group.scale.setScalar(scale);
  world.add(group);
  return group;
}

function createMountain(world) {
  const group = new THREE.Group();
  mesh(new THREE.ConeGeometry(2.25, 3.5, 64), material(0x665978, { roughness: 0.94 }), group, [0, 1.75, 0]);
  const snow = mesh(new THREE.ConeGeometry(1.02, 1.25, 64), material(0xfff7e8, { roughness: 0.88 }), group, [0, 2.89, 0]);
  snow.scale.set(1, 0.72, 1);
  const shade = mesh(new THREE.ConeGeometry(2.27, 3.52, 64), material(0x3c3451, { transparent: true, opacity: 0.16, side: THREE.BackSide }), group, [0, 1.75, 0], false, false);
  shade.rotation.y = -0.55;
  group.position.set(1.45, 0.1, -1.15);
  world.add(group);
  return group;
}

function createTree(world, x, z, scale = 1) {
  const group = new THREE.Group();
  cylinder(group, [0.1, 0.16], 1.1, WOOD, [0, 0.55, 0]);
  const blossom = material(0xf2a8ba, { roughness: 0.9 });
  [
    [0, 1.35, 0, 0.74], [-0.45, 1.2, 0.02, 0.5], [0.43, 1.25, 0.1, 0.54],
    [0.08, 1.55, -0.12, 0.5], [-0.12, 1.18, 0.38, 0.43],
  ].forEach(([cx, cy, cz, radius]) => {
    const crown = mesh(new THREE.IcosahedronGeometry(radius, 3), blossom, group, [cx, cy, cz]);
    crown.rotation.set(cx, cy, cz);
  });
  group.position.set(x, 0.15, z);
  group.scale.setScalar(scale);
  world.add(group);
  return group;
}

function createCloud(world, x, y, z, scale = 1) {
  const group = new THREE.Group();
  const cloudMaterial = material(0xffffff, { transparent: true, opacity: 0.83, depthWrite: false });
  [[0, 0, 0, 0.65], [0.65, 0.05, 0, 0.47], [-0.6, -0.02, 0, 0.42], [0.12, 0.28, 0, 0.48]].forEach(([cx, cy, cz, radius]) => {
    mesh(new THREE.SphereGeometry(radius, 20, 14), cloudMaterial, group, [cx, cy, cz], false, false);
  });
  group.position.set(x, y, z);
  group.scale.setScalar(scale);
  group.userData.speed = 0.07 + scale * 0.018;
  world.add(group);
  return group;
}

function createTokyo(world) {
  const group = new THREE.Group();
  const palette = [0x34465c, 0x425770, 0x28374a, 0x53657a];
  let index = 0;
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const height = 0.75 + ((row * 5 + col * 3) % 6) * 0.25;
      const x = (col - 2) * 0.72;
      const z = (row - 1) * 0.68 - 0.4;
      box(group, [0.54, height, 0.52], palette[index % palette.length], [x, height / 2, z]);
      for (let floor = 0; floor < Math.floor(height * 3); floor += 1) {
        box(group, [0.09, 0.06, 0.02], (floor + col) % 3 ? 0xffd789 : 0x8ed9e8, [x - 0.13, 0.2 + floor * 0.24, z + 0.27], { emissive: (floor + col) % 3 ? 0xffc86b : 0x78c7db, emissiveIntensity: 0.8 });
        box(group, [0.09, 0.06, 0.02], (floor + col) % 2 ? 0xffd789 : 0x8ed9e8, [x + 0.13, 0.2 + floor * 0.24, z + 0.27], { emissive: 0xffc86b, emissiveIntensity: 0.65 });
      }
      index += 1;
    }
  }
  const tower = new THREE.Group();
  const towerMat = material(0xef6b52, { metalness: 0.3, roughness: 0.5 });
  mesh(new THREE.CylinderGeometry(0.1, 0.42, 2.8, 4), towerMat, tower, [0, 1.4, 0]);
  cylinder(tower, [0.05], 0.8, 0xef6b52, [0, 3.15, 0]);
  mesh(new THREE.SphereGeometry(0.09, 12, 8), material(0xffd1a1, { emissive: 0xff8a5b, emissiveIntensity: 2 }), tower, [0, 3.55, 0], false, false);
  tower.position.set(1.45, 0.15, -0.4);
  tower.rotation.y = Math.PI / 4;
  group.add(tower);
  group.position.set(-0.55, 0.15, 0.05);
  world.add(group);
  return group;
}

function createPetals(world) {
  const count = 95;
  const positions = new Float32Array(count * 3);
  const seeds = [];
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 9;
    positions[i * 3 + 1] = Math.random() * 5 + 0.3;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 7;
    seeds.push({ speed: 0.17 + Math.random() * 0.3, drift: Math.random() * Math.PI * 2 });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const points = new THREE.Points(geometry, new THREE.PointsMaterial({
    color: 0xffb6c8,
    size: 0.065,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    sizeAttenuation: true,
  }));
  world.add(points);
  return { points, seeds };
}

function createWorld(sceneName) {
  const world = new THREE.Group();
  const water = mesh(new THREE.CylinderGeometry(4.35, 4.5, 0.32, 96), new THREE.MeshPhysicalMaterial({
    color: 0x48a9b8,
    roughness: 0.17,
    metalness: 0.12,
    transparent: true,
    opacity: 0.92,
    clearcoat: 0.85,
    clearcoatRoughness: 0.16,
  }), world, [0, -0.22, 0], false, true);
  water.name = 'water';
  const shore = mesh(new THREE.CylinderGeometry(3.65, 3.95, 0.42, 96), material(0x75a574), world, [0, 0.02, 0]);
  shore.name = 'shore';
  mesh(new THREE.CylinderGeometry(3.35, 3.6, 0.12, 96), material(0x96bb83), world, [0, 0.28, 0], false, true);

  if (sceneName !== 'tokyo') createMountain(world);
  if (sceneName === 'tokyo') {
    createTokyo(world);
  } else if (sceneName === 'kyoto') {
    createPagoda(world, 1.35, -0.8, 0.83);
    createTorii(world, -1.15, 0.85, 0.85);
  } else {
    createTorii(world, -0.4, 0.95, 0.92);
  }
  createTree(world, -2.25, 0.35, 0.93);
  createTree(world, 2.3, 1.05, 0.72);
  const clouds = [
    createCloud(world, -3.2, 4.25, -2.6, 0.9),
    createCloud(world, 2.7, 4.8, -3.4, 0.65),
    createCloud(world, -1.1, 5.2, -4.2, 0.5),
  ];
  const petals = createPetals(world);
  return { world, water, clouds, petals };
}

export function mountJapanWebGL(host, { scene = 'fuji', onReady, onError } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (error) {
    onError?.(error);
    return () => {};
  }
  let disposed = false;
  let frameId = 0;
  let visible = true;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const scene3 = new THREE.Scene();
  scene3.fog = new THREE.FogExp2(0xc6e5e4, 0.035);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 80);
  camera.position.set(8.2, 5.7, 10.4);
  camera.lookAt(0, 1.15, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  host.appendChild(renderer.domElement);

  scene3.add(new THREE.HemisphereLight(0xe8f8ff, 0x54634b, 2.15));
  const sun = new THREE.DirectionalLight(0xffe3bd, 3.4);
  sun.position.set(-5, 9, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -8;
  sun.shadow.camera.right = 8;
  sun.shadow.camera.top = 8;
  sun.shadow.camera.bottom = -8;
  sun.shadow.bias = -0.0003;
  scene3.add(sun);
  const rim = new THREE.DirectionalLight(0xb9c8ff, 1.15);
  rim.position.set(6, 4, -6);
  scene3.add(rim);

  const { world, water, clouds, petals } = createWorld(scene);
  world.position.y = -0.5;
  scene3.add(world);

  let targetX = 0;
  let targetY = 0;
  let pointerX = 0;
  let pointerY = 0;
  const pointerMove = (event) => {
    const rect = host.getBoundingClientRect();
    targetX = ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 0.5;
    targetY = ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 0.24;
  };
  const pointerLeave = () => { targetX = 0; targetY = 0; };
  host.addEventListener('pointermove', pointerMove);
  host.addEventListener('pointerleave', pointerLeave);

  const resize = () => {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  resizeObserver?.observe(host);
  if (!resizeObserver) window.addEventListener('resize', resize);
  resize();

  const intersection = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.02 })
    : null;
  intersection?.observe(host);

  const clock = new THREE.Clock();
  let elapsed = 0;
  const render = () => {
    if (disposed) return;
    frameId = requestAnimationFrame(render);
    if (!visible) return;
    const delta = Math.min(clock.getDelta(), 0.05);
    if (!reduced) elapsed += delta;
    pointerX += (targetX - pointerX) * 0.045;
    pointerY += (targetY - pointerY) * 0.045;
    world.rotation.y = pointerX + Math.sin(elapsed * 0.16) * 0.035;
    world.rotation.x = pointerY;
    if (!reduced) {
      water.position.y = -0.22 + Math.sin(elapsed * 0.85) * 0.025;
      water.rotation.y = elapsed * 0.018;
      clouds.forEach((cloud, index) => {
        cloud.position.x += delta * cloud.userData.speed * (index % 2 ? -1 : 1);
        if (cloud.position.x > 5.2) cloud.position.x = -5.2;
        if (cloud.position.x < -5.2) cloud.position.x = 5.2;
      });
      const positions = petals.points.geometry.attributes.position;
      for (let i = 0; i < positions.count; i += 1) {
        const seed = petals.seeds[i];
        let y = positions.getY(i) - delta * seed.speed;
        let x = positions.getX(i) + Math.sin(elapsed * 0.7 + seed.drift) * delta * 0.11;
        if (y < 0.05) {
          y = 4.8 + Math.random() * 1.2;
          x = (Math.random() - 0.5) * 8;
        }
        positions.setY(i, y);
        positions.setX(i, x);
      }
      positions.needsUpdate = true;
    }
    renderer.render(scene3, camera);
  };
  render();
  onReady?.();

  return () => {
    disposed = true;
    cancelAnimationFrame(frameId);
    resizeObserver?.disconnect();
    if (!resizeObserver) window.removeEventListener('resize', resize);
    intersection?.disconnect();
    host.removeEventListener('pointermove', pointerMove);
    host.removeEventListener('pointerleave', pointerLeave);
    scene3.traverse((item) => {
      item.geometry?.dispose();
      if (Array.isArray(item.material)) item.material.forEach((mat) => mat.dispose());
      else item.material?.dispose();
    });
    renderer.dispose();
    renderer.domElement.remove();
  };
}
