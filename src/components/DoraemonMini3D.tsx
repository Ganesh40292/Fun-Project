import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { sfx } from '../audio/soundfx';

interface DoraemonMini3DProps {
  dorayakiCount: number;
}

export function DoraemonMini3D({ dorayakiCount }: DoraemonMini3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const waveTriggerRef = useRef<(() => void) | null>(null);
  const [statusLine, setStatusLine] = useState('Tap Doraemon for a bell chime');

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const size = 148;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    host.replaceChildren(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 30);
    camera.position.set(0, 0.45, 4.4);

    const ambient = new THREE.AmbientLight(0xffffff, 1.3);
    const key = new THREE.DirectionalLight(0xfff5e4, 1.9);
    key.position.set(4, 6, 5);
    const rim = new THREE.DirectionalLight(0x38bdf8, 1.3);
    rim.position.set(-4, 2, -3);
    scene.add(ambient, key, rim);

    const mat = (color: number, roughness = 0.22, metalness = 0.04) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });

    const dora = new THREE.Group();
    scene.add(dora);

    const blue = mat(0x0093dd);
    const white = mat(0xffffff);
    const red = mat(0xe62e2d);
    const black = mat(0x0f172a, 0.18);
    const gold = mat(0xffc93c, 0.16, 0.85);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 28), blue);
    head.position.y = 0.72;
    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.83, 28, 28), white);
    mask.position.set(0, 0.64, 0.18);
    mask.scale.set(1.02, 0.94, 0.92);

    const eyeGeo = new THREE.SphereGeometry(0.2, 20, 20);
    const lEye = new THREE.Mesh(eyeGeo, white);
    lEye.scale.set(0.84, 1.15, 0.55);
    lEye.position.set(-0.18, 1.06, 0.85);
    const rEye = lEye.clone();
    rEye.position.x = 0.18;

    const pupilGeo = new THREE.SphereGeometry(0.06, 12, 12);
    const lPupil = new THREE.Mesh(pupilGeo, black);
    lPupil.position.set(-0.13, 1.05, 0.97);
    const rPupil = lPupil.clone();
    rPupil.position.x = 0.13;

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.12, 18, 18), red);
    nose.position.set(0, 0.88, 1.0);

    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 10, 24, Math.PI), black);
    smile.rotation.z = Math.PI;
    smile.position.set(0, 0.58, 0.95);

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 24), blue);
    body.position.y = -0.35;
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.6, 24, 24), white);
    belly.position.set(0, -0.34, 0.24);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.08, 12, 28), red);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.12;
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 18), gold);
    bell.position.set(0, 0.04, 0.72);

    const copterStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.28, 10), gold);
    copterStem.position.y = 1.8;
    const copterBlade = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.03, 0.14), gold);
    copterBlade.position.y = 1.94;

    const rightArm = new THREE.Group();
    rightArm.position.set(0.72, -0.05, 0.1);
    const armMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.56, 14), blue);
    armMesh.position.y = 0.25;
    const handMesh = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), white);
    handMesh.position.y = 0.54;
    rightArm.add(armMesh, handMesh);
    rightArm.rotation.z = -0.55;

    dora.add(
      head,
      mask,
      lEye,
      rEye,
      lPupil,
      rPupil,
      nose,
      smile,
      body,
      belly,
      collar,
      bell,
      copterStem,
      copterBlade,
      rightArm
    );

    const pointer = { x: 0, y: 0 };
    let waveTimer = 0;

    waveTriggerRef.current = () => {
      waveTimer = 1.4;
      sfx.playBellDing();
      setStatusLine(`Golden bell chimed! (${dorayakiCount + 1 > 5 ? 'Happy!' : 'Ready!'})`);
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = Math.max(-1, Math.min(1, (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1));
      pointer.y = Math.max(-1, Math.min(1, -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1));
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let last = performance.now();
    let raf = 0;
    let t = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      t += dt;

      copterBlade.rotation.y = t * 24;
      dora.position.y = Math.sin(t * 2.2) * 0.07;
      dora.rotation.y = THREE.MathUtils.lerp(dora.rotation.y, pointer.x * 0.35, dt * 5);
      dora.rotation.x = THREE.MathUtils.lerp(dora.rotation.x, -pointer.y * 0.16, dt * 5);

      if (waveTimer > 0) {
        waveTimer = Math.max(0, waveTimer - dt);
        rightArm.rotation.z = -0.55 + Math.sin(t * 18) * 0.45;
      } else {
        rightArm.rotation.z = -0.58 + Math.sin(t * 3.5) * 0.12;
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      renderer.dispose();
    };
  }, [dorayakiCount]);

  return (
    <button
      type="button"
      className="mini-mascot-card"
      onClick={() => waveTriggerRef.current?.()}
      title="Tap Doraemon for a bell chime"
    >
      <div ref={hostRef} className="mini-mascot-canvas" />
      <div className="mini-mascot-copy">
        <strong>MS-903 Companion</strong>
        <span>{statusLine}</span>
      </div>
    </button>
  );
}
