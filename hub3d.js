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
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0.4, 5.8);

    const ambient = new THREE.AmbientLight(0xdbeafe, 0.7);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(0xf59e0b, 3.4, 25);
    keyLight.position.set(4.5, 4, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x10b981, 3.0, 25);
    rimLight.position.set(-4.5, -2.5, 3.5);
    scene.add(rimLight);

    const topLight = new THREE.DirectionalLight(0xffffff, 1.2);
    topLight.position.set(0, 6, 4);
    scene.add(topLight);

    const root = new THREE.Group();
    scene.add(root);

    // Shared dynamic materials
    const matPrimary = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      emissive: 0x1e293b,
      emissiveIntensity: 0.35,
      metalness: 0.62,
      roughness: 0.24,
      flatShading: true,
    });
    const matAccent = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.55,
      metalness: 0.82,
      roughness: 0.18,
    });
    const matAccent2 = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.45,
      metalness: 0.78,
      roughness: 0.22,
      transparent: true,
      opacity: 0.82,
    });
    const matWire = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });

    // Shared floating pedestal ring
    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.022, 16, 100), matAccent);
    baseRing.rotation.x = Math.PI * 0.48;
    baseRing.position.y = -1.15;
    root.add(baseRing);

    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.014, 16, 100), matAccent2);
    haloRing.rotation.x = Math.PI * 0.36;
    haloRing.rotation.y = Math.PI * 0.16;
    root.add(haloRing);

    // Futuristic holographic laser scanning ring that sweeps vertically through every monument
    const scanRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
    });
    const scanRing = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.018, 12, 80), scanRingMat);
    scanRing.rotation.x = Math.PI / 2;
    root.add(scanRing);

    // Subtle vertical holographic cage arc
    const holoWireMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    });

    // Distinct 3D figure builders per city archetype
    function buildFigure(type) {
      const g = new THREE.Group();

      if (type === 'ratusha') {
        // Lviv / Ivano-Frankivsk / Vinnytsia Clock Tower
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.65, 1.3), matPrimary);
        base.position.y = -0.8;
        g.add(base);

        const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.7, 0.68), matPrimary);
        shaft.position.y = 0.2;
        g.add(shaft);

        // Glowing clock faces on 4 sides
        for (let i = 0; i < 4; i++) {
          const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 24), matAccent);
          clock.rotation.x = Math.PI / 2;
          const ang = (i * Math.PI) / 2;
          clock.position.set(Math.sin(ang) * 0.36, 0.65, Math.cos(ang) * 0.36);
          clock.rotation.z = -ang;
          g.add(clock);
        }

        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.32, 8), matAccent2);
        crown.position.y = 1.18;
        g.add(crown);

        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.85, 8), matAccent);
        spire.position.y = 1.72;
        g.add(spire);
      } else if (type === 'dome') {
        // Kyiv / Chernihiv Golden Cathedral Dome
        const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.38, 0.35, 12), matPrimary);
        plinth.position.y = -0.9;
        g.add(plinth);

        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.88, 1.05, 16), matPrimary);
        drum.position.y = -0.22;
        g.add(drum);

        // Arched golden ribs
        for (let i = 0; i < 8; i++) {
          const pil = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.95, 0.1), matAccent2);
          const a = (i / 8) * Math.PI * 2;
          pil.position.set(Math.cos(a) * 0.88, -0.22, Math.sin(a) * 0.88);
          g.add(pil);
        }

        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.88, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), matAccent);
        dome.position.y = 0.25;
        g.add(dome);

        const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), matAccent);
        finial.position.y = 1.38;
        g.add(finial);
      } else if (type === 'lighthouse') {
        // Odesa / Crimea / Mykolaiv / Kherson Coastal Lighthouse
        const rock = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.35, 0.45, 9), matPrimary);
        rock.position.y = -0.9;
        g.add(rock);

        const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 1.85, 16), matPrimary);
        tower.position.y = 0.2;
        g.add(tower);

        const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.42, 16), matAccent2);
        stripe.position.y = 0.15;
        g.add(stripe);

        const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.42, 12), matAccent);
        lantern.position.y = 1.28;
        g.add(lantern);

        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.42, 12), matPrimary);
        cap.position.y = 1.7;
        g.add(cap);

        // Sweeping translucent light beams
        const beamGeo = new THREE.ConeGeometry(0.55, 2.2, 16, 1, true);
        const beamMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.22, side: THREE.DoubleSide });
        const beam1 = new THREE.Mesh(beamGeo, beamMat);
        beam1.rotation.z = Math.PI / 2;
        beam1.position.set(1.15, 1.28, 0);
        g.add(beam1);
        const beam2 = new THREE.Mesh(beamGeo, beamMat);
        beam2.rotation.z = -Math.PI / 2;
        beam2.position.set(-1.15, 1.28, 0);
        g.add(beam2);
      } else if (type === 'monolith') {
        // Kharkiv Derzhprom / Dnipro Constructivist Towers
        const specs = [
          { x: 0, z: 0, w: 0.56, h: 2.2, d: 0.52, m: matPrimary },
          { x: -0.78, z: 0.2, w: 0.44, h: 1.65, d: 0.44, m: matPrimary },
          { x: 0.78, z: -0.2, w: 0.44, h: 1.8, d: 0.44, m: matPrimary },
        ];
        specs.forEach((s) => {
          const b = new THREE.Mesh(new THREE.BoxGeometry(s.w, s.h, s.d), s.m);
          b.position.set(s.x, -1.0 + s.h / 2, s.z);
          g.add(b);
        });
        // Iconic skybridges
        const bridge1 = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 0.18), matAccent);
        bridge1.position.set(0, 0.25, 0);
        g.add(bridge1);
        const bridge2 = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.12, 0.16), matAccent2);
        bridge2.position.set(0, -0.35, 0.05);
        g.add(bridge2);
      } else if (type === 'castle') {
        // Lutsk / Uzhhorod / Kamianets / Chernivtsi Fortress
        const keep = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.45, 1.3), matPrimary);
        keep.position.y = -0.25;
        g.add(keep);

        // 4 corner turrets
        const offsets = [[-0.65, -0.65], [0.65, -0.65], [-0.65, 0.65], [0.65, 0.65]];
        offsets.forEach(([ox, oz]) => {
          const tur = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 1.85, 10), matPrimary);
          tur.position.set(ox, -0.05, oz);
          g.add(tur);
          const roof = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.55, 10), matAccent);
          roof.position.set(ox, 1.15, oz);
          g.add(roof);
        });
        const gate = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, 0.14), matAccent2);
        gate.position.set(0, -0.62, 0.66);
        g.add(gate);
      } else if (type === 'rotunda') {
        // Poltava White Rotunda / Sumy Gazebo / Classical Colonnade
        const floor = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, 0.22, 24), matPrimary);
        floor.position.y = -0.95;
        g.add(floor);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.35, 12), matPrimary);
          col.position.set(Math.cos(a) * 0.95, -0.2, Math.sin(a) * 0.95);
          g.add(col);
        }
        const entab = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.14, 12, 32), matAccent);
        entab.rotation.x = Math.PI / 2;
        entab.position.y = 0.52;
        g.add(entab);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.92, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.45), matAccent2);
        cap.position.y = 0.55;
        g.add(cap);
      } else if (type === 'obelisk') {
        // Zaporizhzhia / Cherkasy / Monumental Obelisk + Crystal
        const ped = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.4, 1.15), matPrimary);
        ped.position.y = -0.85;
        g.add(ped);
        const ob = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 2.0, 4), matPrimary);
        ob.position.y = 0.35;
        g.add(ob);
        const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), matAccent);
        star.position.y = 1.65;
        g.add(star);
      } else {
        // Default Holographic Cartographic Globe
        const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.18, 2), matPrimary);
        g.add(core);
        const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.28, 2), matWire);
        g.add(wire);
      }

      return g;
    }

    let currentModelType = null;
    let figureGroup = null;
    let scaleAnim = 1;

    function setFigure(type) {
      const next = type || 'globe';
      if (next === currentModelType && figureGroup) return;
      currentModelType = next;
      if (figureGroup) root.remove(figureGroup);
      figureGroup = buildFigure(next);
      // Add subtle holographic wireframe shell overlay around the monument
      const wireOverlay = new THREE.Group();
      figureGroup.children.forEach((child) => {
        if (child.isMesh && child.geometry) {
          const w = new THREE.Mesh(child.geometry, holoWireMat);
          w.position.copy(child.position);
          w.rotation.copy(child.rotation);
          w.scale.copy(child.scale).multiplyScalar(1.03);
          wireOverlay.add(w);
        }
      });
      figureGroup.add(wireOverlay);
      scaleAnim = 0.25;
      figureGroup.scale.setScalar(scaleAnim);
      root.add(figureGroup);
    }

    // Subtle floating particles
    const partCount = 70;
    const partPos = new Float32Array(partCount * 3);
    for (let i = 0; i < partCount; i++) {
      const r = 2.0 + Math.random() * 2.0;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      partPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      partPos[i * 3 + 1] = r * Math.cos(ph);
      partPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
    const particles = new THREE.Points(partGeo, new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.04, transparent: true, opacity: 0.6 }));
    scene.add(particles);

    const targetColor1 = new THREE.Color(0xf59e0b);
    const targetColor2 = new THREE.Color(0x10b981);
    const currentColor1 = targetColor1.clone();
    const currentColor2 = targetColor2.clone();

    let pointerX = 0;
    let pointerY = 0;
    let isSpinDragging = false;
    let lastSpinX = 0;
    let spinVelocity = 0;

    window.addEventListener('pointermove', (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
      if (isSpinDragging) {
        spinVelocity = (e.clientX - lastSpinX) * 0.025;
        lastSpinX = e.clientX;
      }
    }, { passive: true });

    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', (e) => {
      isSpinDragging = true;
      lastSpinX = e.clientX;
      canvas.style.cursor = 'grabbing';
    });
    window.addEventListener('pointerup', () => {
      if (isSpinDragging) {
        isSpinDragging = false;
        canvas.style.cursor = 'grab';
      }
    });

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const w = Math.max(180, Math.floor(rect.width));
      const h = Math.max(180, Math.floor(rect.height));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    window.hub3d = {
      setScene(modelType, hex1, hex2) {
        if (hex1) targetColor1.set(hex1);
        if (hex2) targetColor2.set(hex2);
        setFigure(modelType);
      },
      resize,
    };

    setFigure('ratusha');

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const hubView = document.getElementById('hub-view');
      if (hubView && hubView.hidden) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      currentColor1.lerp(targetColor1, 0.08);
      currentColor2.lerp(targetColor2, 0.08);
      keyLight.color.copy(currentColor1);
      rimLight.color.copy(currentColor2);
      matAccent.color.copy(currentColor1);
      matAccent.emissive.copy(currentColor1);
      matAccent2.color.copy(currentColor2);
      matAccent2.emissive.copy(currentColor2);
      matWire.color.copy(currentColor1);
      holoWireMat.color.copy(currentColor1);
      scanRingMat.color.copy(currentColor2);

      if (figureGroup && scaleAnim < 1) {
        scaleAnim += (1 - scaleAnim) * 0.14;
        figureGroup.scale.setScalar(scaleAnim);
      }

      if (!prefersReducedMotion) {
        spinVelocity *= 0.92;
        if (figureGroup) figureGroup.rotation.y += dt * 0.42 + spinVelocity;
        scanRing.position.y = Math.sin(t * 1.6) * 1.05 + 0.15;
        scanRingMat.opacity = 0.25 + (1 - Math.abs(Math.sin(t * 1.6))) * 0.52;
        haloRing.rotation.z += dt * 0.28;
        baseRing.rotation.z -= dt * 0.2;
        particles.rotation.y += dt * 0.05;

        root.rotation.y += (pointerX * 0.4 - root.rotation.y) * 0.05;
        root.rotation.x += (pointerY * 0.25 - root.rotation.x) * 0.05;
        root.position.y = Math.sin(t * 1.4) * 0.06;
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
