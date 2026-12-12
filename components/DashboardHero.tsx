'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import * as THREE from 'three';
import { Icon } from './Icon';

function NetworkOrb() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = host.current;
    if (!root) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.z = 5.5;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    renderer.setClearColor(0x000000, 0);
    root.appendChild(renderer.domElement);

    const globe = new THREE.Group();
    scene.add(globe);
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.17, 2),
      new THREE.MeshBasicMaterial({ color: 0x8be2a8, wireframe: true, transparent: true, opacity: 0.2 }),
    );
    globe.add(core);

    const nodesGeometry = new THREE.IcosahedronGeometry(1.16, 3);
    const nodes = new THREE.Points(
      nodesGeometry,
      new THREE.PointsMaterial({ color: 0xc3f3d0, size: 0.025, transparent: true, opacity: 0.85, sizeAttenuation: true }),
    );
    globe.add(nodes);

    const orbitMaterial = new THREE.MeshBasicMaterial({ color: 0xc3f3d0, transparent: true, opacity: 0.32 });
    const orbitA = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.004, 6, 150), orbitMaterial);
    orbitA.rotation.set(0.82, 0.18, 0.34);
    const orbitB = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.003, 6, 150), orbitMaterial.clone());
    orbitB.rotation.set(1.24, 0.5, -0.4);
    globe.add(orbitA, orbitB);

    const markerMaterial = new THREE.MeshBasicMaterial({ color: 0xd9ffe2 });
    const markers: THREE.Mesh[] = [];
    const markerVectors = [new THREE.Vector3(-0.18, 0.68, 0.92), new THREE.Vector3(0.72, 0.25, 0.82), new THREE.Vector3(-0.76, -0.2, 0.82)];
    markerVectors.forEach((position) => {
      const marker = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), markerMaterial.clone());
      marker.position.copy(position.normalize().multiplyScalar(1.2));
      globe.add(marker);
      markers.push(marker);
    });
    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.28, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0x4bbf72, transparent: true, opacity: 0.035, side: THREE.BackSide }),
    );
    globe.add(atmosphere);
    globe.rotation.x = -0.18;
    globe.rotation.y = -0.35;

    const resize = () => {
      const width = Math.max(root.clientWidth, 1);
      const height = Math.max(root.clientHeight, 1);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    resize();

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    const animate = (time: number) => {
      if (!reduceMotion) {
        globe.rotation.y = -0.35 + time * 0.00012;
        globe.rotation.x = -0.18 + Math.sin(time * 0.00032) * 0.035;
        markers.forEach((marker, index) => {
          const pulse = 1 + Math.sin(time * 0.002 + index * 1.8) * 0.2;
          marker.scale.setScalar(pulse);
        });
      }
      renderer.render(scene, camera);
      frame = window.requestAnimationFrame(animate);
    };
    frame = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} aria-hidden="true" className="pointer-events-none absolute -right-10 -top-12 hidden h-[360px] w-[420px] opacity-90 md:block lg:-right-2 lg:h-[420px] lg:w-[480px]" />;
}

export function DashboardHero({ firstName }: { firstName: string }) {
  return (
    <section className="relative isolate overflow-hidden rounded-2xl bg-[#153923] px-6 py-7 text-white sm:px-8 sm:py-9">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_40%,rgba(80,177,105,0.34),transparent_38%),linear-gradient(110deg,#153923_0%,#1c5030_60%,#17432a_100%)]" />
      <NetworkOrb />
      <div className="relative z-10 max-w-xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b9e6c4]">Your ADIFY workspace</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Good to see you, {firstName}</h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-white/75">Bring people together. Keep your events organized and discover what’s happening across Africa.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/dashboard/events/new" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-bold text-[#17432a] transition-colors hover:bg-[#eaf7ed]"><Icon name="create" className="text-[#247a45]" />Create an event</Link>
          <Link href="/discover" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/25 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10"><Icon name="search" className="text-white" />Discover events</Link>
        </div>
      </div>
    </section>
  );
}
