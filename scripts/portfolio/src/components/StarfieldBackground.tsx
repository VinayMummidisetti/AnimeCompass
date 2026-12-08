import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  alpha: number;
  decay: number;
  color: string;
}

export function StarfieldBackground() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const starCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  // Layer 1: Crisp 2D Canvas Shooting Stars
  useEffect(() => {
    const canvas = starCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    handleResize();

    const shootingStars: ShootingStar[] = [];
    let nextMeteor = performance.now() + 600;
    let isPaused = document.hidden;

    const spawnMeteor = () => {
      const fromTop = Math.random() > 0.35;
      const x = fromTop ? Math.random() * width * 0.85 : -30;
      const y = fromTop ? -20 : Math.random() * height * 0.45;
      const speed = 15 + Math.random() * 8;
      const angle = (Math.PI / 180) * (22 + Math.random() * 18);
      shootingStars.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 130 + Math.random() * 100,
        alpha: 0.95,
        decay: 0.016 + Math.random() * 0.008,
        color: Math.random() > 0.45 ? '103, 232, 249' : '168, 85, 247',
      });
    };

    const handleVisibility = () => {
      isPaused = document.hidden;
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);

    let rafId = 0;
    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (isPaused || prefersReducedMotion) return;

      ctx.clearRect(0, 0, width, height);

      if (now > nextMeteor) {
        spawnMeteor();
        nextMeteor = now + 1400 + Math.random() * 1800;
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const m = shootingStars[i];
        m.x += m.vx;
        m.y += m.vy;
        m.alpha -= m.decay;

        if (m.alpha <= 0 || m.x > width + 180 || m.y > height + 180) {
          shootingStars.splice(i, 1);
          continue;
        }

        const speed = Math.hypot(m.vx, m.vy);
        const tailX = m.x - (m.vx / speed) * m.length;
        const tailY = m.y - (m.vy / speed) * m.length;

        const grad = ctx.createLinearGradient(tailX, tailY, m.x, m.y);
        grad.addColorStop(0, `rgba(${m.color}, 0)`);
        grad.addColorStop(0.65, `rgba(${m.color}, ${m.alpha * 0.5})`);
        grad.addColorStop(1, `rgba(255, 255, 255, ${m.alpha})`);

        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(m.x, m.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(m.x, m.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${m.alpha})`;
        ctx.fill();
      }
    };

    if (!prefersReducedMotion) {
      rafId = window.requestAnimationFrame(render);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Layer 2: Three.js Scroll-Synced 3D Ribbons, Translucent Rings & Deep Particle Field
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(any-pointer: fine)').matches;
    const isMobile = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.display = 'block';
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    );
    camera.position.set(0, 0, 11);

    const ambientLight = new THREE.AmbientLight(0x1e293b, 1.3);
    scene.add(ambientLight);

    const blueLight = new THREE.PointLight(0x3b82f6, 22, 30);
    blueLight.position.set(-5, 4, 3);
    scene.add(blueLight);

    const violetLight = new THREE.PointLight(0x8b5cf6, 22, 30);
    violetLight.position.set(5, -4, 3);
    scene.add(violetLight);

    const cyanLight = new THREE.PointLight(0x22d3ee, 16, 28);
    cyanLight.position.set(0, 0, 4);
    scene.add(cyanLight);

    const disposables: Array<{ dispose: () => void }> = [];

    // Centered, balanced 3D orbital glass rings (sits symmetrically behind content)
    const ringMatA = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x60a5fa),
      metalness: 0.85,
      roughness: 0.18,
      clearcoat: 1.0,
      iridescence: 0.85,
      transparent: true,
      opacity: 0.22,
    });
    const ringGeoA = new THREE.TorusGeometry(isMobile ? 2.6 : 4.2, 0.025, 16, isMobile ? 80 : 140);
    const ringA = new THREE.Mesh(ringGeoA, ringMatA);
    ringA.position.set(0, 0, -5.5);
    ringA.rotation.x = Math.PI * 0.36;
    ringA.rotation.y = Math.PI * 0.08;
    scene.add(ringA);

    const ringMatB = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xa78bfa),
      metalness: 0.85,
      roughness: 0.18,
      clearcoat: 1.0,
      iridescence: 0.85,
      transparent: true,
      opacity: 0.18,
    });
    const ringGeoB = new THREE.TorusGeometry(isMobile ? 3.2 : 5.2, 0.02, 16, isMobile ? 80 : 140);
    const ringB = new THREE.Mesh(ringGeoB, ringMatB);
    ringB.position.set(0, 0, -6.5);
    ringB.rotation.x = -Math.PI * 0.32;
    ringB.rotation.y = -Math.PI * 0.1;
    scene.add(ringB);
    disposables.push(ringGeoA, ringMatA, ringGeoB, ringMatB);

    // Sweeping organic 3D ribbons spanning symmetrically across viewport
    const ribbonCurveA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-11, -1.8, -7.5),
      new THREE.Vector3(-5, 0.6, -6.5),
      new THREE.Vector3(0, -0.4, -7.0),
      new THREE.Vector3(5, 0.8, -6.5),
      new THREE.Vector3(11, -1.5, -7.5),
    ]);
    const ribbonGeoA = new THREE.TubeGeometry(ribbonCurveA, isMobile ? 56 : 96, 0.032, 8, false);
    const ribbonMatA = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x38bdf8),
      emissive: new THREE.Color(0x1d4ed8),
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.24,
      roughness: 0.2,
      metalness: 0.7,
    });
    const ribbonA = new THREE.Mesh(ribbonGeoA, ribbonMatA);
    scene.add(ribbonA);

    const ribbonCurveB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-11, 1.8, -8.0),
      new THREE.Vector3(-5, -0.5, -7.0),
      new THREE.Vector3(0, 0.5, -7.5),
      new THREE.Vector3(5, -0.7, -7.0),
      new THREE.Vector3(11, 1.5, -8.0),
    ]);
    const ribbonGeoB = new THREE.TubeGeometry(ribbonCurveB, isMobile ? 56 : 96, 0.028, 8, false);
    const ribbonMatB = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xc084fc),
      emissive: new THREE.Color(0x6d28d9),
      emissiveIntensity: 0.32,
      transparent: true,
      opacity: 0.2,
      roughness: 0.2,
      metalness: 0.7,
    });
    const ribbonB = new THREE.Mesh(ribbonGeoB, ribbonMatB);
    scene.add(ribbonB);
    disposables.push(ribbonGeoA, ribbonMatA, ribbonGeoB, ribbonMatB);

    // 3D Starfield Particles
    const particleCount = isMobile ? 220 : 420;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0xbfdbfe),
      new THREE.Color(0xa5b4fc),
      new THREE.Color(0x67e8f9),
      new THREE.Color(0xc084fc),
    ];

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 24;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 18;
      particlePositions[i * 3 + 2] = -Math.random() * 14;
      const c = palette[i % palette.length];
      particleColors[i * 3] = c.r;
      particleColors[i * 3 + 1] = c.g;
      particleColors[i * 3 + 2] = c.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particlesGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const particlesMat = new THREE.PointsMaterial({
      size: isMobile ? 0.06 : 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);
    disposables.push(particlesGeo, particlesMat);

    // Sync with scroll + subtle desktop cursor parallax
    let targetCamX = 0;
    let targetCamY = 0;
    let scrollProgress = 0;

    const updateScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );
      scrollProgress = window.scrollY / maxScroll;
    };
    updateScroll();

    const handlePointerMove = (e: PointerEvent) => {
      if (!isFinePointer || e.pointerType === 'touch') return;
      targetCamX = (e.clientX / window.innerWidth - 0.5) * 0.7;
      targetCamY = -(e.clientY / window.innerHeight - 0.5) * 0.45;
    };

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    let isPaused = document.hidden;
    const handleVisibility = () => {
      isPaused = document.hidden;
    };

    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (isPaused) return;

      const t = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        ringA.rotation.z = t * 0.08 + scrollProgress * Math.PI * 0.6;
        ringA.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.25) * 0.06;

        ringB.rotation.z = -t * 0.06 - scrollProgress * Math.PI * 0.5;
        ringB.rotation.x = -Math.PI * 0.32 + Math.cos(t * 0.22) * 0.06;

        ribbonA.position.y = Math.sin(t * 0.3) * 0.2 + (0.5 - scrollProgress) * 0.8;
        ribbonB.position.y = Math.cos(t * 0.28) * 0.2 - (0.5 - scrollProgress) * 0.8;

        particles.rotation.y = t * 0.02 + scrollProgress * 0.25;
        particles.rotation.x = scrollProgress * 0.18;
      }

      // Smoothly sync camera with both scroll & pointer
      const desiredY = targetCamY - scrollProgress * 1.4;
      camera.position.x += (targetCamX - camera.position.x) * 0.05;
      camera.position.y += (desiredY - camera.position.y) * 0.06;
      camera.lookAt(0, -scrollProgress * 0.8, -5);

      renderer.render(scene, camera);
    };

    if (prefersReducedMotion) {
      renderer.render(scene, camera);
    } else {
      rafId = window.requestAnimationFrame(animate);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#010205]"
      aria-hidden="true"
    >
      <div className="absolute -top-44 left-1/4 h-[520px] w-[520px] rounded-full bg-blue-700/10 blur-[150px]" />
      <div className="absolute top-1/3 right-1/6 h-[460px] w-[460px] rounded-full bg-purple-700/10 blur-[150px]" />
      <div className="absolute bottom-0 left-1/3 h-[420px] w-[420px] rounded-full bg-cyan-600/8 blur-[150px]" />
      {!webglFailed && <div ref={mountRef} className="absolute inset-0 h-full w-full" />}
      <canvas ref={starCanvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
