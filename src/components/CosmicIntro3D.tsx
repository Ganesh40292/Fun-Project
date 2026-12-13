import { useEffect, useImperativeHandle, useRef, useState, forwardRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ArrowRight, Maximize2 } from 'lucide-react';
import { sfx } from '../audio/soundfx';
import { DORAEMON_WELCOME_QUOTE, PROJECT_NAME, PROJECT_SUBTITLE } from '../data/cosmosData';
import {
  DOOR_DESTINATIONS,
  DestinationId,
  IntroQualityId,
} from '../data/upgradesData';

export interface CosmicIntroHandle {
  replay: () => void;
  replayFromVortex: () => void;
  launchWallpaper: () => void;
}

interface CosmicIntro3DProps {
  visible: boolean;
  onEnterSite: () => void;
  destination: DestinationId;
  onChangeDestination: (id: DestinationId) => void;
  quality: IntroQualityId;
  onChangeQuality: (id: IntroQualityId) => void;
  warpSpeed: number;
  onChangeWarpSpeed: (speed: number) => void;
}

type IntroPhase = 'gate' | 'playing' | 'showcase' | 'done';

export const CosmicIntro3D = forwardRef<CosmicIntroHandle, CosmicIntro3DProps>(
  function CosmicIntro3D(
    {
      visible,
      onEnterSite,
      destination,
      onChangeDestination,
      quality,
      onChangeQuality,
      warpSpeed,
      onChangeWarpSpeed,
    },
    ref
  ) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const onEnterSiteRef = useRef(onEnterSite);
    onEnterSiteRef.current = onEnterSite;

    const destRef = useRef(destination);
    destRef.current = destination;
    const qualityRef = useRef(quality);
    qualityRef.current = quality;
    const speedRef = useRef(warpSpeed);
    speedRef.current = warpSpeed;
    const gyroTargetRef = useRef({ x: 0, y: 0 });
    const applySettingsRef = useRef<(() => void) | null>(null);

    const [phase, setPhase] = useState<IntroPhase>('gate');
    const [titleState, setTitleState] = useState<'hidden' | 'active' | 'exit'>('hidden');
    const [quoteVisible, setQuoteVisible] = useState(false);
    const [gyroEnabled, setGyroEnabled] = useState(false);
    const [wallpaperMode, setWallpaperMode] = useState(false);
    const wallpaperRef = useRef(wallpaperMode);
    wallpaperRef.current = wallpaperMode;

    const actionsRef = useRef<{
      start: () => void;
      startFromVortex: () => void;
      startWallpaper: () => void;
      finish: () => void;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      replay: () => {
        actionsRef.current?.start();
      },
      replayFromVortex: () => {
        actionsRef.current?.startFromVortex();
      },
      launchWallpaper: () => {
        actionsRef.current?.startWallpaper();
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      // ==========================================
      // 1. RENDERER, IBL & POST-PROCESSING
      // ==========================================
      const getEffectiveDpr = () =>
        Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);

      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(getEffectiveDpr());
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x030617);
      scene.fog = new THREE.FogExp2(0x040920, 0.009);

      // Procedural lightweight equirectangular studio reflection map (avoids RoomEnvironment WebGL2 texImage3D overhead)
      const envCanvas = document.createElement('canvas');
      envCanvas.width = 128;
      envCanvas.height = 64;
      const envCtx = envCanvas.getContext('2d')!;
      const envGrad = envCtx.createLinearGradient(0, 0, 0, 64);
      envGrad.addColorStop(0, '#bae6fd');
      envGrad.addColorStop(0.45, '#38bdf8');
      envGrad.addColorStop(0.65, '#1e1b4b');
      envGrad.addColorStop(1, '#050816');
      envCtx.fillStyle = envGrad;
      envCtx.fillRect(0, 0, 128, 64);
      envCtx.fillStyle = 'rgba(255, 248, 225, 0.85)';
      envCtx.beginPath();
      envCtx.arc(92, 18, 12, 0, Math.PI * 2);
      envCtx.fill();
      const envTex = new THREE.CanvasTexture(envCanvas);
      envTex.mapping = THREE.EquirectangularReflectionMapping;
      envTex.colorSpace = THREE.SRGBColorSpace;
      scene.environment = envTex;
      scene.environmentIntensity = 0.55;

      const camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        260
      );
      camera.position.set(0, 0, 14);

      const composer = new EffectComposer(renderer);
      composer.setPixelRatio(getEffectiveDpr());
      composer.setSize(window.innerWidth, window.innerHeight);
      const renderPass = new RenderPass(scene, camera);
      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.3,
        0.55,
        1.18
      );
      const outputPass = new OutputPass();
      composer.addPass(renderPass);
      composer.addPass(bloomPass);
      composer.addPass(outputPass);

      // ==========================================
      // 2. COSMIC ANIME STUDIO LIGHTING
      // ==========================================
      const hemiLight = new THREE.HemisphereLight(0x8be0ff, 0x1e1b4b, 0.72);
      scene.add(hemiLight);

      const sunKeyLight = new THREE.DirectionalLight(0xfff5e4, 1.55);
      sunKeyLight.position.set(6.5, 9, -45);
      sunKeyLight.target.position.set(0.8, 0, -54);
      sunKeyLight.castShadow = true;
      sunKeyLight.shadow.mapSize.set(1024, 1024);
      sunKeyLight.shadow.camera.near = 1;
      sunKeyLight.shadow.camera.far = 36;
      sunKeyLight.shadow.camera.left = -8;
      sunKeyLight.shadow.camera.right = 8;
      sunKeyLight.shadow.camera.top = 8;
      sunKeyLight.shadow.camera.bottom = -8;
      sunKeyLight.shadow.bias = -0.0005;
      scene.add(sunKeyLight, sunKeyLight.target);

      const cyanRimLight = new THREE.DirectionalLight(0x38bdf8, 1.7);
      cyanRimLight.position.set(-7, 5, -66);
      cyanRimLight.target.position.set(0.5, 0, -54);
      scene.add(cyanRimLight, cyanRimLight.target);

      const pinkPortalLight = new THREE.PointLight(0xff77b7, 2.8, 18);
      pinkPortalLight.position.set(0, 0.2, -55.2);
      scene.add(pinkPortalLight);

      const tunnelLight = new THREE.PointLight(0x7dd3fc, 3.2, 26);
      scene.add(tunnelLight);

      const velvetMat = (color: number, _sheenColor = 0xbae6fd, roughness = 0.44) =>
        new THREE.MeshPhysicalMaterial({
          color,
          roughness,
          metalness: 0.02,
          clearcoat: 0.24,
          clearcoatRoughness: 0.32,
        });

      const glossyMat = (color: number, roughness = 0.16, metalness = 0.05) =>
        new THREE.MeshPhysicalMaterial({
          color,
          roughness,
          metalness,
          clearcoat: 0.92,
          clearcoatRoughness: 0.1,
        });

      // ==========================================
      // 3. PROCEDURAL TEXTURES
      // ==========================================
      const createGlowDotTexture = () => {
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 64;
        const ctx = c.getContext('2d')!;
        const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, 'rgba(255, 255, 255, 1)');
        g.addColorStop(0.28, 'rgba(220, 244, 255, 0.8)');
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 64, 64);
        return new THREE.CanvasTexture(c);
      };

      const createSparkleStarTexture = () => {
        const c = document.createElement('canvas');
        c.width = 96;
        c.height = 96;
        const ctx = c.getContext('2d')!;
        ctx.translate(48, 48);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 42);
        g.addColorStop(0, 'rgba(255, 255, 255, 1)');
        g.addColorStop(0.22, 'rgba(254, 240, 138, 0.85)');
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, 42, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        for (let r = 0; r < 2; r++) {
          ctx.save();
          ctx.rotate((r * Math.PI) / 2);
          ctx.beginPath();
          ctx.ellipse(0, 0, 36, 3.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        return new THREE.CanvasTexture(c);
      };

      const createNebulaCloudTexture = () => {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 256;
        const ctx = c.getContext('2d')!;
        const lobes: [number, number, number, string][] = [
          [128, 128, 86, 'rgba(139, 92, 246, 0.35)'],
          [88, 120, 64, 'rgba(56, 189, 248, 0.32)'],
          [168, 136, 66, 'rgba(244, 114, 182, 0.30)'],
        ];
        lobes.forEach(([x, y, r, col]) => {
          const g = ctx.createRadialGradient(x, y, 4, x, y, r);
          g.addColorStop(0, col);
          g.addColorStop(1, 'rgba(15, 23, 66, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        });
        return new THREE.CanvasTexture(c);
      };

      const createRotorBlurTexture = () => {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 256;
        const ctx = c.getContext('2d')!;
        ctx.translate(128, 128);
        for (let i = 0; i < 2; i++) {
          ctx.save();
          ctx.rotate(i * Math.PI);
          const g = ctx.createRadialGradient(0, 0, 16, 0, 0, 124);
          g.addColorStop(0, 'rgba(250, 204, 21, 0)');
          g.addColorStop(0.35, 'rgba(254, 240, 138, 0.42)');
          g.addColorStop(0.85, 'rgba(250, 204, 21, 0.62)');
          g.addColorStop(1, 'rgba(250, 204, 21, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, 124, -0.45, 0.45);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        return new THREE.CanvasTexture(c);
      };

      const glowDotTex = createGlowDotTexture();
      const sparkleStarTex = createSparkleStarTexture();
      const nebulaCloudTex = createNebulaCloudTexture();
      const rotorBlurTex = createRotorBlurTexture();

      // ==========================================
      // 4. DEEP COSMIC GALAXY & CELESTIAL PROPS
      // ==========================================
      const cosmosCenter = new THREE.Vector3(0, 0, -56);
      const cosmicUniforms = {
        uTime: { value: 0 },
        uBlend: { value: 0 },
        uCenter: { value: cosmosCenter },
        uSkyTop: { value: new THREE.Color(0x050921) },
        uSkyMid: { value: new THREE.Color(0x102759) },
        uSkyHorizon: { value: new THREE.Color(0x26468c) },
        uNebulaTint: { value: new THREE.Color(0x8be0ff) },
      };

      const cosmicDome = new THREE.Mesh(
        new THREE.SphereGeometry(135, 48, 32),
        new THREE.ShaderMaterial({
          uniforms: cosmicUniforms,
          side: THREE.BackSide,
          depthWrite: false,
          transparent: true,
          vertexShader: `
            varying vec3 vWorldPos;
            void main() {
              vec4 wp = modelMatrix * vec4(position, 1.0);
              vWorldPos = wp.xyz;
              gl_Position = projectionMatrix * viewMatrix * wp;
            }
          `,
          fragmentShader: `
            uniform float uTime;
            uniform float uBlend;
            uniform vec3 uCenter;
            uniform vec3 uSkyTop;
            uniform vec3 uSkyMid;
            uniform vec3 uSkyHorizon;
            uniform vec3 uNebulaTint;
            varying vec3 vWorldPos;

            float hash(vec3 p) {
              p = fract(p * 0.3183099 + 0.1);
              p *= 17.0;
              return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
            }

            float noise(vec3 x) {
              vec3 i = floor(x);
              vec3 f = fract(x);
              f = f * f * (3.0 - 2.0 * f);
              return mix(
                mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
                    mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                    mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
                f.z
              );
            }

            void main() {
              vec3 dir = normalize(vWorldPos - uCenter);
              float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

              vec3 col = mix(uSkyTop, uSkyMid, smoothstep(0.14, 0.62, h));
              col = mix(col, uSkyHorizon, smoothstep(0.34, 0.72, h) * 0.45);

              float band = exp(-pow((dir.y - dir.x * 0.35 + 0.05) * 3.4, 2.0));
              float n1 = noise(dir * 4.5 + vec3(uTime * 0.015, 0.0, -uTime * 0.01));
              float n2 = noise(dir * 9.0 - vec3(0.0, uTime * 0.02, 0.0));
              float nebula = smoothstep(0.32, 0.85, n1 * 0.7 + n2 * 0.3);

              vec3 tealNeb = uNebulaTint;
              vec3 violetNeb = vec3(0.46, 0.22, 0.82);
              vec3 sakuraNeb = vec3(0.95, 0.38, 0.68);

              col += mix(violetNeb, tealNeb, n2) * band * nebula * 0.68;
              col += sakuraNeb * smoothstep(0.52, 0.90, n1) * band * 0.34;

              gl_FragColor = vec4(col, uBlend);
            }
          `,
        })
      );
      cosmicDome.position.copy(cosmosCenter);
      cosmicDome.visible = false;
      scene.add(cosmicDome);

      const cosmicWorldGroup = new THREE.Group();
      scene.add(cosmicWorldGroup);

      const starCount = 1100;
      const starPos = new Float32Array(starCount * 3);
      const starCol = new Float32Array(starCount * 3);
      const starPalette = [
        new THREE.Color(0xffffff),
        new THREE.Color(0xbae6fd),
        new THREE.Color(0xfef08a),
        new THREE.Color(0xfbcfe8),
        new THREE.Color(0xddd6fe),
      ];

      for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 28 + Math.random() * 68;
        starPos[i * 3] = cosmosCenter.x + r * Math.sin(phi) * Math.cos(theta);
        starPos[i * 3 + 1] = cosmosCenter.y + r * Math.sin(phi) * Math.sin(theta);
        starPos[i * 3 + 2] = cosmosCenter.z + r * Math.cos(phi);

        const c = starPalette[i % starPalette.length];
        starCol[i * 3] = c.r;
        starCol[i * 3 + 1] = c.g;
        starCol[i * 3 + 2] = c.b;
      }

      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
      const starMat = new THREE.PointsMaterial({
        map: glowDotTex,
        size: 1.25,
        transparent: true,
        opacity: 0,
        vertexColors: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const cosmicStars = new THREE.Points(starGeo, starMat);
      cosmicWorldGroup.add(cosmicStars);

      const nebulaClouds: THREE.Sprite[] = [];
      const nebulaCoords: [number, number, number, number, number][] = [
        [-10, 4.5, -76, 11, 0.38],
        [9, -3.2, -74, 12, 0.35],
        [-6, -4.8, -70, 9.5, 0.32],
        [11, 5.2, -82, 13, 0.32],
      ];
      nebulaCoords.forEach(([x, y, z, s, op]) => {
        const mat = new THREE.SpriteMaterial({
          map: nebulaCloudTex,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const sp = new THREE.Sprite(mat);
        sp.position.set(x, y, z);
        sp.scale.set(s * 1.4, s, 1);
        sp.userData = { baseOp: op, baseX: x, baseY: y, phase: Math.random() * Math.PI * 2 };
        cosmicWorldGroup.add(sp);
        nebulaClouds.push(sp);
      });

      const planetGroup = new THREE.Group();
      planetGroup.position.set(-13.8, 8.2, -86);
      const planetBody = new THREE.Mesh(
        new THREE.SphereGeometry(2.2, 36, 36),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x1e3a8a,
          emissiveIntensity: 0.35,
          roughness: 0.55,
        })
      );
      const planetRing = new THREE.Mesh(
        new THREE.RingGeometry(2.9, 4.3, 48),
        new THREE.MeshBasicMaterial({
          color: 0xf472b6,
          transparent: true,
          opacity: 0.52,
          side: THREE.DoubleSide,
        })
      );
      planetRing.rotation.set(Math.PI * 0.38, 0.25, -0.32);
      planetGroup.add(planetBody, planetRing);
      planetGroup.visible = false;
      cosmicWorldGroup.add(planetGroup);

      const moonSphere = new THREE.Mesh(
        new THREE.SphereGeometry(1.85, 36, 36),
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          vertexShader: `
            varying vec3 vNormal;
            void main() {
              vNormal = normalize(normalMatrix * normal);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            varying vec3 vNormal;
            void main() {
              vec3 lightDir = normalize(vec3(0.75, 0.45, 0.45));
              float ndl = dot(normalize(vNormal), lightDir);
              float lit = smoothstep(0.05, 0.36, ndl);
              vec3 glowCol = vec3(1.12, 0.98, 0.58);
              gl_FragColor = vec4(glowCol, lit);
            }
          `,
        })
      );
      moonSphere.position.set(14.8, 9.0, -88);
      moonSphere.visible = false;
      cosmicWorldGroup.add(moonSphere);

      const shootingStars: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial>[] = [];
      for (let i = 0; i < 4; i++) {
        const sMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.015, 0.055, 3.6, 8),
          new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0xfef08a : 0x7dd3fc,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        sMesh.rotation.z = Math.PI * 0.32;
        sMesh.userData = {
          timer: i * 1.9,
          duration: 1.15,
          cooldown: 3.4 + i * 1.1,
          active: false,
          startX: 0,
          startY: 0,
          z: -68 - i * 4,
        };
        cosmicWorldGroup.add(sMesh);
        shootingStars.push(sMesh);
      }

      const moteCount = 130;
      const motePos = new Float32Array(moteCount * 3);
      const moteColors = new Float32Array(moteCount * 3);
      const moteMeta: { vy: number; vx: number; phase: number }[] = [];
      const motePalette = [
        new THREE.Color(0xfef08a),
        new THREE.Color(0x7dd3fc),
        new THREE.Color(0xf9a8d4),
        new THREE.Color(0xffffff),
      ];

      for (let i = 0; i < moteCount; i++) {
        motePos[i * 3] = (Math.random() - 0.5) * 18;
        motePos[i * 3 + 1] = (Math.random() - 0.5) * 11;
        motePos[i * 3 + 2] = -52 - Math.random() * 18;
        const col = motePalette[i % motePalette.length];
        moteColors[i * 3] = col.r;
        moteColors[i * 3 + 1] = col.g;
        moteColors[i * 3 + 2] = col.b;
        moteMeta.push({
          vy: 0.14 + Math.random() * 0.24,
          vx: (Math.random() - 0.5) * 0.18,
          phase: Math.random() * Math.PI * 2,
        });
      }

      const moteGeo = new THREE.BufferGeometry();
      moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
      moteGeo.setAttribute('color', new THREE.BufferAttribute(moteColors, 3));
      const moteMat = new THREE.PointsMaterial({
        map: sparkleStarTex,
        size: 0.42,
        transparent: true,
        opacity: 0,
        vertexColors: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const cosmicMotes = new THREE.Points(moteGeo, moteMat);
      cosmicWorldGroup.add(cosmicMotes);

      const burstCount = 48;
      const burstPos = new Float32Array(burstCount * 3);
      const burstVel: THREE.Vector3[] = Array.from({ length: burstCount }, () => new THREE.Vector3());
      const burstGeo = new THREE.BufferGeometry();
      burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
      const burstMat = new THREE.PointsMaterial({
        map: sparkleStarTex,
        color: 0xfef08a,
        size: 0.55,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const burstPoints = new THREE.Points(burstGeo, burstMat);
      scene.add(burstPoints);

      let burstLife = 0;
      const triggerStarburst = (origin: THREE.Vector3) => {
        burstLife = 1.15;
        const pos = burstGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < burstCount; i++) {
          pos.setXYZ(i, origin.x, origin.y + 0.35, origin.z + 0.2);
          const a = Math.random() * Math.PI * 2;
          const elev = (Math.random() - 0.35) * 1.4;
          const spd = 2.4 + Math.random() * 3.8;
          burstVel[i].set(Math.cos(a) * spd, elev * spd, (Math.random() - 0.5) * 2.2);
        }
        pos.needsUpdate = true;
      };

      // ==========================================
      // 5. TIME MACHINE TUNNEL & CLOCKS
      // ==========================================
      const tunnelGroup = new THREE.Group();
      scene.add(tunnelGroup);

      const tunnelCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 16),
        new THREE.Vector3(1.15, 0.55, 3),
        new THREE.Vector3(-1.3, -0.5, -14),
        new THREE.Vector3(1.0, 0.45, -31),
        new THREE.Vector3(0, -0.1, -45),
        new THREE.Vector3(0, -0.1, -50.8),
      ]);

      const tunnelUniforms = {
        uTime: { value: 0 },
        uOpacity: { value: 1 },
      };

      const vortexTube = new THREE.Mesh(
        new THREE.TubeGeometry(tunnelCurve, 128, 4.9, 40, false),
        new THREE.ShaderMaterial({
          uniforms: tunnelUniforms,
          side: THREE.BackSide,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform float uTime;
            uniform float uOpacity;
            varying vec2 vUv;

            void main() {
              float flow = vUv.x * 26.0 - uTime * 2.7;
              float angle = vUv.y * 6.2831853;

              float spiralA = sin(angle * 4.0 + flow * 1.35);
              float spiralB = sin(angle * 7.0 - flow * 1.85 + 1.5);
              float gridRing = smoothstep(0.90, 0.99, abs(sin(vUv.x * 85.0 - uTime * 3.8)));
              float gridLine = smoothstep(0.92, 0.995, abs(sin(angle * 8.0 + sin(vUv.x * 12.0) * 1.4)));

              vec3 cyan = vec3(0.05, 0.78, 1.0);
              vec3 cobalt = vec3(0.26, 0.28, 0.95);
              vec3 magenta = vec3(0.95, 0.35, 0.75);
              vec3 amber = vec3(1.0, 0.76, 0.22);

              vec3 col = mix(cobalt, cyan, spiralA * 0.5 + 0.5) * 1.25;
              col += mix(magenta, amber, 0.5 + 0.5 * sin(flow * 0.4)) * smoothstep(0.52, 0.95, spiralB) * 0.8;
              col += vec3(0.95, 1.15, 1.25) * (gridRing * 0.55 + gridLine * 0.28);

              float alpha = (0.28 + 0.38 * smoothstep(-0.3, 0.9, spiralA) + gridRing * 0.3);
              alpha *= smoothstep(0.0, 0.06, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));
              gl_FragColor = vec4(col, alpha * uOpacity);
            }
          `,
        })
      );
      tunnelGroup.add(vortexTube);

      const clocks: THREE.Group[] = [];
      const createClock = () => {
        const clock = new THREE.Group();
        const rim = new THREE.Mesh(
          new THREE.TorusGeometry(0.65, 0.085, 16, 36),
          glossyMat(0xffc93c, 0.16, 0.88)
        );
        const crown = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.11, 0.18, 16),
          glossyMat(0xffc93c, 0.16, 0.88)
        );
        crown.position.y = 0.76;

        const face = new THREE.Mesh(
          new THREE.CylinderGeometry(0.62, 0.62, 0.08, 36),
          glossyMat(0xf8fafc, 0.25, 0.02)
        );
        face.rotation.x = Math.PI / 2;

        const hourPivot = new THREE.Group();
        const hourHand = new THREE.Mesh(
          new THREE.BoxGeometry(0.055, 0.34, 0.12),
          glossyMat(0x0f172a)
        );
        hourHand.position.y = 0.14;
        hourPivot.add(hourHand);

        const minPivot = new THREE.Group();
        const minHand = new THREE.Mesh(
          new THREE.BoxGeometry(0.04, 0.46, 0.13),
          glossyMat(0xe11d48)
        );
        minHand.position.y = 0.19;
        minPivot.add(minHand);

        clock.add(rim, crown, face, hourPivot, minPivot);
        clock.userData = { hourPivot, minPivot, spinDir: 1 };
        return clock;
      };

      for (let i = 0; i < 16; i++) {
        const c = createClock();
        const u = 0.12 + (i / 15) * 0.76;
        const centerPt = tunnelCurve.getPointAt(u);
        const angle = i * 1.45;
        const radius = 2.25 + (i % 3) * 0.65;
        c.position.set(
          centerPt.x + Math.cos(angle) * radius,
          centerPt.y + Math.sin(angle) * radius,
          centerPt.z
        );
        c.rotation.set(Math.random() * 1.6, Math.random() * 1.6, Math.random() * 1.6);
        c.userData.spinDir = i % 2 === 0 ? 1 : -1;
        tunnelGroup.add(c);
        clocks.push(c);
      }

      const streakGeo = new THREE.CylinderGeometry(0.018, 0.018, 2.8, 6);
      streakGeo.rotateX(Math.PI / 2);
      const streakColors = [0x7dd3fc, 0xffffff, 0xfde047, 0xf472b6];

      for (let i = 0; i < 90; i++) {
        const u = 0.06 + Math.random() * 0.85;
        const center = tunnelCurve.getPointAt(u);
        const tan = tunnelCurve.getTangentAt(u);
        const angle = Math.random() * Math.PI * 2;
        const r = 1.4 + Math.random() * 2.9;

        const mat = new THREE.MeshBasicMaterial({
          color: streakColors[i % streakColors.length],
          transparent: true,
          opacity: 0.78,
          blending: THREE.AdditiveBlending,
        });
        const streak = new THREE.Mesh(streakGeo, mat);
        streak.position.set(
          center.x + Math.cos(angle) * r,
          center.y + Math.sin(angle) * r,
          center.z
        );
        streak.lookAt(streak.position.clone().add(tan));
        tunnelGroup.add(streak);
      }

      // ==========================================
      // 6. ANYWHERE DOOR + COSMIC PORTAL
      // ==========================================
      const doorAssembly = new THREE.Group();
      doorAssembly.position.set(0, -0.1, -56.0);
      scene.add(doorAssembly);

      const pinkMat = velvetMat(0xff669c, 0xffc2d6, 0.34);
      const pinkInsetMat = velvetMat(0xff85b2, 0xffd1e2, 0.32);
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xffcf40,
        roughness: 0.16,
        metalness: 0.9,
      });

      const frameTop = new THREE.Mesh(new RoundedBoxGeometry(3.25, 0.26, 0.36, 3, 0.06), pinkMat);
      frameTop.position.y = 2.35;
      const frameBottom = new THREE.Mesh(new RoundedBoxGeometry(3.25, 0.22, 0.36, 3, 0.06), pinkMat);
      frameBottom.position.y = -2.35;
      const frameLeft = new THREE.Mesh(new RoundedBoxGeometry(0.26, 4.92, 0.36, 3, 0.06), pinkMat);
      frameLeft.position.x = -1.49;
      const frameRight = new THREE.Mesh(new RoundedBoxGeometry(0.26, 4.92, 0.36, 3, 0.06), pinkMat);
      frameRight.position.x = 1.49;
      [frameTop, frameBottom, frameLeft, frameRight].forEach((m) => {
        m.castShadow = true;
        m.receiveShadow = true;
      });
      doorAssembly.add(frameTop, frameBottom, frameLeft, frameRight);

      const portalUniforms = {
        uTime: { value: 0 },
        uAlpha: { value: 0.95 },
      };
      const portalPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(2.74, 4.46),
        new THREE.ShaderMaterial({
          uniforms: portalUniforms,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform float uTime;
            uniform float uAlpha;
            varying vec2 vUv;

            void main() {
              vec2 p = (vUv - 0.5) * vec2(1.0, 1.55);
              float dist = length(p);
              float rim = smoothstep(0.18, 0.72, dist);
              float ripple = sin(dist * 20.0 - uTime * 5.2) * 0.5 + 0.5;
              vec3 col = mix(vec3(0.42, 0.88, 1.0), vec3(1.0, 0.52, 0.84), rim);
              col += vec3(1.15, 1.05, 0.72) * ripple * 0.42;
              float alpha = (0.14 + rim * 0.52 + ripple * 0.16) * uAlpha;
              gl_FragColor = vec4(col, alpha);
            }
          `,
        })
      );
      portalPlane.position.z = -0.04;
      doorAssembly.add(portalPlane);

      const doorPivot = new THREE.Group();
      doorPivot.position.set(-1.35, 0, 0.05);
      doorAssembly.add(doorPivot);

      const doorPanel = new THREE.Mesh(new RoundedBoxGeometry(2.72, 4.46, 0.16, 3, 0.04), pinkMat);
      doorPanel.position.x = 1.35;
      doorPanel.castShadow = true;
      doorPanel.receiveShadow = true;
      doorPivot.add(doorPanel);

      const upperInset = new THREE.Mesh(
        new RoundedBoxGeometry(1.98, 1.62, 0.21, 3, 0.04),
        pinkInsetMat
      );
      upperInset.position.set(1.35, 1.05, 0);
      const lowerInset = new THREE.Mesh(
        new RoundedBoxGeometry(1.98, 1.62, 0.21, 3, 0.04),
        pinkInsetMat
      );
      lowerInset.position.set(1.35, -1.0, 0);
      doorPivot.add(upperInset, lowerInset);

      const knobPlate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.04, 20),
        goldMat
      );
      knobPlate.rotation.x = Math.PI / 2;
      knobPlate.position.set(2.38, -0.05, 0.09);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 24), goldMat);
      knob.position.set(2.38, -0.05, 0.18);
      doorPivot.add(knobPlate, knob);

      // ==========================================
      // 7. ANIME 3DCG DORAEMON
      // ==========================================
      const doraemon = new THREE.Group();
      doraemon.position.set(0, -0.15, -60.5);
      scene.add(doraemon);

      const doraBlue = velvetMat(0x0099ea, 0x7dd3fc, 0.44);
      const doraWhite = velvetMat(0xfafcff, 0xffffff, 0.48);
      const doraRed = glossyMat(0xe6292e, 0.2);
      const doraBlack = glossyMat(0x0f172a, 0.14);
      const copterYellow = glossyMat(0xfacc15, 0.18);

      const fmCenter = { y: -0.04, z: 0.3 };
      const fmRadii = { x: 0.93, y: 0.72, z: 0.77 };

      const faceMaskSurfaceZ = (lx: number, ly: number) => {
        const nx = lx / fmRadii.x;
        const ny = (ly - fmCenter.y) / fmRadii.y;
        const inside = Math.max(0.04, 1 - nx * nx - ny * ny);
        return fmCenter.z + fmRadii.z * Math.sqrt(inside);
      };

      const projectShapeOntoFace = (
        geom: THREE.BufferGeometry,
        offsetY: number,
        zPush: number
      ) => {
        const pos = geom.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pos.count; i++) {
          const lx = pos.getX(i);
          const ly = offsetY + pos.getY(i);
          const lz = pos.getZ(i);
          const sz = faceMaskSurfaceZ(lx, ly);
          pos.setY(i, ly);
          pos.setZ(i, sz + lz + zPush);
        }
        geom.computeVertexNormals();
        return geom;
      };

      const curveGeometryOntoSphere = (geom: THREE.BufferGeometry, bendStrength: number) => {
        const pos = geom.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const y = pos.getY(i);
          pos.setZ(i, pos.getZ(i) - (x * x + y * y) * bendStrength);
        }
        geom.computeVertexNormals();
        return geom;
      };

      const headGroup = new THREE.Group();
      headGroup.position.y = 1.08;
      doraemon.add(headGroup);

      const head = new THREE.Mesh(new THREE.SphereGeometry(1.06, 48, 48), doraBlue);
      head.scale.set(1.06, 0.97, 0.94);
      head.castShadow = true;
      head.receiveShadow = true;
      headGroup.add(head);

      const faceMask = new THREE.Mesh(new THREE.SphereGeometry(1.0, 48, 48), doraWhite);
      faceMask.position.set(0, fmCenter.y, fmCenter.z);
      faceMask.scale.set(fmRadii.x, fmRadii.y, fmRadii.z);
      faceMask.receiveShadow = true;
      headGroup.add(faceMask);

      const leftEyeGroup = new THREE.Group();
      leftEyeGroup.position.set(-0.19, 0.39, 0.87);
      const rightEyeGroup = new THREE.Group();
      rightEyeGroup.position.set(0.19, 0.39, 0.87);
      headGroup.add(leftEyeGroup, rightEyeGroup);

      const scleraGeo = new THREE.SphereGeometry(0.22, 32, 32);
      const pupilGeo = new THREE.SphereGeometry(0.08, 24, 24);
      const catchBigGeo = new THREE.SphereGeometry(0.03, 14, 14);
      const catchSmallGeo = new THREE.SphereGeometry(0.015, 12, 12);
      const eyeWhiteMat = glossyMat(0xffffff, 0.08, 0.0);

      const populateEye = (group: THREE.Group, sideSign: number) => {
        const sclera = new THREE.Mesh(scleraGeo, eyeWhiteMat);
        sclera.scale.set(0.86, 1.18, 0.54);

        const pupilGroup = new THREE.Group();
        pupilGroup.position.set(-sideSign * 0.042, -0.02, 0.105);

        const pupil = new THREE.Mesh(pupilGeo, doraBlack);
        pupil.scale.set(0.85, 1.18, 0.45);

        const catchBig = new THREE.Mesh(
          catchBigGeo,
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        catchBig.position.set(-0.026, 0.034, 0.034);

        const catchSmall = new THREE.Mesh(
          catchSmallGeo,
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        catchSmall.position.set(0.024, -0.032, 0.034);

        pupilGroup.add(pupil, catchBig, catchSmall);
        group.add(sclera, pupilGroup);
        return pupilGroup;
      };

      const leftPupilGroup = populateEye(leftEyeGroup, -1);
      const rightPupilGroup = populateEye(rightEyeGroup, 1);

      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.142, 32, 32), doraRed);
      nose.position.set(0, 0.18, 1.07);
      headGroup.add(nose);

      const philtrumPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 8; i++) {
        const py = 0.07 - (i / 8) * 0.21;
        philtrumPts.push(new THREE.Vector3(0, py, faceMaskSurfaceZ(0, py) + 0.008));
      }
      const philtrum = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(philtrumPts), 12, 0.012, 8, false),
        doraBlack
      );
      headGroup.add(philtrum);

      const mouthY = -0.14;
      const mouthShape = new THREE.Shape();
      mouthShape.moveTo(-0.34, 0.0);
      mouthShape.quadraticCurveTo(0, -0.035, 0.34, 0.0);
      mouthShape.bezierCurveTo(0.32, -0.31, 0.17, -0.37, 0, -0.37);
      mouthShape.bezierCurveTo(-0.17, -0.37, -0.32, -0.31, -0.34, 0.0);

      const mouthGeo = projectShapeOntoFace(
        new THREE.ExtrudeGeometry(mouthShape, {
          depth: 0.014,
          bevelEnabled: false,
          curveSegments: 28,
        }),
        mouthY,
        0.023
      );
      const mouthCavity = new THREE.Mesh(
        mouthGeo,
        new THREE.MeshBasicMaterial({ color: 0x6b1024 })
      );
      headGroup.add(mouthCavity);

      const tongueShape = new THREE.Shape();
      tongueShape.moveTo(-0.19, -0.22);
      tongueShape.quadraticCurveTo(0, -0.13, 0.19, -0.22);
      tongueShape.quadraticCurveTo(0, -0.36, -0.19, -0.22);

      const tongueGeo = projectShapeOntoFace(
        new THREE.ExtrudeGeometry(tongueShape, {
          depth: 0.014,
          bevelEnabled: false,
          curveSegments: 20,
        }),
        mouthY,
        0.028
      );
      const tongue = new THREE.Mesh(
        tongueGeo,
        new THREE.MeshBasicMaterial({ color: 0xfb7185 })
      );
      headGroup.add(tongue);

      const upperPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const x = -0.34 + t * 0.68;
        const y = mouthY - Math.sin(t * Math.PI) * 0.02;
        upperPts.push(new THREE.Vector3(x, y, faceMaskSurfaceZ(x, y) + 0.037));
      }
      const lowerCurve2d = new THREE.CubicBezierCurve(
        new THREE.Vector2(0.34, 0.0),
        new THREE.Vector2(0.32, -0.31),
        new THREE.Vector2(0.17, -0.37),
        new THREE.Vector2(0, -0.37)
      );
      const lowerCurve2dL = new THREE.CubicBezierCurve(
        new THREE.Vector2(0, -0.37),
        new THREE.Vector2(-0.17, -0.37),
        new THREE.Vector2(-0.32, -0.31),
        new THREE.Vector2(-0.34, 0.0)
      );
      const lowerPts2d = [...lowerCurve2d.getPoints(18), ...lowerCurve2dL.getPoints(18).slice(1)];
      const lowerPts3d = lowerPts2d.map((pt) => {
        const ly = mouthY + pt.y;
        return new THREE.Vector3(pt.x, ly, faceMaskSurfaceZ(pt.x, ly) + 0.037);
      });
      headGroup.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(upperPts), 24, 0.013, 8, false),
          doraBlack
        ),
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lowerPts3d), 40, 0.013, 8, false),
          doraBlack
        )
      );

      for (const side of [-1, 1]) {
        for (let row = -1; row <= 1; row++) {
          const whisker = new THREE.Mesh(
            new THREE.CylinderGeometry(0.014, 0.008, 0.56, 8),
            doraBlack
          );
          whisker.rotation.z = Math.PI / 2 + row * 0.16 * side;
          whisker.rotation.y = side * -0.18;
          whisker.position.set(side * 0.57, 0.02 + row * 0.11, 0.91);
          headGroup.add(whisker);
        }
      }

      const copterGroup = new THREE.Group();
      copterGroup.position.y = 1.02;
      headGroup.add(copterGroup);

      const copterBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.23, 0.12, 24),
        copterYellow
      );
      copterBase.position.y = 0.04;
      const copterStem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.34, 14),
        copterYellow
      );
      copterStem.position.y = 0.24;
      const rotorBlade = new THREE.Mesh(
        new RoundedBoxGeometry(1.5, 0.032, 0.15, 2, 0.012),
        copterYellow
      );
      rotorBlade.position.y = 0.4;

      const rotorBlurDisc = new THREE.Mesh(
        new THREE.CircleGeometry(0.78, 36),
        new THREE.MeshBasicMaterial({
          map: rotorBlurTex,
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      rotorBlurDisc.rotation.x = -Math.PI / 2;
      rotorBlurDisc.position.y = 0.402;
      copterGroup.add(copterBase, copterStem, rotorBlade, rotorBlurDisc);

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.88, 48, 48), doraBlue);
      body.scale.set(1.0, 1.04, 0.95);
      body.position.y = -0.15;
      body.castShadow = true;
      body.receiveShadow = true;
      doraemon.add(body);

      const belly = new THREE.Mesh(new THREE.SphereGeometry(0.72, 48, 48), doraWhite);
      belly.scale.set(0.98, 0.96, 0.88);
      belly.position.set(0, -0.13, 0.29);
      belly.receiveShadow = true;
      doraemon.add(belly);

      const pocketShape = new THREE.Shape();
      pocketShape.moveTo(-0.42, 0);
      pocketShape.lineTo(0.42, 0);
      pocketShape.absarc(0, 0, 0.42, 0, Math.PI, true);

      const pocketGeo = curveGeometryOntoSphere(
        new THREE.ExtrudeGeometry(pocketShape, {
          depth: 0.045,
          bevelEnabled: true,
          bevelThickness: 0.014,
          bevelSize: 0.014,
          bevelSegments: 3,
          curveSegments: 28,
        }),
        0.46
      );
      const pocket = new THREE.Mesh(pocketGeo, velvetMat(0xf1f5f9, 0xffffff, 0.45));
      pocket.position.set(0, -0.12, 0.91);
      doraemon.add(pocket);

      const seamPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 16; i++) {
        const sx = -0.39 + (i / 16) * 0.78;
        seamPts.push(new THREE.Vector3(sx, -0.12, 0.96 - sx * sx * 0.46));
      }
      const pocketSeam = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seamPts), 20, 0.009, 8, false),
        glossyMat(0x94a3b8, 0.4)
      );
      doraemon.add(pocketSeam);

      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.71, 0.088, 20, 48), doraRed);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 0.42;
      collar.castShadow = true;
      doraemon.add(collar);

      const bellGroup = new THREE.Group();
      bellGroup.position.set(0, 0.31, 0.81);
      const bellRing = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 10, 20), goldMat);
      bellRing.position.y = 0.16;
      const bellSphere = new THREE.Mesh(new THREE.SphereGeometry(0.165, 32, 32), goldMat);
      bellSphere.castShadow = true;
      const bellBelt = new THREE.Mesh(
        new THREE.TorusGeometry(0.162, 0.016, 12, 32),
        glossyMat(0x78350f, 0.3)
      );
      bellBelt.rotation.x = Math.PI / 2;
      const bellKeyhole = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), doraBlack);
      bellKeyhole.position.set(0, -0.055, 0.145);
      const bellSlot = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.065, 0.03), doraBlack);
      bellSlot.position.set(0, -0.095, 0.13);
      bellGroup.add(bellRing, bellSphere, bellBelt, bellKeyhole, bellSlot);
      doraemon.add(bellGroup);

      const tailCord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.14, 10),
        doraWhite
      );
      tailCord.rotation.x = Math.PI / 2;
      tailCord.position.set(0, -0.58, -0.76);
      const tailBall = new THREE.Mesh(new THREE.SphereGeometry(0.145, 24, 24), doraRed);
      tailBall.position.set(0, -0.58, -0.88);
      doraemon.add(tailCord, tailBall);

      const armGeo = new THREE.CapsuleGeometry(0.165, 0.44, 12, 24);
      const handGeo = new THREE.SphereGeometry(0.23, 24, 24);

      const leftArmGroup = new THREE.Group();
      leftArmGroup.position.set(-0.84, 0.16, 0.14);
      const leftArm = new THREE.Mesh(armGeo, doraBlue);
      leftArm.position.y = -0.28;
      leftArm.castShadow = true;
      const leftHand = new THREE.Mesh(handGeo, doraWhite);
      leftHand.position.y = -0.58;
      leftArmGroup.add(leftArm, leftHand);
      leftArmGroup.rotation.set(-0.36, 0, -0.64);
      doraemon.add(leftArmGroup);

      const rightArmGroup = new THREE.Group();
      rightArmGroup.position.set(0.84, 0.22, 0.14);
      const rightArm = new THREE.Mesh(armGeo, doraBlue);
      rightArm.position.y = 0.28;
      rightArm.castShadow = true;
      const rightHand = new THREE.Mesh(handGeo, doraWhite);
      rightHand.position.y = 0.58;
      rightArmGroup.add(rightArm, rightHand);
      rightArmGroup.rotation.set(0.2, 0, -0.62);
      doraemon.add(rightArmGroup);

      const footGeo = new THREE.SphereGeometry(0.32, 28, 28);
      const leftFoot = new THREE.Mesh(footGeo, doraWhite);
      leftFoot.scale.set(1.1, 0.64, 1.35);
      leftFoot.position.set(-0.42, -1.03, 0.15);
      const rightFoot = leftFoot.clone();
      rightFoot.position.x = 0.42;
      doraemon.add(leftFoot, rightFoot);

      // ==========================================
      // 8. CHOREOGRAPHY CONTROLLER
      // ==========================================
      const HERO_REVEAL_TIME = 7.4;
      const AUTO_ENTER_SITE_TIME = 11.2;

      let localMode: IntroPhase = 'gate';
      let elapsed = 0;
      let wallClock = 0;
      let lastTime = 0;
      let animFrameId: number | null = null;

      let warpSoundPlayed = false;
      let portalChimePlayed = false;
      let arrivalFanfarePlayed = false;
      let quoteShown = false;
      let waveBoostTimer = 0;
      let nextBlinkTime = 2.6;
      let blinkProgress = -1;

      const pointerTarget = { x: 0, y: 0 };
      const pointerSmooth = { x: 0, y: 0 };

      const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
      const easeInOutCubic = (x: number) =>
        x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
      const easeOutBack = (x: number) => {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
      };

      const tempPoint = new THREE.Vector3();
      const tempLook = new THREE.Vector3();

      const getFramingParams = () => {
        const aspect = window.innerWidth / Math.max(1, window.innerHeight);
        const portrait = aspect < 0.72;
        const narrow = aspect < 1.05;
        if (portrait) {
          return {
            baseFov: 70,
            fov: 68,
            doraX: 0.25,
            doraZ: -53.8,
            camX: 0.18,
            camZ: -41.6,
            lookX: 0.08,
            lookY: 0.15,
          };
        }
        return {
          baseFov: 60,
          fov: narrow ? 58 : 48,
          doraX: narrow ? 0.65 : 1.72,
          doraZ: -53.8,
          camX: narrow ? 0.68 : 1.32,
          camZ: narrow ? -45.2 : -45.8,
          lookX: narrow ? 0.25 : 0.56,
          lookY: 0.42,
        };
      };

      const applyCosmosBlend = (blend: number) => {
        cosmicUniforms.uBlend.value = blend;
        cosmicDome.visible = blend > 0.005;
        planetGroup.visible = blend > 0.05;
        moonSphere.visible = blend > 0.05;

        starMat.opacity = 0.92 * blend;
        moteMat.opacity = 0.85 * blend;
        nebulaClouds.forEach((sp) => {
          (sp.material as THREE.SpriteMaterial).opacity = (sp.userData.baseOp as number) * blend;
        });
        pinkPortalLight.intensity = 2.8 * blend;
      };

      const resetSceneState = () => {
        elapsed = 0;
        warpSoundPlayed = false;
        portalChimePlayed = false;
        arrivalFanfarePlayed = false;
        quoteShown = false;
        waveBoostTimer = 0;
        burstLife = 0;
        burstMat.opacity = 0;

        camera.fov = 60;
        camera.updateProjectionMatrix();
        camera.position.set(0, 0, 14);
        camera.lookAt(0, 0, 0);
        camera.rotation.z = 0;

        applyCosmosBlend(0);
        tunnelGroup.visible = true;
        tunnelUniforms.uOpacity.value = 1;
        portalUniforms.uAlpha.value = 0.95;
        doorAssembly.visible = true;
        doorPivot.rotation.y = 0;

        doraemon.position.set(0, -0.15, -60.5);
        doraemon.rotation.set(0, 0, 0);
        doraemon.scale.set(1, 1, 1);
        headGroup.rotation.set(0, 0, 0);
        leftArmGroup.rotation.set(-0.36, 0, -0.64);
        rightArmGroup.rotation.set(0.2, 0, -0.62);

        setTitleState('hidden');
        setQuoteVisible(false);
      };

      const updateBlinking = (dt: number, t: number) => {
        if (blinkProgress >= 0) {
          blinkProgress += dt / 0.16;
          if (blinkProgress >= 1) {
            blinkProgress = -1;
            leftEyeGroup.scale.y = 1;
            rightEyeGroup.scale.y = 1;
            nextBlinkTime = t + 2.5 + Math.random() * 2.2;
          } else {
            const s = 1 - Math.sin(blinkProgress * Math.PI) * 0.9;
            leftEyeGroup.scale.y = s;
            rightEyeGroup.scale.y = s;
          }
        } else if (t >= nextBlinkTime) {
          blinkProgress = 0;
        }
      };

      const updateCosmicWorld = (dt: number, t: number) => {
        cosmicUniforms.uTime.value = t;
        portalUniforms.uTime.value = t;
        cosmicStars.rotation.y = t * 0.008;
        planetGroup.rotation.y = t * 0.06;

        nebulaClouds.forEach((sp) => {
          sp.position.x =
            (sp.userData.baseX as number) + Math.sin(t * 0.16 + (sp.userData.phase as number)) * 0.9;
          sp.position.y =
            (sp.userData.baseY as number) + Math.cos(t * 0.14 + (sp.userData.phase as number)) * 0.5;
        });

        const pos = moteGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < moteCount; i++) {
          const meta = moteMeta[i];
          let x = pos.getX(i) + (meta.vx + Math.sin(t * 0.8 + meta.phase) * 0.08) * dt;
          let y = pos.getY(i) + meta.vy * dt;
          if (y > 5.8) y = -5.8;
          if (x > 9.5) x = -9.5;
          if (x < -9.5) x = 9.5;
          pos.setXY(i, x, y);
        }
        pos.needsUpdate = true;

        shootingStars.forEach((s) => {
          if (cosmicUniforms.uBlend.value < 0.4) {
            s.material.opacity = 0;
            return;
          }
          const st = s.userData as {
            timer: number;
            duration: number;
            cooldown: number;
            active: boolean;
            startX: number;
            startY: number;
            z: number;
          };
          st.timer += dt;
          if (!st.active && st.timer >= st.cooldown) {
            st.active = true;
            st.timer = 0;
            st.startX = -10 + Math.random() * 20;
            st.startY = 4 + Math.random() * 5;
          }
          if (st.active) {
            const p = st.timer / st.duration;
            if (p >= 1) {
              st.active = false;
              st.timer = 0;
              s.material.opacity = 0;
            } else {
              s.position.set(st.startX + p * 16, st.startY - p * 9.5, st.z);
              s.material.opacity = Math.sin(p * Math.PI) * 0.9;
            }
          }
        });

        if (burstLife > 0) {
          burstLife = Math.max(0, burstLife - dt);
          const bPos = burstGeo.attributes.position as THREE.BufferAttribute;
          for (let i = 0; i < burstCount; i++) {
            bPos.setXYZ(
              i,
              bPos.getX(i) + burstVel[i].x * dt,
              bPos.getY(i) + burstVel[i].y * dt,
              bPos.getZ(i) + burstVel[i].z * dt
            );
            burstVel[i].y -= 1.8 * dt;
          }
          bPos.needsUpdate = true;
          burstMat.opacity = clamp01(burstLife / 0.85);
        }
      };

      const updateIntroTimeline = (t: number, dt: number) => {
        rotorBlade.rotation.y = t * 36;
        rotorBlurDisc.rotation.z = -t * 24;
        tunnelUniforms.uTime.value = t;

        clocks.forEach((c) => {
          c.rotation.z += dt * 1.15 * (c.userData.spinDir as number);
          c.rotation.y += dt * 0.9;
          (c.userData.hourPivot as THREE.Group).rotation.z -= dt * 2.4;
          (c.userData.minPivot as THREE.Group).rotation.z -= dt * 7.2;
        });

        if (t < 2.0) {
          if (t > 0.05 && t <= 1.45) {
            setTitleState('active');
          } else if (t > 1.45) {
            setTitleState('exit');
          }
          if (t < 1.5) {
            const uStart = clamp01((t / 1.5) * 0.06);
            tunnelCurve.getPointAt(uStart, tempPoint);
            tunnelCurve.getPointAt(clamp01(uStart + 0.04), tempLook);
            camera.position.copy(tempPoint);
            camera.lookAt(tempLook);
          }
        }

        if (t >= 1.5 && t < 4.5) {
          if (!warpSoundPlayed) {
            warpSoundPlayed = true;
            sfx.playWarpWhoosh();
          }
          const p = clamp01((t - 1.5) / 3.0);
          const eased = easeInOutCubic(p);
          const u = THREE.MathUtils.lerp(0.06, 0.995, eased);
          const uAhead = Math.min(1.0, u + 0.035);

          tunnelCurve.getPointAt(u, tempPoint);
          if (uAhead < 1.0) {
            tunnelCurve.getPointAt(uAhead, tempLook);
          } else {
            tempLook.set(0, -0.1, -56);
          }
          camera.position.copy(tempPoint);
          camera.lookAt(tempLook);
          camera.rotation.z += Math.sin(p * Math.PI * 2) * 0.14 * (1 - p);

          const fpTunnel = getFramingParams();
          camera.fov = fpTunnel.baseFov + Math.sin(p * Math.PI) * 14;
          camera.updateProjectionMatrix();
        }

        tunnelLight.position.copy(camera.position).add(new THREE.Vector3(0, 0, -2));

        if (t >= 4.2) {
          if (!portalChimePlayed) {
            portalChimePlayed = true;
            sfx.playPortalChime();
          }
          const doorP = clamp01((t - 4.2) / 0.95);
          doorPivot.rotation.y = -easeOutBack(doorP) * (Math.PI * 0.72);

          const cosP = clamp01((t - 4.2) / 1.35);
          applyCosmosBlend(easeInOutCubic(cosP));
        }

        const fp = getFramingParams();

        if (t >= 4.5 && t <= 6.5) {
          const craneP = clamp01((t - 4.5) / 2.0);
          const easedCrane = easeInOutCubic(craneP);

          tunnelUniforms.uOpacity.value = 1 - clamp01(craneP * 2.5);
          if (craneP > 0.4) tunnelGroup.visible = false;

          camera.position.x = THREE.MathUtils.lerp(0, fp.camX, easedCrane);
          camera.position.y = THREE.MathUtils.lerp(-0.1, 0.36, easedCrane);
          camera.position.z = THREE.MathUtils.lerp(-50.8, fp.camZ, easedCrane);

          const lx = THREE.MathUtils.lerp(0, fp.lookX, easedCrane);
          const ly = THREE.MathUtils.lerp(-0.1, fp.lookY, easedCrane);
          camera.lookAt(lx, ly, -55.0);

          camera.fov = THREE.MathUtils.lerp(fp.baseFov, fp.fov, easedCrane);
          camera.updateProjectionMatrix();
        }

        if (t >= 5.0) {
          const flyP = clamp01((t - 5.0) / 2.2);
          const easedFly = easeOutBack(flyP);

          if (t >= 5.6 && !quoteShown) {
            quoteShown = true;
            setQuoteVisible(true);
          }

          if (t >= 5.7 && !arrivalFanfarePlayed) {
            arrivalFanfarePlayed = true;
            sfx.playArrivalFanfare();
            triggerStarburst(new THREE.Vector3(fp.doraX, 0.1, fp.doraZ));
          }

          doraemon.position.x = THREE.MathUtils.lerp(0, fp.doraX, easeInOutCubic(flyP));
          doraemon.position.y = Math.sin(flyP * Math.PI) * 0.42 - 0.05;
          doraemon.position.z = THREE.MathUtils.lerp(-60.5, fp.doraZ, easedFly);

          doraemon.rotation.y = Math.sin(flyP * Math.PI) * -0.24 - 0.18;
          doraemon.rotation.z = Math.sin(t * 4.5) * 0.05;

          rightArmGroup.rotation.z = -0.58 + Math.sin(t * 15) * 0.36;
          leftArmGroup.rotation.z = -0.64 - Math.sin(t * 7.5) * 0.14;
        }

        if (t >= HERO_REVEAL_TIME && localMode === 'playing') {
          localMode = 'showcase';
          setPhase('showcase');
        }
      };

      const applyRuntimeSettings = () => {
        const dest =
          DOOR_DESTINATIONS.find((d) => d.id === destRef.current) ?? DOOR_DESTINATIONS[0];
        cosmicUniforms.uSkyTop.value.setHex(dest.skyTop);
        cosmicUniforms.uSkyMid.value.setHex(dest.skyMid);
        cosmicUniforms.uSkyHorizon.value.setHex(dest.skyHorizon);
        cosmicUniforms.uNebulaTint.value.setHex(dest.nebulaTint);
        pinkPortalLight.color.setHex(dest.portalColor);

        const q = qualityRef.current;
        if (q === 'eco') {
          bloomPass.enabled = false;
          renderer.shadowMap.enabled = false;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15));
          composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15));
        } else if (q === 'balanced') {
          bloomPass.enabled = true;
          bloomPass.strength = 0.22;
          renderer.shadowMap.enabled = false;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
          composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        } else {
          bloomPass.enabled = true;
          bloomPass.strength = 0.34;
          renderer.shadowMap.enabled = true;
          renderer.setPixelRatio(getEffectiveDpr());
          composer.setPixelRatio(getEffectiveDpr());
        }
      };

      applySettingsRef.current = applyRuntimeSettings;
      applyRuntimeSettings();

      const updateShowcaseMotion = (dt: number, t: number) => {
        const targetX = Math.max(-1, Math.min(1, pointerTarget.x + gyroTargetRef.current.x));
        const targetY = Math.max(-1, Math.min(1, pointerTarget.y + gyroTargetRef.current.y));
        pointerSmooth.x = THREE.MathUtils.lerp(pointerSmooth.x, targetX, Math.min(1, dt * 4.5));
        pointerSmooth.y = THREE.MathUtils.lerp(pointerSmooth.y, targetY, Math.min(1, dt * 4.5));

        const fp = getFramingParams();
        doraemon.position.x = THREE.MathUtils.lerp(
          doraemon.position.x,
          fp.doraX + pointerSmooth.x * 0.16,
          Math.min(1, dt * 4)
        );
        doraemon.position.y = -0.05 + Math.sin(t * 1.9) * 0.13;
        doraemon.position.z = fp.doraZ;
        doraemon.rotation.z = Math.sin(t * 1.35) * 0.035;
        doraemon.rotation.y = -0.18 + pointerSmooth.x * 0.14;

        headGroup.rotation.y = THREE.MathUtils.lerp(
          headGroup.rotation.y,
          pointerSmooth.x * 0.22,
          Math.min(1, dt * 6)
        );
        headGroup.rotation.x = THREE.MathUtils.lerp(
          headGroup.rotation.x,
          -pointerSmooth.y * 0.14,
          Math.min(1, dt * 6)
        );

        leftPupilGroup.position.x = 0.042 + pointerSmooth.x * 0.03;
        leftPupilGroup.position.y = -0.02 + pointerSmooth.y * 0.024;
        rightPupilGroup.position.x = -0.042 + pointerSmooth.x * 0.03;
        rightPupilGroup.position.y = -0.02 + pointerSmooth.y * 0.024;

        rotorBlade.rotation.y = t * 36;
        rotorBlurDisc.rotation.z = -t * 24;

        if (waveBoostTimer > 0) {
          waveBoostTimer = Math.max(0, waveBoostTimer - dt);
          rightArmGroup.rotation.z = -0.56 + Math.sin(t * 18) * 0.42;
          leftArmGroup.rotation.z = -0.68 - Math.sin(t * 12) * 0.2;
        } else {
          rightArmGroup.rotation.z = -0.6 + Math.sin(t * 7.5) * 0.24;
          leftArmGroup.rotation.z = -0.64 - Math.sin(t * 2.0 + 0.6) * 0.09;
        }

        doorAssembly.position.y = -0.1 + Math.sin(t * 1.1) * 0.1;
        portalUniforms.uAlpha.value = 0.55 + Math.sin(t * 2.0) * 0.12;

        camera.position.x = fp.camX + pointerSmooth.x * 0.45;
        camera.position.y = 0.36 + pointerSmooth.y * 0.25;
        camera.position.z = fp.camZ;
        camera.lookAt(fp.lookX + pointerSmooth.x * 0.18, fp.lookY + pointerSmooth.y * 0.1, -55.0);
      };

      const finish = () => {
        if (localMode === 'done') return;
        localMode = 'done';
        setWallpaperMode(false);
        setPhase('done');
        setTitleState('hidden');
        setQuoteVisible(false);
        if (animFrameId !== null) {
          cancelAnimationFrame(animFrameId);
          animFrameId = null;
        }
        onEnterSiteRef.current();
      };

      const animate = (now: number) => {
        if (localMode === 'done' || localMode === 'gate') {
          animFrameId = null;
          return;
        }
        animFrameId = requestAnimationFrame(animate);
        const dt = Math.max(0, Math.min((now - lastTime) / 1000, 0.1));
        lastTime = now;

        const simDt = localMode === 'playing' && elapsed < 4.6 ? dt * speedRef.current : dt;
        elapsed += simDt;
        wallClock += dt;
        updateCosmicWorld(dt, wallClock);
        updateBlinking(dt, wallClock);

        if (localMode === 'playing') {
          updateIntroTimeline(elapsed, simDt);
        } else if (localMode === 'showcase') {
          updateShowcaseMotion(dt, wallClock);
          if (!wallpaperRef.current && elapsed >= AUTO_ENTER_SITE_TIME) {
            finish();
            return;
          }
        }

        composer.render();
      };

      const start = () => {
        resetSceneState();
        setWallpaperMode(false);
        localMode = 'playing';
        setPhase('playing');
        sfx.playEpisodeJingle();
        if (animFrameId === null) {
          lastTime = performance.now();
          animFrameId = requestAnimationFrame(animate);
        }
      };

      const startFromVortex = () => {
        resetSceneState();
        setWallpaperMode(false);
        elapsed = 1.65;
        localMode = 'playing';
        setPhase('playing');
        sfx.playWarpWhoosh();
        if (animFrameId === null) {
          lastTime = performance.now();
          animFrameId = requestAnimationFrame(animate);
        }
      };

      const startWallpaper = () => {
        resetSceneState();
        elapsed = 7.4;
        wallClock = 7.4;
        applyCosmosBlend(1);
        tunnelGroup.visible = false;
        doorPivot.rotation.y = -Math.PI * 0.72;
        const fp = getFramingParams();
        doraemon.position.set(fp.doraX, -0.05, fp.doraZ);
        camera.fov = fp.fov;
        camera.position.set(fp.camX, 0.36, fp.camZ);
        camera.lookAt(fp.lookX, fp.lookY, -55.0);
        camera.updateProjectionMatrix();
        localMode = 'showcase';
        setPhase('showcase');
        setWallpaperMode(true);
        setQuoteVisible(false);
        if (animFrameId === null) {
          lastTime = performance.now();
          animFrameId = requestAnimationFrame(animate);
        }
      };

      actionsRef.current = { start, startFromVortex, startWallpaper, finish };

      const handlePointerMove = (e: PointerEvent) => {
        pointerTarget.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
        pointerTarget.y = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
      };

      const handleTouchMove = (e: TouchEvent) => {
        if (e.touches.length === 0) return;
        const touch = e.touches[0];
        pointerTarget.x = (touch.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
        pointerTarget.y = -(touch.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
      };

      const handleCanvasClick = () => {
        if (localMode === 'showcase') {
          waveBoostTimer = 1.4;
          blinkProgress = 0;
          triggerStarburst(doraemon.position);
          sfx.playBellDing();
        }
      };

      const handleVisibility = () => {
        if (document.visibilityState === 'visible') {
          lastTime = performance.now();
        }
      };

      const handleResize = () => {
        const w = window.innerWidth;
        const h = Math.max(1, window.innerHeight);
        camera.aspect = w / h;
        if (localMode === 'showcase') {
          camera.fov = getFramingParams().fov;
        }
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(getEffectiveDpr());
        renderer.setSize(w, h);
        composer.setPixelRatio(getEffectiveDpr());
        composer.setSize(w, h);
        bloomPass.setSize(w, h);
      };

      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      canvas.addEventListener('touchmove', handleTouchMove, { passive: true });
      canvas.addEventListener('click', handleCanvasClick);
      document.addEventListener('visibilitychange', handleVisibility);
      window.addEventListener('resize', handleResize);

      composer.render();

      return () => {
        if (animFrameId !== null) cancelAnimationFrame(animFrameId);
        window.removeEventListener('pointermove', handlePointerMove);
        canvas.removeEventListener('touchmove', handleTouchMove);
        canvas.removeEventListener('click', handleCanvasClick);
        document.removeEventListener('visibilitychange', handleVisibility);
        window.removeEventListener('resize', handleResize);
        envTex.dispose();
        composer.dispose();
        renderer.dispose();
      };
    }, []);

    useEffect(() => {
      if (!wallpaperMode) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          actionsRef.current?.finish();
        }
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, [wallpaperMode]);

    useEffect(() => {
      applySettingsRef.current?.();
    }, [destination, quality]);

    useEffect(() => {
      if (!gyroEnabled) {
        gyroTargetRef.current = { x: 0, y: 0 };
        return;
      }
      const onOrient = (e: DeviceOrientationEvent) => {
        const gamma = Math.max(-30, Math.min(30, e.gamma ?? 0)) / 30;
        const beta = Math.max(-30, Math.min(30, (e.beta ?? 45) - 45)) / 30;
        gyroTargetRef.current = { x: gamma * 0.75, y: -beta * 0.65 };
      };
      window.addEventListener('deviceorientation', onOrient, true);
      return () => window.removeEventListener('deviceorientation', onOrient, true);
    }, [gyroEnabled]);

    const handleEnableGyro = async () => {
      const devOri = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (devOri && typeof devOri.requestPermission === 'function') {
        try {
          const res = await devOri.requestPermission();
          if (res === 'granted') setGyroEnabled(true);
        } catch {
          // Permission declined
        }
      } else {
        setGyroEnabled((g) => !g);
      }
    };

    return (
      <div
        id="intro-stage"
        className={!visible ? 'fade-out' : ''}
        aria-hidden={!visible}
        hidden={!visible && phase === 'done'}
      >
        <canvas ref={canvasRef} id="webgl-canvas" aria-label="Doraemon 3D Cosmic Anime Intro" />
        <div id="intro-vignette" />

        {phase === 'gate' && (
          <div id="start-gate">
            <button
              className="bell-trigger"
              id="start-btn"
              type="button"
              aria-label="Click Bell to Enter Hoshizora 22"
              onClick={() => actionsRef.current?.start()}
            >
              <span className="bell-visual" aria-hidden="true" />
            </button>
            <div className="start-label">{PROJECT_NAME}</div>
            <div className="start-sub">Click the Bell to Enter · {PROJECT_SUBTITLE}</div>

            <div className="gate-controls-panel" aria-label="Intro customization">
              <div className="gate-control-row">
                <span className="gate-row-label">Anywhere Door Sky</span>
                <div className="gate-pill-group" role="group" aria-label="Anywhere Door destination">
                  {DOOR_DESTINATIONS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      className={`gate-chip ${destination === d.id ? 'is-active' : ''}`}
                      aria-pressed={destination === d.id}
                      onClick={() => onChangeDestination(d.id)}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="gate-control-row compact">
                <div className="gate-pill-group" role="group" aria-label="3D graphics quality">
                  {(['eco', 'balanced', 'cinema'] as IntroQualityId[]).map((q) => (
                    <button
                      key={q}
                      type="button"
                      className={`gate-chip ${quality === q ? 'is-active' : ''}`}
                      aria-pressed={quality === q}
                      onClick={() => onChangeQuality(q)}
                    >
                      {q === 'eco' ? 'Eco 3D' : q === 'balanced' ? 'Balanced' : 'Cinema'}
                    </button>
                  ))}
                </div>

                <div className="gate-pill-group" role="group" aria-label="Vortex speed">
                  {[0.8, 1, 1.4].map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      className={`gate-chip ${warpSpeed === spd ? 'is-active' : ''}`}
                      aria-pressed={warpSpeed === spd}
                      onClick={() => onChangeWarpSpeed(spd)}
                    >
                      {spd}x Warp
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <div
          id="episode-card"
          className={titleState === 'active' ? 'active' : titleState === 'exit' ? 'exit' : ''}
        >
          <div className="title-banner">
            <div className="episode-badge">{PROJECT_SUBTITLE}</div>
            <h2>{PROJECT_NAME}</h2>
          </div>
        </div>

        {quoteVisible && !wallpaperMode && (
          <div className="intro-quote-card" role="status" aria-live="polite">
            <p className="intro-quote-text">{DORAEMON_WELCOME_QUOTE}</p>
            <span className="intro-quote-author">— Doraemon · Click him for a starburst</span>
          </div>
        )}

        {wallpaperMode && (
          <button
            type="button"
            className="wallpaper-exit-pill"
            onClick={() => actionsRef.current?.finish()}
          >
            Exit Wallpaper (Esc)
          </button>
        )}

        {!wallpaperMode && (
          <div className="intro-corner-actions">
            {phase === 'showcase' && (
              <>
                <button
                  className="intro-pill-btn"
                  type="button"
                  onClick={() => setWallpaperMode(true)}
                >
                  <Maximize2 size={14} />
                  <span>Live Wallpaper</span>
                </button>
                <button
                  className={`intro-pill-btn ${gyroEnabled ? 'primary' : ''}`}
                  type="button"
                  onClick={() => void handleEnableGyro()}
                >
                  <span>{gyroEnabled ? 'Tilt: On' : 'Tilt Parallax'}</span>
                </button>
              </>
            )}
            {phase === 'playing' && (
              <button
                className="intro-pill-btn"
                id="skip-btn"
                type="button"
                onClick={() => actionsRef.current?.finish()}
              >
                <span>Skip Intro</span>
                <ArrowRight size={15} />
              </button>
            )}

            {phase === 'showcase' && (
              <button
                className="intro-pill-btn primary"
                id="enter-site-btn"
                type="button"
                onClick={() => actionsRef.current?.finish()}
              >
                <span>Enter Workshop</span>
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        )}
      </div>
    );
  }
);
