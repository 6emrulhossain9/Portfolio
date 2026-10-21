import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { QualityTier } from '../types';
import { POI_FINDINGS } from '../data/portfolioData';

interface CloudRegionCanvasProps {
  qualityTier: QualityTier;
  exploreMode: boolean;
  probeInputRef?: React.RefObject<{ x: number; y: number; z: number }>;
  onCollectPOI?: (id: string) => void;
  collectedPOIIds?: string[];
  activeZoneStep?: string;
  onFocusPOI?: (poi: (typeof POI_FINDINGS)[0] | null) => void;
}

export const CloudRegionCanvas: React.FC<CloudRegionCanvasProps> = ({
  qualityTier,
  exploreMode,
  probeInputRef,
  onCollectPOI,
  collectedPOIIds = [],
  activeZoneStep = '01',
  onFocusPOI
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef({
    qualityTier,
    exploreMode,
    probeInputRef,
    onCollectPOI,
    collectedPOIIds,
    activeZoneStep,
    onFocusPOI
  });

  // Keep propsRef updated without remounting canvas
  useEffect(() => {
    propsRef.current = {
      qualityTier,
      exploreMode,
      probeInputRef,
      onCollectPOI,
      collectedPOIIds,
      activeZoneStep,
      onFocusPOI
    };
  }, [qualityTier, exploreMode, probeInputRef, onCollectPOI, collectedPOIIds, activeZoneStep, onFocusPOI]);

  useEffect(() => {
    if (!containerRef.current || qualityTier === 'off') return;

    const container = containerRef.current;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // Detect headless or low power
    const isHeadless = typeof navigator !== 'undefined' && 
      (navigator.webdriver || /HeadlessChrome/i.test(navigator.userAgent));

    // Scene
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05070a, isHeadless ? 0.015 : 0.025);

    // Camera
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1000);
    camera.position.set(0, 18, 38);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      powerPreference: isHeadless ? 'low-power' : 'high-performance',
      antialias: !isHeadless && qualityTier === 'high',
      alpha: true
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isHeadless ? 1 : Math.min(window.devicePixelRatio, qualityTier === 'high' ? 2 : 1.25));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x223344, 1.2);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xc6ff3d, 1.4);
    dirLight.position.set(20, 40, 20);
    scene.add(dirLight);

    const cyanPointLight = new THREE.PointLight(0x3de0ff, 2.5, 60);
    cyanPointLight.position.set(-15, 12, -10);
    scene.add(cyanPointLight);

    const threatPointLight = new THREE.PointLight(0xff3d5a, 2.0, 50);
    threatPointLight.position.set(12, 10, -15);
    scene.add(threatPointLight);

    // Group for the entire floating cloud region
    const regionGroup = new THREE.Group();
    scene.add(regionGroup);

    // Floating availability zone hexagonal / octagonal platforms
    const islands: THREE.Mesh[] = [];
    const islandConfigs = [
      { pos: [0, 0, 0], scale: [16, 2, 16], color: 0x0e141c }, // Central Core Zone
      { pos: [-18, 3, -12], scale: [10, 1.8, 10], color: 0x121a24 }, // Discover AZ-West
      { pos: [16, 2, -14], scale: [12, 1.8, 12], color: 0x141822 }, // Break / Red Team AZ
      { pos: [-12, 5, 14], scale: [9, 1.5, 9], color: 0x0f171f }, // IAM Constellation AZ
      { pos: [18, 4, 12], scale: [11, 1.6, 11], color: 0x111921 } // DevSecOps Pipeline AZ
    ];

    const platformGeo = new THREE.CylinderGeometry(1, 1.1, 1, 8);
    const wireframeGeo = new THREE.WireframeGeometry(platformGeo);

    islandConfigs.forEach(cfg => {
      const mat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        roughness: 0.6,
        metalness: 0.4
      });
      const island = new THREE.Mesh(platformGeo, mat);
      island.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      island.scale.set(cfg.scale[0], cfg.scale[1], cfg.scale[2]);
      regionGroup.add(island);
      islands.push(island);

      // Cyber edge lines
      const wireframeMat = new THREE.LineBasicMaterial({
        color: 0x3de0ff,
        transparent: true,
        opacity: 0.35
      });
      const wire = new THREE.LineSegments(wireframeGeo, wireframeMat);
      wire.position.copy(island.position);
      wire.scale.copy(island.scale);
      regionGroup.add(wire);
    });

    // Cyber grid floor
    const gridHelper = new THREE.GridHelper(120, 40, 0x3de0ff, 0x16222f);
    gridHelper.position.y = -6;
    scene.add(gridHelper);

    // Data River Particles
    const particleCount = qualityTier === 'high' ? 1800 : qualityTier === 'medium' ? 900 : 350;
    const particleGeo = new THREE.BufferGeometry();
    const posArray = new Float32Array(particleCount * 3);
    const colArray = new Float32Array(particleCount * 3);

    const colors = [
      new THREE.Color(0x3de0ff), // Cyan
      new THREE.Color(0xc6ff3d), // Signal Lime
      new THREE.Color(0x8b7cff), // Violet IAM
      new THREE.Color(0xffb020)  // Amber AWS
    ];

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      // Flowing path between island zones
      const t = (i / particleCount) * Math.PI * 4;
      const r = 8 + Math.sin(t * 3) * 12 + (Math.random() - 0.5) * 6;
      posArray[i3] = Math.cos(t) * r + (Math.random() - 0.5) * 4;
      posArray[i3 + 1] = 2 + Math.sin(t * 2) * 4 + (Math.random() - 0.5) * 3;
      posArray[i3 + 2] = Math.sin(t) * r + (Math.random() - 0.5) * 4;

      const c = colors[Math.floor(Math.random() * colors.length)];
      colArray[i3] = c.r;
      colArray[i3 + 1] = c.g;
      colArray[i3 + 2] = c.b;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colArray, 3));

    const particleMat = new THREE.PointsMaterial({
      size: isHeadless ? 0.3 : 0.45,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    regionGroup.add(particles);

    // 14 Finding POI Meshes in 3D Space
    const poiMeshes: THREE.Mesh[] = [];
    const poiGroup = new THREE.Group();
    regionGroup.add(poiGroup);

    const poiSphereGeo = new THREE.SphereGeometry(0.55, 12, 12);
    const ringGeo = new THREE.RingGeometry(0.75, 0.95, 16);

    POI_FINDINGS.forEach(poi => {
      const color = new THREE.Color(poi.color);
      const mat = new THREE.MeshBasicMaterial({ color });
      const mesh = new THREE.Mesh(poiSphereGeo, mat);
      mesh.position.set(poi.position[0], poi.position[1], poi.position[2]);
      mesh.userData = { poiId: poi.id, poiData: poi };

      // Halo ring
      const ringMat = new THREE.MeshBasicMaterial({
        color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      mesh.add(ring);

      poiGroup.add(mesh);
      poiMeshes.push(mesh);
    });

    // The Sentinel Drone (Original Mascot / Probe)
    const sentinelGroup = new THREE.Group();
    scene.add(sentinelGroup);
    sentinelGroup.position.set(0, 5, 15);

    // Sentinel Body (faceted diamond / octagonal hull)
    const sentinelBodyGeo = new THREE.OctahedronGeometry(1.1, 1);
    const sentinelBodyMat = new THREE.MeshStandardMaterial({
      color: 0x141e2b,
      roughness: 0.3,
      metalness: 0.8
    });
    const sentinelBody = new THREE.Mesh(sentinelBodyGeo, sentinelBodyMat);
    sentinelGroup.add(sentinelBody);

    // Sentinel Visor Eye (Glowing cyan or lime)
    const eyeGeo = new THREE.SphereGeometry(0.35, 16, 16);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x3de0ff });
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(0, 0, 0.9);
    sentinelGroup.add(eye);

    // Light beam cone for scanning
    const coneGeo = new THREE.ConeGeometry(2, 6, 16, 1, true);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0x3de0ff,
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide
    });
    const scanCone = new THREE.Mesh(coneGeo, coneMat);
    scanCone.rotation.x = Math.PI / 2;
    scanCone.position.set(0, 0, 3.8);
    sentinelGroup.add(scanCone);

    // Mouse / Cursor Parallax Tracking
    let mouseX = 0;
    let mouseY = 0;
    let targetCameraX = 0;
    let targetCameraY = 18;
    let targetCameraZ = 38;

    const handleMouseMove = (e: MouseEvent) => {
      const cx = (e.clientX / window.innerWidth) * 2 - 1;
      const cy = -(e.clientY / window.innerHeight) * 2 + 1;
      mouseX = cx;
      mouseY = cy;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Handle Window Resize
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();
    let isTabVisible = true;

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Probe physics state in Explore Mode
    const probeState = {
      x: 0,
      y: 5,
      z: 15,
      vx: 0,
      vy: 0,
      vz: 0
    };

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (!isTabVisible) return;

      const delta = Math.min(clock.getDelta(), 0.1);
      const time = clock.getElapsedTime();

      const { exploreMode: isExplore, probeInputRef: inputRef, onCollectPOI: collectCb, activeZoneStep: zone } = propsRef.current;

      // Rotate data rivers and particles
      particles.rotation.y = time * 0.05;

      // Animate floating islands bobbing gently
      islands.forEach((island, idx) => {
        island.position.y = islandConfigs[idx].pos[1] + Math.sin(time * 1.2 + idx) * 0.25;
      });

      // Animate POI rings pulsing
      poiMeshes.forEach((mesh, idx) => {
        mesh.rotation.y = time * 0.8;
        const ring = mesh.children[0] as THREE.Mesh;
        if (ring) {
          const s = 1 + Math.sin(time * 3 + idx) * 0.15;
          ring.scale.set(s, s, s);
        }
      });

      if (!isExplore) {
        // Hero / Kill-Chain scroll camera modes
        scanCone.visible = false;
        sentinelGroup.visible = true;

        // Sentinel bobs and tracks mouse
        sentinelGroup.position.set(
          Math.sin(time * 0.8) * 2.5,
          6 + Math.cos(time * 1.1) * 0.8,
          12 + Math.sin(time * 0.5) * 1.5
        );
        sentinelGroup.lookAt(mouseX * 15, 6 + mouseY * 10, 30);

        // Zone-based camera positioning
        if (zone === '01') {
          targetCameraX = -10 + mouseX * 4;
          targetCameraY = 16 + mouseY * 3;
          targetCameraZ = 34;
        } else if (zone === '02') {
          targetCameraX = 8 + mouseX * 4;
          targetCameraY = 19 + mouseY * 3;
          targetCameraZ = 30;
        } else if (zone === '03') {
          targetCameraX = 18 + mouseX * 4;
          targetCameraY = 15 + mouseY * 3;
          targetCameraZ = 24;
        } else if (zone === '04') {
          targetCameraX = -12 + mouseX * 4;
          targetCameraY = 18 + mouseY * 3;
          targetCameraZ = 28;
        } else if (zone === '05') {
          targetCameraX = 0 + mouseX * 4;
          targetCameraY = 22 + mouseY * 3;
          targetCameraZ = 36;
        }

        camera.position.x += (targetCameraX - camera.position.x) * 0.04;
        camera.position.y += (targetCameraY - camera.position.y) * 0.04;
        camera.position.z += (targetCameraZ - camera.position.z) * 0.04;
        camera.lookAt(0, 3, 0);

        regionGroup.rotation.y = time * 0.02;
      } else {
        // EXPLORE MODE: Free-flight probe piloting
        scanCone.visible = true;
        sentinelGroup.visible = true;

        const input = inputRef?.current || { x: 0, y: 0, z: 0 };

        // Physics damping & acceleration
        const accel = 24 * delta;
        probeState.vx += input.x * accel;
        probeState.vy += input.y * accel;
        probeState.vz += input.z * accel;

        probeState.vx *= 0.90;
        probeState.vy *= 0.90;
        probeState.vz *= 0.90;

        probeState.x += probeState.vx * delta * 15;
        probeState.y += probeState.vy * delta * 15;
        probeState.z += probeState.vz * delta * 15;

        // Soft boundaries
        const maxDist = 38;
        probeState.x = THREE.MathUtils.clamp(probeState.x, -maxDist, maxDist);
        probeState.y = THREE.MathUtils.clamp(probeState.y, 2, 28);
        probeState.z = THREE.MathUtils.clamp(probeState.z, -maxDist, maxDist);

        sentinelGroup.position.set(probeState.x, probeState.y, probeState.z);

        // Turn probe in direction of travel
        if (Math.abs(probeState.vx) > 0.01 || Math.abs(probeState.vz) > 0.01) {
          const heading = Math.atan2(probeState.vx, probeState.vz);
          sentinelGroup.rotation.y = heading;
        }

        // Camera smoothly follows behind probe
        const targetCamX = probeState.x - Math.sin(sentinelGroup.rotation.y) * 10;
        const targetCamY = probeState.y + 4.5;
        const targetCamZ = probeState.z - Math.cos(sentinelGroup.rotation.y) * 10;

        camera.position.x += (targetCamX - camera.position.x) * 0.08;
        camera.position.y += (targetCamY - camera.position.y) * 0.08;
        camera.position.z += (targetCamZ - camera.position.z) * 0.08;
        camera.lookAt(probeState.x, probeState.y, probeState.z);

        // Proximity detection to POIs
        poiMeshes.forEach(mesh => {
          const dist = mesh.position.distanceTo(sentinelGroup.position);
          if (dist < 3.2 && collectCb) {
            collectCb(mesh.userData.poiId);
            propsRef.current.onFocusPOI?.(mesh.userData.poiData);
          }
        });
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      // Clean disposal
      renderer.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      platformGeo.dispose();
      poiSphereGeo.dispose();
      ringGeo.dispose();
      sentinelBodyGeo.dispose();
      eyeGeo.dispose();
      coneGeo.dispose();

      if (container && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [qualityTier]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      aria-label="Interactive 3D Cloud Region Threat Model"
      role="img"
    />
  );
};
