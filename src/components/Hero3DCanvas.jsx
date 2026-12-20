import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Light-luxury Three.js WebGL layer with soft ivory cream pearls,
 * warm caramel-gold droplets, and sky-blue spheres reacting to cursor parallax.
 */
export default function Hero3DCanvas({ accentColor = '#C58B46', slideIndex = 0 }) {
  const containerRef = useRef(null);
  const accentRef = useRef(new THREE.Color(accentColor));
  const pulseRef = useRef(0);

  useEffect(() => {
    accentRef.current = new THREE.Color(accentColor || '#C58B46');
    pulseRef.current = 1.0;
  }, [accentColor, slideIndex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      50,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 0.4, 9);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xfffdf8, 1.35);
    scene.add(ambient);

    const warmLight = new THREE.PointLight(0xd49b54, 3.2, 24);
    warmLight.position.set(4, 4, 5);
    scene.add(warmLight);

    const coolLight = new THREE.PointLight(0x60a5fa, 2.8, 24);
    coolLight.position.set(-5, -2, 4);
    scene.add(coolLight);

    const orbsGroup = new THREE.Group();
    scene.add(orbsGroup);

    const sphereGeo = new THREE.SphereGeometry(1, 28, 28);
    const ivoryMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff8e7,
      roughness: 0.15,
      metalness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.85,
    });
    const caramelMat = new THREE.MeshStandardMaterial({
      color: 0xc58b46,
      roughness: 0.22,
      metalness: 0.65,
      transparent: true,
      opacity: 0.8,
    });
    const skyBlueMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      roughness: 0.18,
      metalness: 0.25,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.78,
    });

    const orbs = [];
    for (let i = 0; i < 20; i++) {
      const mat = i % 3 === 0 ? caramelMat : i % 3 === 1 ? ivoryMat : skyBlueMat;
      const mesh = new THREE.Mesh(sphereGeo, mat);
      const scale = 0.09 + Math.random() * 0.22;
      mesh.scale.setScalar(scale);
      const angle = (i / 20) * Math.PI * 2;
      const radius = 3.6 + Math.random() * 4.5;
      const y = (Math.random() - 0.5) * 4.6;
      mesh.position.set(Math.cos(angle) * radius, y, (Math.random() - 0.5) * 3.5);
      orbsGroup.add(mesh);
      orbs.push({
        mesh,
        baseY: y,
        angle,
        radius,
        speed: 0.12 + Math.random() * 0.18,
        bobSpeed: 0.8 + Math.random(),
        bobAmp: 0.18 + Math.random() * 0.3,
      });
    }

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e) => {
      const rect = container.getBoundingClientRect();
      pointer.tx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      pointer.ty = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      camera.position.x = pointer.x * 0.65;
      camera.position.y = 0.4 - pointer.y * 0.45;
      camera.lookAt(0, 0, 0);

      warmLight.color.lerp(accentRef.current, 0.05);
      pulseRef.current *= 0.94;

      for (const orb of orbs) {
        orb.angle += orb.speed * (0.007 + pulseRef.current * 0.015);
        orb.mesh.position.x = Math.cos(orb.angle) * orb.radius;
        orb.mesh.position.y = orb.baseY + Math.sin(t * orb.bobSpeed + orb.angle) * orb.bobAmp;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      sphereGeo.dispose();
      ivoryMat.dispose();
      caramelMat.dispose();
      skyBlueMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="pointer-events-none absolute inset-0 z-20 overflow-hidden" />;
}
