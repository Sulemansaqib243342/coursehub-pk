/**
 * three-bg.js — Three.js 3D animated background for CourseHub PK
 * Deep space blue/purple particle field with floating geometry
 */

(function () {
  if (typeof THREE === 'undefined') return;

  const canvas = document.getElementById('three-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 30;

  /* ── Particle Field ── */
  const particleCount = 1800;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);

  const palette = [
    new THREE.Color('#4f8ef7'),
    new THREE.Color('#a855f7'),
    new THREE.Color('#06b6d4'),
    new THREE.Color('#818cf8'),
    new THREE.Color('#38bdf8'),
  ];

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 120;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 120;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 60;

    const col = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3]     = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;

    sizes[i] = Math.random() * 1.8 + 0.4;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  particleGeo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const particleMat = new THREE.PointsMaterial({
    size: 0.5,
    vertexColors: true,
    transparent: true,
    opacity: 0.75,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  /* ── Floating Geometric Shapes ── */
  const geometries = [
    new THREE.OctahedronGeometry(1.2, 0),
    new THREE.TetrahedronGeometry(1.0, 0),
    new THREE.IcosahedronGeometry(0.9, 0),
    new THREE.OctahedronGeometry(0.8, 0),
    new THREE.TorusGeometry(0.8, 0.2, 8, 16),
    new THREE.IcosahedronGeometry(1.3, 0),
    new THREE.TetrahedronGeometry(1.2, 0),
    new THREE.OctahedronGeometry(1.0, 0),
  ];

  const shapeMats = [
    new THREE.MeshBasicMaterial({ color: 0x4f8ef7, wireframe: true, transparent: true, opacity: 0.35 }),
    new THREE.MeshBasicMaterial({ color: 0xa855f7, wireframe: true, transparent: true, opacity: 0.30 }),
    new THREE.MeshBasicMaterial({ color: 0x06b6d4, wireframe: true, transparent: true, opacity: 0.25 }),
    new THREE.MeshBasicMaterial({ color: 0x818cf8, wireframe: true, transparent: true, opacity: 0.35 }),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.20 }),
    new THREE.MeshBasicMaterial({ color: 0xc084fc, wireframe: true, transparent: true, opacity: 0.30 }),
    new THREE.MeshBasicMaterial({ color: 0x4f8ef7, wireframe: true, transparent: true, opacity: 0.25 }),
    new THREE.MeshBasicMaterial({ color: 0xa855f7, wireframe: true, transparent: true, opacity: 0.20 }),
  ];

  const floatingMeshes = [];
  const meshData = [];

  geometries.forEach((geo, i) => {
    const mesh = new THREE.Mesh(geo, shapeMats[i % shapeMats.length]);
    const spread = 28;
    mesh.position.set(
      (Math.random() - 0.5) * spread,
      (Math.random() - 0.5) * spread,
      (Math.random() - 0.5) * 12 - 5
    );
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    const s = 0.7 + Math.random() * 0.8;
    mesh.scale.set(s, s, s);
    scene.add(mesh);
    floatingMeshes.push(mesh);
    meshData.push({
      rotX: (Math.random() - 0.5) * 0.008,
      rotY: (Math.random() - 0.5) * 0.010,
      rotZ: (Math.random() - 0.5) * 0.006,
      floatY: Math.random() * Math.PI * 2,
      floatSpeed: 0.003 + Math.random() * 0.004,
      floatAmp: 0.06 + Math.random() * 0.08,
      baseY: mesh.position.y,
    });
  });

  /* ── Mouse Parallax ── */
  const mouse = { x: 0, y: 0 };
  document.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
  });

  /* ── Resize ── */
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* ── Animation Loop ── */
  let frame = 0;
  function animate() {
    requestAnimationFrame(animate);
    frame++;

    // Rotate particle cloud slowly
    particles.rotation.y += 0.00035;
    particles.rotation.x += 0.00015;

    // Camera parallax on mouse move
    camera.position.x += (mouse.x * 3 - camera.position.x) * 0.03;
    camera.position.y += (mouse.y * 2 - camera.position.y) * 0.03;
    camera.lookAt(scene.position);

    // Animate floating shapes
    floatingMeshes.forEach((mesh, i) => {
      const d = meshData[i];
      mesh.rotation.x += d.rotX;
      mesh.rotation.y += d.rotY;
      mesh.rotation.z += d.rotZ;
      d.floatY += d.floatSpeed;
      mesh.position.y = d.baseY + Math.sin(d.floatY) * d.floatAmp * 4;
    });

    renderer.render(scene, camera);
  }

  animate();
})();
