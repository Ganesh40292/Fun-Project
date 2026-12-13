import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { GadgetIconId } from '../data/cosmosData';

interface GadgetTurntable3DProps {
  iconId: GadgetIconId;
}

function buildGadgetMesh(iconId: GadgetIconId): THREE.Group {
  const root = new THREE.Group();
  const mat = (color: number, roughness = 0.22, metalness = 0.18) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  switch (iconId) {
    case 'door': {
      const pink = mat(0xff6b9d, 0.25, 0.08);
      const panelMat = mat(0xff8eb7, 0.28, 0.05);
      const gold = mat(0xffd166, 0.16, 0.85);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.35, 0.18), pink);
      const portal = new THREE.Mesh(
        new THREE.PlaneGeometry(1.18, 2.02),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
      );
      portal.position.z = -0.02;
      const leaf = new THREE.Group();
      leaf.position.set(-0.62, 0, 0.08);
      const board = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.04, 0.08), pink);
      board.position.x = 0.6;
      const inset = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.72, 0.1), panelMat);
      inset.position.set(0.6, 0.48, 0.02);
      const inset2 = inset.clone();
      inset2.position.y = -0.48;
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), gold);
      knob.position.set(1.06, -0.02, 0.08);
      leaf.add(board, inset, inset2, knob);
      leaf.rotation.y = -0.58;
      root.add(frame, portal, leaf);
      break;
    }
    case 'copter': {
      const yellow = mat(0xfacc15, 0.18, 0.35);
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
        yellow
      );
      cap.position.y = -0.35;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.75, 16), yellow);
      stem.position.y = 0.2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.05, 0.24), yellow);
      blade.position.y = 0.58;
      root.add(cap, stem, blade);
      root.userData.spinPart = blade;
      break;
    }
    case 'timemachine': {
      const gold = mat(0xffc93c, 0.18, 0.85);
      const teal = mat(0x0ea5e9, 0.2, 0.2);
      const cushion = mat(0xf43f5e, 0.4, 0.05);
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 1.35), teal);
      base.position.y = -0.35;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.18, 0.65), cushion);
      seat.position.set(0, -0.18, -0.15);
      const consolePost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.68, 16), gold);
      consolePost.position.set(0, 0.05, 0.42);
      const consoleTop = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.3, 0.24), teal);
      consoleTop.position.set(0, 0.42, 0.42);
      consoleTop.rotation.x = -0.35;
      const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.04, 12, 40), gold);
      orbitRing.rotation.x = Math.PI / 2.6;
      root.add(base, seat, consolePost, consoleTop, orbitRing);
      root.userData.spinPart = orbitRing;
      break;
    }
    case 'smalllight': {
      const gold = mat(0xfbbf24, 0.2, 0.75);
      const dark = mat(0x0f172a, 0.25, 0.4);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 1.3, 24), gold);
      body.rotation.z = Math.PI / 2;
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.26, 0.42, 24), gold);
      head.rotation.z = Math.PI / 2;
      head.position.x = -0.75;
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 16), mat(0xf43f5e));
      btn.position.set(0.1, 0.26, 0);
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.62, 1.15, 24, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.35,
          side: THREE.DoubleSide,
        })
      );
      cone.rotation.z = -Math.PI / 2;
      cone.position.x = -1.42;
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.35, 24), dark);
      lens.rotation.y = -Math.PI / 2;
      lens.position.x = -0.96;
      root.add(body, head, btn, lens, cone);
      break;
    }
    case 'memorybread': {
      const crust = mat(0xd97706, 0.55, 0.05);
      const crumb = mat(0xfef3c7, 0.6, 0.02);
      const ink = mat(0x1e3a8a, 0.4, 0.05);
      const slice = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.55, 0.24), crust);
      const inner = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.35, 0.26), crumb);
      root.add(slice, inner);
      for (let i = -1; i <= 1; i++) {
        const line = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.07, 0.28), ink);
        line.position.y = i * 0.32;
        root.add(line);
      }
      break;
    }
    case 'compass': {
      const brass = mat(0xfbbf24, 0.2, 0.85);
      const glass = mat(0x0ea5e9, 0.15, 0.2);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.12, 18, 40), brass);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.14, 32), glass);
      disc.rotation.x = Math.PI / 2;
      const needle = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.15, 6), mat(0xfef08a, 0.2, 0.5));
      needle.position.z = 0.14;
      root.add(ring, disc, needle);
      root.userData.spinPart = needle;
      break;
    }
    case 'hoop': {
      const ringA = new THREE.Mesh(
        new THREE.TorusGeometry(0.95, 0.13, 18, 44),
        mat(0xff6b9d, 0.2, 0.25)
      );
      const ringB = new THREE.Mesh(
        new THREE.TorusGeometry(0.68, 0.06, 14, 36),
        mat(0x38bdf8, 0.2, 0.4)
      );
      ringB.rotation.y = 0.45;
      root.add(ringA, ringB);
      root.userData.spinPart = ringB;
      break;
    }
    case 'phonebooth': {
      const frame = mat(0x38bdf8, 0.22, 0.28);
      const glass = new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.42,
        roughness: 0.1,
      });
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.05, 1.1), glass);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.22, 1.26), frame);
      roof.position.y = 1.05;
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.18, 1.22), frame);
      base.position.y = -1.05;
      const phone = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.45, 0.2), mat(0xfbbf24, 0.2, 0.7));
      root.add(box, roof, base, phone);
      break;
    }
  }
  return root;
}

export function GadgetTurntable3D({ iconId }: GadgetTurntable3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const width = Math.max(220, host.clientWidth || 280);
    const height = 210;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    host.replaceChildren(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 40);
    camera.position.set(0, 0.35, 4.3);

    const ambient = new THREE.AmbientLight(0xffffff, 1.2);
    const key = new THREE.DirectionalLight(0xfff7ed, 2.0);
    key.position.set(3, 5, 5);
    const rim = new THREE.DirectionalLight(0x38bdf8, 1.4);
    rim.position.set(-4, 2, -4);
    scene.add(ambient, key, rim);

    const model = buildGadgetMesh(iconId);
    scene.add(model);

    let dragging = false;
    let prevX = 0;
    let prevY = 0;
    let rotY = -0.3;
    let rotX = 0.15;
    let raf = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      rotY += (e.clientX - prevX) * 0.012;
      rotX = Math.max(-0.7, Math.min(0.7, rotX + (e.clientY - prevY) * 0.01));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
    };

    const canvas = renderer.domElement;
    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (!dragging) rotY += dt * 0.8;
      model.rotation.y = rotY;
      model.rotation.x = rotX;
      const spinPart = model.userData.spinPart as THREE.Object3D | undefined;
      if (spinPart) {
        spinPart.rotation.y += dt * 2.4;
      }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      renderer.dispose();
    };
  }, [iconId]);

  return (
    <div className="turntable-wrap">
      <div ref={hostRef} className="turntable-canvas-host" aria-label="Interactive 3D gadget viewer" />
      <span className="turntable-hint">Drag to inspect 360°</span>
    </div>
  );
}
