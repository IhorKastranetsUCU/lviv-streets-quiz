(() => {
  'use strict';

  function initHub3D() {
    const canvas = document.getElementById('hero-3d-canvas');
    if (!canvas || typeof window.THREE === 'undefined') return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const THREE = window.THREE;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0.35, 6.2);

    // Lighting (dynamically morphed by region palette)
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.65);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(0xf59e0b, 3.2, 25);
    keyLight.position.set(4.5, 3.5, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x10b981, 2.8, 25);
    rimLight.position.set(-4.5, -2.5, 3.5);
    scene.add(rimLight);

    const topLight = new THREE.DirectionalLight(0xffffff, 1.1);
    topLight.position.set(0, 6, 4);
    scene.add(topLight);

    // Master rotating sculpture group
    const root = new THREE.Group();
    scene.add(root);

    // 1. Crystalline faceted globe core
    const coreGeo = new THREE.IcosahedronGeometry(1.42, 2);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x1e3a8a,
      emissiveIntensity: 0.45,
      metalness: 0.72,
      roughness: 0.22,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    root.add(coreMesh);

    // 2. Luminous wireframe geodesics around globe
    const wireGeo = new THREE.IcosahedronGeometry(1.52, 2);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    root.add(wireMesh);

    // 3. Tilted golden/accent orbital compass rings
    const ring1Geo = new THREE.TorusGeometry(2.05, 0.022, 16, 120);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.65,
      metalness: 0.85,
      roughness: 0.15,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.14;
    root.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(2.38, 0.014, 16, 120);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.55,
      metalness: 0.8,
      roughness: 0.2,
      transparent: true,
      opacity: 0.78,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.z = Math.PI * 0.2;
    root.add(ring2);

    // 4. Floating 3D architectural spires / monoliths perched around equator
    const towersGroup = new THREE.Group();
    const towerMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0x10b981,
      emissiveIntensity: 0.25,
      metalness: 0.65,
      roughness: 0.25,
    });

    const spirePositions = [
      { angle: 0.2, h: 0.58, w: 0.12 },
      { angle: 0.75, h: 0.38, w: 0.10 },
      { angle: 1.45, h: 0.66, w: 0.13 },
      { angle: 2.15, h: 0.44, w: 0.11 },
      { angle: 2.95, h: 0.52, w: 0.12 },
      { angle: 3.7, h: 0.62, w: 0.12 },
      { angle: 4.5, h: 0.42, w: 0.10 },
      { angle: 5.3, h: 0.55, w: 0.12 },
    ];
    spirePositions.forEach((sp) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(sp.w, sp.h, sp.w), towerMat);
      const r = 1.46 + sp.h * 0.42;
      const lat = (Math.sin(sp.angle * 2) * 0.32);
      const x = Math.cos(sp.angle) * Math.cos(lat) * r;
      const y = Math.sin(lat) * r;
      const z = Math.sin(sp.angle) * Math.cos(lat) * r;
      box.position.set(x, y, z);
      box.lookAt(0, 0, 0);
      box.rotateX(Math.PI / 2);
      towersGroup.add(box);
    });
    root.add(towersGroup);

    // 5. Orbiting glowing GPS crystal beacons
    const beacons = [];
    const beaconGeo = new THREE.OctahedronGeometry(0.11, 0);
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.2,
      metalness: 0.4,
      roughness: 0.15,
    });
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(beaconGeo, beaconMat);
      const phi = (i / 6) * Math.PI * 2;
      beacons.push({ mesh: m, phi, radius: 2.05 + (i % 2) * 0.33, speed: 0.35 + (i % 3) * 0.12, tilt: (i % 2 === 0 ? 1 : -1) * 0.45 });
      root.add(m);
    }

    // 6. Floating luminous particle field
    const partCount = 110;
    const partPos = new Float32Array(partCount * 3);
    for (let i = 0; i < partCount; i++) {
      const r = 2.4 + Math.random() * 2.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      partPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      partPos[i * 3 + 1] = r * Math.cos(phi);
      partPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
    const partMat = new THREE.PointsMaterial({
      color: 0xe2e8f0,
      size: 0.045,
      transparent: true,
      opacity: 0.7,
    });
    const particles = new THREE.Points(partGeo, partMat);
    scene.add(particles);

    // Smooth color targets
    const targetColor1 = new THREE.Color(0xf59e0b);
    const targetColor2 = new THREE.Color(0x10b981);
    const currentColor1 = targetColor1.clone();
    const currentColor2 = targetColor2.clone();

    // Pointer parallax state
    let pointerX = 0;
    let pointerY = 0;
    let pulseBoost = 0;

    window.addEventListener('pointermove', (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const w = Math.max(200, Math.floor(rect.width));
      const h = Math.max(200, Math.floor(rect.height));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    // Public API so Hub hover/selection morphs the 3D monument lighting!
    window.hub3d = {
      setMood(hex1, hex2) {
        if (hex1) targetColor1.set(hex1);
        if (hex2) targetColor2.set(hex2);
        pulseBoost = 0.55;
      },
      resize,
    };

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const hubView = document.getElementById('hub-view');
      if (hubView && hubView.hidden) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      // Smoothly interpolate region colors
      currentColor1.lerp(targetColor1, 0.06);
      currentColor2.lerp(targetColor2, 0.06);
      keyLight.color.copy(currentColor1);
      rimLight.color.copy(currentColor2);
      wireMat.color.copy(currentColor1);
      ring1Mat.color.copy(currentColor1);
      ring1Mat.emissive.copy(currentColor1);
      ring2Mat.color.copy(currentColor2);
      ring2Mat.emissive.copy(currentColor2);
      beaconMat.emissive.copy(currentColor1);
      towerMat.emissive.copy(currentColor2);

      if (!prefersReducedMotion) {
        pulseBoost *= 0.92;
        const speed = 0.22 + pulseBoost * 0.9;
        coreMesh.rotation.y += dt * speed;
        wireMesh.rotation.y -= dt * speed * 0.65;
        towersGroup.rotation.y += dt * speed;
        ring1.rotation.z += dt * 0.32;
        ring2.rotation.z -= dt * 0.24;
        particles.rotation.y += dt * 0.05;

        // Smooth mouse tilt
        root.rotation.y += (pointerX * 0.55 - root.rotation.y) * 0.05;
        root.rotation.x += (pointerY * 0.35 - root.rotation.x) * 0.05;
        root.position.y = Math.sin(t * 1.4) * 0.08;

        // Orbit beacons
        beacons.forEach((b) => {
          const ang = b.phi + t * b.speed;
          b.mesh.position.set(
            Math.cos(ang) * b.radius,
            Math.sin(ang * 1.3) * b.tilt,
            Math.sin(ang) * b.radius
          );
          b.mesh.rotation.y = t * 2;
          b.mesh.rotation.x = t * 1.5;
        });
      }

      renderer.render(scene, camera);
    }
    animate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHub3D);
  } else {
    initHub3D();
  }
})();
