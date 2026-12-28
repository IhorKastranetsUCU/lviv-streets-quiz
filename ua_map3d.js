(() => {
  'use strict';

  const LON_0 = 31.15;
  const LAT_0 = 48.38;
  const COS_LAT = Math.cos((LAT_0 * Math.PI) / 180);
  const SCALE = 0.58;

  function projectLatLon(lat, lon) {
    return {
      x: (lon - LON_0) * COS_LAT * SCALE,
      z: -(lat - LAT_0) * SCALE,
    };
  }

  function toShapeXY(lat, lon) {
    return {
      sx: (lon - LON_0) * COS_LAT * SCALE,
      sy: (lat - LAT_0) * SCALE,
    };
  }

  let initialized = false;
  let renderer, scene, camera, raycaster, pointer;
  let canvasEl, overlayEl, tooltipEl;
  let floorGrid, radarRing1, radarRing2, particles, keyLight, rimLight;
  let mapGroup, beaconGroup;
  let oblastEntries = new Map(); // id -> { ob, group, meshes, edges, bodyMat, edgeMat, baseY, topY, bbox, currentLift, targetLift, isHovered }
  let raycastMeshes = [];
  let beaconItems = []; // { city, ob, group, crystal, pulseRing, anchorPos, btn }

  let callbacks = {};
  let currentTheme = 'dark';
  let selectedOblastId = null;
  let selectedCityId = null;
  let hoveredOblastId = null;
  let isZoomedIn = false;
  let currentLang = 'uk';

  // Camera smooth damping state
  const defaultLook = { x: 0, y: 0, z: 0.15 };
  let targetLook = { ...defaultLook };
  let currentLook = { ...defaultLook };
  let orbitOffset = { x: 0, y: 6.5, z: 5.3 };
  let targetOrbit = { x: 0, y: 6.5, z: 5.3 };
  let zoomFactor = 1.0;
  let targetZoomFactor = 1.0;
  let dragYaw = 0;
  let targetDragYaw = 0;
  let pointerParallax = { x: 0, y: 0 };

  let isPointerDown = false;
  let downPos = { x: 0, y: 0 };
  let lastPointer = { x: 0, y: 0 };
  let pointerMoved = 0;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function loc(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[currentLang] || obj.uk || '';
  }

  function buildOblastMeshes() {
    const THREE = window.THREE;
    const registry = window.UKRAINE_REGISTRY || [];
    const shapesData = window.UKRAINE_OBLAST_SHAPES || {};

    oblastEntries.clear();
    raycastMeshes = [];
    while (mapGroup.children.length) mapGroup.remove(mapGroup.children[0]);

    registry.forEach((ob) => {
      const rings = shapesData[ob.id];
      if (!rings || !rings.length) return;

      const isKyivCity = ob.id === 'kyiv-city';
      const baseY = isKyivCity ? 0.16 : 0;
      const depth = isKyivCity ? 0.26 : 0.22;
      const topY = baseY + depth + 0.03;

      const group = new THREE.Group();
      group.position.y = baseY;

      const hasReady = ob.cities && ob.cities.some((c) => c.status === 'ready');
      const baseColor = hasReady ? 0x0e7459 : 0x152544;
      const edgeColor = hasReady ? 0x34d399 : 0x38bdf8;

      const bodyMat = new THREE.MeshStandardMaterial({
        color: baseColor,
        emissive: hasReady ? 0x064e3b : 0x0c1a36,
        emissiveIntensity: hasReady ? 0.6 : 0.35,
        metalness: 0.58,
        roughness: 0.32,
        transparent: true,
        opacity: 0.92,
      });

      const edgeMat = new THREE.LineBasicMaterial({
        color: edgeColor,
        transparent: true,
        opacity: hasReady ? 0.85 : 0.45,
      });

      const meshes = [];
      const edges = [];
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;

      rings.forEach((ring) => {
        if (!Array.isArray(ring) || ring.length < 3) return;
        const cleanPts = [];
        for (let i = 0; i < ring.length; i++) {
          const [lat, lon] = ring[i];
          const { sx, sy } = toShapeXY(lat, lon);
          const prev = cleanPts[cleanPts.length - 1];
          if (!prev || Math.hypot(sx - prev.sx, sy - prev.sy) > 0.002) {
            cleanPts.push({ sx, sy });
          }
          const wx = sx;
          const wz = -sy;
          if (wx < minX) minX = wx;
          if (wx > maxX) maxX = wx;
          if (wz < minZ) minZ = wz;
          if (wz > maxZ) maxZ = wz;
        }
        // Remove closing duplicate if identical to start
        if (cleanPts.length > 2) {
          const f = cleanPts[0];
          const l = cleanPts[cleanPts.length - 1];
          if (Math.hypot(f.sx - l.sx, f.sy - l.sy) < 0.002) cleanPts.pop();
        }
        if (cleanPts.length < 3) return;

        const shape = new THREE.Shape();
        shape.moveTo(cleanPts[0].sx, cleanPts[0].sy);
        for (let i = 1; i < cleanPts.length; i++) {
          shape.lineTo(cleanPts[i].sx, cleanPts[i].sy);
        }
        shape.closePath();

        let geo;
        try {
          geo = new THREE.ExtrudeGeometry(shape, {
            depth,
            bevelEnabled: true,
            bevelThickness: 0.028,
            bevelSize: 0.018,
            bevelSegments: 2,
            curveSegments: 4,
          });
        } catch {
          return;
        }

        const mesh = new THREE.Mesh(geo, bodyMat);
        mesh.rotation.x = -Math.PI / 2;
        mesh.userData.oblastId = ob.id;
        group.add(mesh);
        meshes.push(mesh);
        raycastMeshes.push(mesh);

        const edgeGeo = new THREE.EdgesGeometry(geo, 26);
        const line = new THREE.LineSegments(edgeGeo, edgeMat);
        line.rotation.x = -Math.PI / 2;
        line.position.y = 0.002;
        group.add(line);
        edges.push(line);
      });

      if (!meshes.length) return;

      mapGroup.add(group);
      oblastEntries.set(ob.id, {
        ob,
        group,
        meshes,
        edges,
        bodyMat,
        edgeMat,
        baseY,
        topY,
        bbox: { minX, maxX, minZ, maxZ, cx: (minX + maxX) / 2, cz: (minZ + maxZ) / 2, w: maxX - minX, h: maxZ - minZ },
        currentLift: 0,
        targetLift: 0,
        isHovered: false,
        hasReady,
      });
    });
  }

  function updateOblastMaterials() {
    const THREE = window.THREE;
    const isDark = currentTheme === 'dark';

    oblastEntries.forEach((entry) => {
      const { ob, bodyMat, edgeMat, isHovered, hasReady } = entry;
      const isSelected = ob.id === selectedOblastId;
      const accentColor = new THREE.Color(ob.accent || '#38bdf8');
      const readyColor = new THREE.Color('#10b981');

      if (isSelected) {
        entry.targetLift = 0.28;
        bodyMat.color.copy(accentColor).lerp(new THREE.Color(0xffffff), 0.14);
        bodyMat.emissive.copy(accentColor);
        bodyMat.emissiveIntensity = isDark ? 0.58 : 0.35;
        bodyMat.opacity = 0.98;
        edgeMat.color.copy(accentColor).lerp(new THREE.Color(0xffffff), 0.45);
        edgeMat.opacity = 1.0;
      } else if (isHovered) {
        entry.targetLift = 0.18;
        bodyMat.color.copy(accentColor).lerp(new THREE.Color(isDark ? 0x0f172a : 0xe2e8f0), 0.25);
        bodyMat.emissive.copy(accentColor);
        bodyMat.emissiveIntensity = isDark ? 0.45 : 0.25;
        bodyMat.opacity = 0.96;
        edgeMat.color.copy(accentColor).lerp(new THREE.Color(0xffffff), 0.3);
        edgeMat.opacity = 0.95;
      } else {
        entry.targetLift = hasReady ? 0.045 : 0;
        if (hasReady) {
          bodyMat.color.copy(readyColor).lerp(new THREE.Color(isDark ? 0x062c22 : 0xcffafe), isDark ? 0.45 : 0.45);
          bodyMat.emissive.set(isDark ? 0x065f46 : 0x10b981);
          bodyMat.emissiveIntensity = isDark ? 0.52 : 0.18;
          edgeMat.color.set(isDark ? 0x34d399 : 0x059669);
          edgeMat.opacity = 0.88;
        } else {
          bodyMat.color.set(isDark ? 0x162440 : 0xcbd5e1);
          bodyMat.emissive.set(isDark ? 0x0b1630 : 0x94a3b8);
          bodyMat.emissiveIntensity = isDark ? 0.38 : 0.08;
          edgeMat.color.set(isDark ? 0x38bdf8 : 0x475569);
          edgeMat.opacity = isDark ? 0.42 : 0.48;
        }
        bodyMat.opacity = isDark ? 0.9 : 0.94;
      }
    });
  }

  function rebuildBeacons() {
    const THREE = window.THREE;
    while (beaconGroup.children.length) beaconGroup.remove(beaconGroup.children[0]);
    if (overlayEl) overlayEl.innerHTML = '';
    beaconItems = [];

    const entry = oblastEntries.get(selectedOblastId);
    if (!entry) return;
    const ob = entry.ob;
    const cities = isZoomedIn
      ? ob.cities
      : [ob.cities.find((c) => c.isCenter) || ob.cities[0]];

    const accent = new THREE.Color(ob.accent || '#38bdf8');
    const readyCol = new THREE.Color('#10b981');

    cities.forEach((city) => {
      if (!city || !city.coords) return;
      const { x, z } = projectLatLon(city.coords[0], city.coords[1]);
      const isSelectedCity = city.id === selectedCityId;
      const isReady = city.status === 'ready';
      const col = isReady ? readyCol : accent;

      const g = new THREE.Group();
      g.position.set(x, entry.topY + entry.targetLift, z);

      // Vertical holographic laser beam
      const beamH = isSelectedCity ? 0.88 : 0.52;
      const beamGeo = new THREE.CylinderGeometry(0.012, 0.045, beamH, 12, 1, true);
      const beamMat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: isSelectedCity ? 0.65 : 0.38,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.y = beamH / 2;
      g.add(beam);

      // Floating rotating crystal marker
      const crystalGeo = new THREE.OctahedronGeometry(isSelectedCity ? 0.095 : 0.07, 0);
      const crystalMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: col,
        emissiveIntensity: isSelectedCity ? 1.4 : 0.9,
        metalness: 0.3,
        roughness: 0.15,
      });
      const crystal = new THREE.Mesh(crystalGeo, crystalMat);
      crystal.position.y = beamH + 0.08;
      g.add(crystal);

      // Pulsing ring at base
      const ringGeo = new THREE.RingGeometry(0.06, 0.11, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
      });
      const pulseRing = new THREE.Mesh(ringGeo, ringMat);
      pulseRing.rotation.x = -Math.PI / 2;
      pulseRing.position.y = 0.015;
      g.add(pulseRing);

      beaconGroup.add(g);

      // Floating HTML interactive pill
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `ua-city-pin${isSelectedCity ? ' is-selected' : ''}${isReady ? ' is-ready' : ''}`;
      btn.style.setProperty('--pin-color', isReady ? '#10b981' : (ob.accent || '#38bdf8'));
      btn.innerHTML = `<span class="ua-pin-dot"></span><span>${loc(city.name)}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (city.id === selectedCityId && callbacks.onLaunchCity) {
          callbacks.onLaunchCity(ob, city);
        } else if (callbacks.onSelectCity) {
          callbacks.onSelectCity(ob, city);
        }
      });
      if (overlayEl) overlayEl.appendChild(btn);

      beaconItems.push({
        city,
        ob,
        entry,
        group: g,
        crystal,
        pulseRing,
        beamH,
        wx: x,
        wz: z,
        btn,
      });
    });
  }

  function applyTheme(theme) {
    currentTheme = theme === 'light' ? 'light' : 'dark';
    if (!scene) return;
    const isDark = currentTheme === 'dark';

    if (floorGrid) {
      floorGrid.material.opacity = isDark ? 0.34 : 0.22;
      floorGrid.material.transparent = true;
    }
    if (radarRing1) radarRing1.material.color.set(isDark ? 0x38bdf8 : 0x2563eb);
    if (radarRing2) radarRing2.material.color.set(isDark ? 0x6366f1 : 0x0ea5e9);
    if (particles) particles.material.color.set(isDark ? 0x93c5fd : 0x2563eb);
    if (particles) particles.material.opacity = isDark ? 0.55 : 0.3;

    updateOblastMaterials();
  }

  function focusOnOblast(entry) {
    if (!entry) return;
    const { cx, cz, w, h } = entry.bbox;
    const span = Math.max(w, h, 0.85);
    const dist = Math.min(Math.max(span * 1.48, 2.0), 4.8);
    targetLook = { x: cx, y: 0.22, z: cz };
    targetOrbit = { x: 0, y: dist * 0.95, z: dist * 0.82 };
    targetZoomFactor = 1.0;
    targetDragYaw = 0;
    isZoomedIn = true;
  }

  function resetView() {
    isZoomedIn = false;
    targetLook = { ...defaultLook };
    targetOrbit = { x: 0, y: 6.5, z: 5.3 };
    targetZoomFactor = 1.0;
    targetDragYaw = 0;
    rebuildBeacons();
  }

  function selectOblast(oblastId, cityId = null, zoomIn = false) {
    selectedOblastId = oblastId;
    selectedCityId = cityId;
    const entry = oblastEntries.get(oblastId);
    if (entry) {
      if (zoomIn) focusOnOblast(entry);
      if (keyLight && entry.ob.accent) keyLight.color.set(entry.ob.accent);
      if (rimLight && entry.ob.accent2) rimLight.color.set(entry.ob.accent2);
    }
    updateOblastMaterials();
    rebuildBeacons();
  }

  function resize() {
    if (!renderer || !canvasEl) return;
    const rect = canvasEl.parentElement.getBoundingClientRect();
    const w = Math.max(240, Math.floor(rect.width));
    const h = Math.max(240, Math.floor(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function raycastOblast(clientX, clientY) {
    const rect = canvasEl.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(raycastMeshes, false);
    if (!hits.length) return null;
    // Prefer kyiv-city if both kyiv-city and kyiv-oblast are hit
    const kyivHit = hits.find((h) => h.object.userData.oblastId === 'kyiv-city');
    const oid = kyivHit ? 'kyiv-city' : hits[0].object.userData.oblastId;
    return oblastEntries.get(oid) || null;
  }

  function init(opts = {}) {
    if (initialized) return;
    canvasEl = document.getElementById('ua-3d-map');
    overlayEl = document.getElementById('ua-city-overlay');
    tooltipEl = document.getElementById('ua-hover-tooltip');
    if (!canvasEl || typeof window.THREE === 'undefined') return;

    callbacks = opts;
    currentLang = opts.lang || 'uk';
    currentTheme = opts.theme || 'dark';
    const THREE = window.THREE;

    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvasEl, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 6.5, 5.3);

    raycaster = new THREE.Raycaster();
    pointer = new THREE.Vector2();

    // Futuristic 3-point holographic lighting
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.72));
    const topDir = new THREE.DirectionalLight(0xffffff, 0.95);
    topDir.position.set(1.5, 9, 4);
    scene.add(topDir);

    keyLight = new THREE.PointLight(0xf59e0b, 3.6, 26);
    keyLight.position.set(-4, 4.5, 3.5);
    scene.add(keyLight);

    rimLight = new THREE.PointLight(0x38bdf8, 3.0, 26);
    rimLight.position.set(4.5, 3.2, -3.5);
    scene.add(rimLight);

    // Tactical holographic floor grid & radar rings
    floorGrid = new THREE.GridHelper(22, 44, 0x38bdf8, 0x1e293b);
    floorGrid.position.y = -0.06;
    floorGrid.material.transparent = true;
    floorGrid.material.opacity = 0.34;
    scene.add(floorGrid);

    radarRing1 = new THREE.Mesh(
      new THREE.RingGeometry(4.65, 4.69, 96),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
    );
    radarRing1.rotation.x = -Math.PI / 2;
    radarRing1.position.y = -0.05;
    scene.add(radarRing1);

    radarRing2 = new THREE.Mesh(
      new THREE.RingGeometry(5.6, 5.63, 96),
      new THREE.MeshBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.2, side: THREE.DoubleSide })
    );
    radarRing2.rotation.x = -Math.PI / 2;
    radarRing2.position.y = -0.05;
    scene.add(radarRing2);

    // Ambient floating data dust
    const count = 95;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 1] = 0.2 + Math.random() * 3.8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 9;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.045, transparent: true, opacity: 0.55 })
    );
    scene.add(particles);

    mapGroup = new THREE.Group();
    scene.add(mapGroup);
    beaconGroup = new THREE.Group();
    scene.add(beaconGroup);

    buildOblastMeshes();
    applyTheme(currentTheme);
    resize();

    // Pointer interaction (hover + drag pan/orbit + clean click)
    canvasEl.addEventListener('pointerdown', (e) => {
      isPointerDown = true;
      pointerMoved = 0;
      downPos = { x: e.clientX, y: e.clientY };
      lastPointer = { x: e.clientX, y: e.clientY };
      canvasEl.setPointerCapture(e.pointerId);
    });

    canvasEl.addEventListener('pointermove', (e) => {
      const rect = canvasEl.getBoundingClientRect();
      pointerParallax.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerParallax.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      if (isPointerDown) {
        const dx = e.clientX - lastPointer.x;
        const dy = e.clientY - lastPointer.y;
        pointerMoved += Math.hypot(dx, dy);
        lastPointer = { x: e.clientX, y: e.clientY };

        if (e.buttons === 2 || e.shiftKey) {
          targetDragYaw -= dx * 0.006;
        } else {
          const panScale = isZoomedIn ? 0.0045 : 0.009;
          targetLook.x = Math.max(-5.5, Math.min(5.5, targetLook.x - dx * panScale));
          targetLook.z = Math.max(-3.6, Math.min(3.6, targetLook.z - dy * panScale));
        }
        if (tooltipEl) tooltipEl.hidden = true;
        return;
      }

      const hit = raycastOblast(e.clientX, e.clientY);
      const nextHover = hit ? hit.ob.id : null;
      if (nextHover !== hoveredOblastId) {
        if (hoveredOblastId && oblastEntries.has(hoveredOblastId)) {
          oblastEntries.get(hoveredOblastId).isHovered = false;
        }
        hoveredOblastId = nextHover;
        if (hit) hit.isHovered = true;
        updateOblastMaterials();
      }

      if (hit) {
        canvasEl.style.cursor = 'pointer';
        if (tooltipEl) {
          tooltipEl.textContent = loc(hit.ob.name);
          tooltipEl.style.left = `${e.clientX - rect.left + 14}px`;
          tooltipEl.style.top = `${e.clientY - rect.top - 12}px`;
          tooltipEl.hidden = false;
        }
      } else {
        canvasEl.style.cursor = 'grab';
        if (tooltipEl) tooltipEl.hidden = true;
      }
    });

    canvasEl.addEventListener('pointerup', (e) => {
      if (!isPointerDown) return;
      isPointerDown = false;
      try { canvasEl.releasePointerCapture(e.pointerId); } catch {}
      const totalDist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (totalDist < 6 && pointerMoved < 8) {
        const hit = raycastOblast(e.clientX, e.clientY);
        if (hit && callbacks.onSelectOblast) {
          callbacks.onSelectOblast(hit.ob);
        }
      }
    });

    canvasEl.addEventListener('pointerleave', () => {
      if (hoveredOblastId && oblastEntries.has(hoveredOblastId)) {
        oblastEntries.get(hoveredOblastId).isHovered = false;
        hoveredOblastId = null;
        updateOblastMaterials();
      }
      if (tooltipEl) tooltipEl.hidden = true;
    });

    canvasEl.addEventListener('contextmenu', (e) => e.preventDefault());

    canvasEl.addEventListener('wheel', (e) => {
      e.preventDefault();
      targetZoomFactor = Math.max(0.55, Math.min(1.5, targetZoomFactor + e.deltaY * 0.0008));
    }, { passive: false });

    window.addEventListener('resize', resize);

    initialized = true;
    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();

    function animate() {
      requestAnimationFrame(animate);
      const hubView = document.getElementById('hub-view');
      if (hubView && hubView.hidden) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      // Smooth damped camera orbit & zoom
      const lerpAmt = prefersReducedMotion ? 1 : 0.085;
      currentLook.x += (targetLook.x - currentLook.x) * lerpAmt;
      currentLook.y += (targetLook.y - currentLook.y) * lerpAmt;
      currentLook.z += (targetLook.z - currentLook.z) * lerpAmt;

      orbitOffset.x += (targetOrbit.x - orbitOffset.x) * lerpAmt;
      orbitOffset.y += (targetOrbit.y - orbitOffset.y) * lerpAmt;
      orbitOffset.z += (targetOrbit.z - orbitOffset.z) * lerpAmt;

      zoomFactor += (targetZoomFactor - zoomFactor) * lerpAmt;
      dragYaw += (targetDragYaw - dragYaw) * lerpAmt;

      const pAngle = prefersReducedMotion ? 0 : pointerParallax.x * 0.09;
      const yaw = dragYaw + pAngle;
      const horiz = orbitOffset.z * zoomFactor;
      const camX = currentLook.x + Math.sin(yaw) * horiz;
      const camZ = currentLook.z + Math.cos(yaw) * horiz;
      const camY = currentLook.y + orbitOffset.y * zoomFactor + (prefersReducedMotion ? 0 : -pointerParallax.y * 0.14);

      camera.position.set(camX, camY, camZ);
      camera.lookAt(currentLook.x, currentLook.y, currentLook.z);

      // Levitate oblast prisms smoothly
      oblastEntries.forEach((entry) => {
        entry.currentLift += (entry.targetLift - entry.currentLift) * 0.14;
        entry.group.position.y = entry.baseY + entry.currentLift;
      });

      // Animate beacons & project clickable HTML labels
      const cw = canvasEl.clientWidth || 1;
      const ch = canvasEl.clientHeight || 1;
      beaconItems.forEach((b, idx) => {
        b.group.position.y = b.entry.topY + b.entry.currentLift;
        if (!prefersReducedMotion) {
          b.crystal.rotation.y = t * 2.2 + idx;
          b.crystal.position.y = b.beamH + 0.08 + Math.sin(t * 2.6 + idx) * 0.04;
          const pScale = 1 + ((Math.sin(t * 3.0 + idx) + 1) * 0.35);
          b.pulseRing.scale.setScalar(pScale);
          b.pulseRing.material.opacity = 0.85 - ((pScale - 1) * 0.85);
        }

        projVec.set(b.wx, b.group.position.y + b.beamH + 0.24, b.wz);
        projVec.project(camera);
        if (projVec.z >= -1 && projVec.z <= 1) {
          const px = (projVec.x * 0.5 + 0.5) * cw;
          const py = (-projVec.y * 0.5 + 0.5) * ch;
          b.btn.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -100%)`;
          b.btn.style.opacity = '1';
        } else {
          b.btn.style.opacity = '0';
        }
      });

      if (!prefersReducedMotion) {
        radarRing1.rotation.z += dt * 0.08;
        radarRing2.rotation.z -= dt * 0.05;
        particles.rotation.y += dt * 0.025;
      }

      renderer.render(scene, camera);
    }
    animate();
  }

  window.uaMap3D = {
    init,
    selectOblast,
    resetView,
    setTheme: applyTheme,
    setLang(lang) {
      currentLang = lang === 'en' ? 'en' : 'uk';
      rebuildBeacons();
    },
    refreshLabels: rebuildBeacons,
    resize,
    isReady: () => initialized,
  };
})();
