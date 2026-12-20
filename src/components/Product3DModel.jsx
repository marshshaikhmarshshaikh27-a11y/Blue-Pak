import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Interactive 360-degree 3D Product Packaging Inspector built with Three.js.
 * Renders a Butter Foil Block, Luxury Tub, or Cream Carton depending on category/weight.
 */
export default function Product3DModel({ product }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !product) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      50
    );
    camera.position.set(0, 0.55, 5.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 1.0);
    scene.add(ambient);

    const dirLight1 = new THREE.DirectionalLight(0xfffbeb, 2.2);
    dirLight1.position.set(4, 6, 5);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x3b82f6, 1.6);
    dirLight2.position.set(-5, -2, 3);
    scene.add(dirLight2);

    const group = new THREE.Group();
    scene.add(group);

    // Load product image as texture for the front face
    const texLoader = new THREE.TextureLoader();
    const productTex = texLoader.load(product.image_url);
    productTex.colorSpace = THREE.SRGBColorSpace;

    const accent = new THREE.Color(product.accent_color || '#F4B942');

    const isCream = product.category === 'Cream';
    const isTub = (product.weight || '').toLowerCase().includes('tub');

    const royalSideMat = new THREE.MeshStandardMaterial({
      color: 0x0d286b,
      roughness: 0.25,
      metalness: 0.55,
    });
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: accent,
      roughness: 0.2,
      metalness: 0.85,
    });
    const frontMat = new THREE.MeshStandardMaterial({
      map: productTex,
      roughness: 0.22,
      metalness: 0.18,
    });

    let packMesh;
    if (isTub) {
      // Luxury cylindrical dairy tub
      const bodyGeo = new THREE.CylinderGeometry(1.35, 1.12, 1.35, 48);
      const bodyMesh = new THREE.Mesh(bodyGeo, [royalSideMat, frontMat, royalSideMat]);
      const lidGeo = new THREE.CylinderGeometry(1.42, 1.42, 0.22, 48);
      const lidMesh = new THREE.Mesh(lidGeo, [goldTrimMat, frontMat, royalSideMat]);
      lidMesh.position.y = 0.78;
      group.add(bodyMesh, lidMesh);
      packMesh = bodyMesh;
    } else if (isCream) {
      // Tall Tetra Cream Carton
      const cartonGeo = new THREE.BoxGeometry(1.55, 2.45, 1.25);
      const materials = [royalSideMat, royalSideMat, goldTrimMat, royalSideMat, frontMat, frontMat];
      packMesh = new THREE.Mesh(cartonGeo, materials);
      const capGeo = new THREE.CylinderGeometry(0.24, 0.26, 0.22, 24);
      const capMesh = new THREE.Mesh(capGeo, goldTrimMat);
      capMesh.position.set(0.32, 1.33, 0.25);
      group.add(packMesh, capMesh);
    } else {
      // Classic Royal Butter Block
      const blockGeo = new THREE.BoxGeometry(2.55, 1.45, 1.25);
      const materials = [goldTrimMat, goldTrimMat, royalSideMat, royalSideMat, frontMat, frontMat];
      packMesh = new THREE.Mesh(blockGeo, materials);
      group.add(packMesh);
    }

    // Orbiting Golden Halo Ring
    const ringGeo = new THREE.TorusGeometry(2.1, 0.03, 16, 80);
    const ringMat = new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 0.35,
      metalness: 0.9,
      roughness: 0.15,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.4;
    group.add(ring);

    // Drag to rotate interaction
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let velX = 0.008;
    let velY = 0;

    const onDown = (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      velX = dx * 0.008;
      velY = dy * 0.006;
      group.rotation.y += velX;
      group.rotation.x = Math.max(-0.65, Math.min(0.65, group.rotation.x + velY));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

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
      if (!isDragging) {
        group.rotation.y += 0.007;
        group.rotation.x += (Math.sin(t * 0.8) * 0.12 - group.rotation.x) * 0.04;
      }
      group.position.y = Math.sin(t * 1.6) * 0.08;
      ring.rotation.z = t * 0.45;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      productTex.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, [product]);

  return (
    <div className="relative h-full w-full">
      <div ref={mountRef} className="h-full w-full" />
      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-slate-950/70 px-3 py-1 text-[11px] font-medium text-amber-200 backdrop-blur-md">
        Drag to rotate 3D pack
      </div>
    </div>
  );
}
