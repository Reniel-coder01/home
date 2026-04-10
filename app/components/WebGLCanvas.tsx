"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

type Variant = "deck" | "hero" | "signal" | "radar" | "flow" | "pricing" | "control";

type VariantConfig = {
  colors: [string, string, string];
  pointSize: number;
  pointCount: number;
  dustCount: number;
  spread: number;
  rotation: [number, number, number];
  lineOpacity: number;
};

const VARIANTS: Record<Variant, VariantConfig> = {
  deck: {
    colors: ["#f0d987", "#d4af37", "#6c1223"],
    pointSize: 4.4,
    pointCount: 1300,
    dustCount: 110,
    spread: 26,
    rotation: [0.0012, 0.0018, 0.0007],
    lineOpacity: 0.1,
  },
  hero: {
    colors: ["#fff1bf", "#d4af37", "#6c1223"],
    pointSize: 5.3,
    pointCount: 1900,
    dustCount: 180,
    spread: 34,
    rotation: [0.0015, 0.0022, 0.0009],
    lineOpacity: 0.16,
  },
  signal: {
    colors: ["#f6e1a3", "#d4af37", "#7a182d"],
    pointSize: 4.8,
    pointCount: 1700,
    dustCount: 150,
    spread: 32,
    rotation: [0.0012, 0.0019, 0.0011],
    lineOpacity: 0.13,
  },
  radar: {
    colors: ["#ffe7b0", "#d4af37", "#67111f"],
    pointSize: 4.6,
    pointCount: 1600,
    dustCount: 135,
    spread: 28,
    rotation: [0.0011, 0.0015, 0.0008],
    lineOpacity: 0.12,
  },
  flow: {
    colors: ["#f0d987", "#c79c2a", "#6c1223"],
    pointSize: 4.5,
    pointCount: 1550,
    dustCount: 120,
    spread: 30,
    rotation: [0.0015, 0.0014, 0.001],
    lineOpacity: 0.11,
  },
  pricing: {
    colors: ["#ffeab7", "#d4af37", "#8b2339"],
    pointSize: 4.9,
    pointCount: 1750,
    dustCount: 160,
    spread: 30,
    rotation: [0.0013, 0.002, 0.0009],
    lineOpacity: 0.15,
  },
  control: {
    colors: ["#fff0c6", "#d4af37", "#5f1020"],
    pointSize: 4.7,
    pointCount: 1650,
    dustCount: 140,
    spread: 28,
    rotation: [0.0014, 0.0017, 0.0008],
    lineOpacity: 0.13,
  },
};

const POINT_VERTEX_SHADER = `
uniform float uTime;
uniform float uSize;
uniform float uReveal;
attribute float aRandom;
varying float vMix;
varying float vAlpha;

void main() {
  vec3 transformed = position;
  float pulse = sin(uTime * 1.8 + aRandom * 12.0 + transformed.y * 0.22) * 0.22;
  vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
  float depthScale = 210.0 / max(1.0, -mvPosition.z);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = max(1.0, (uSize + pulse) * uReveal * depthScale);
  vMix = clamp(length(transformed) * 0.04 + aRandom * 0.65, 0.0, 1.0);
  vAlpha = clamp(0.45 + pulse * 0.3 + aRandom * 0.5, 0.0, 1.0);
}
`;

const POINT_FRAGMENT_SHADER = `
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
varying float vMix;
varying float vAlpha;

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float dist = length(uv);
  float alpha = smoothstep(0.5, 0.08, dist) * vAlpha;
  float core = smoothstep(0.18, 0.0, dist);
  vec3 colorAB = mix(uColorA, uColorB, vMix);
  vec3 color = mix(colorAB, uColorC, smoothstep(0.52, 1.0, vMix));
  color += core * 0.3;
  gl_FragColor = vec4(color, alpha);
}
`;

function smoothStep(value: number) {
  return value * value * (3 - 2 * value);
}

function createSphere(count: number, radius: number) {
  const array = new Float32Array(count * 3);

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    const phi = Math.acos(1 - 2 * ((i + 0.5) / count));
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;

    array[i3] = radius * Math.sin(phi) * Math.cos(theta);
    array[i3 + 1] = radius * Math.cos(phi);
    array[i3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  }

  return array;
}

function createRing(count: number, radius: number, tube: number) {
  const array = new Float32Array(count * 3);

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    const angle = (i / count) * Math.PI * 2;
    const twist = angle * 3;
    const localRadius = radius + Math.cos(twist) * tube;

    array[i3] = Math.cos(angle) * localRadius;
    array[i3 + 1] = Math.sin(twist) * tube * 2.1;
    array[i3 + 2] = Math.sin(angle) * localRadius;
  }

  return array;
}

function createHelix(count: number, radius: number, height: number) {
  const array = new Float32Array(count * 3);

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    const t = i / count;
    const angle = t * Math.PI * 16;
    const wobble = 1 + Math.sin(angle * 1.5) * 0.2;

    array[i3] = Math.cos(angle) * radius * wobble;
    array[i3 + 1] = (t - 0.5) * height;
    array[i3 + 2] = Math.sin(angle) * radius * wobble;
  }

  return array;
}

function createGridWave(count: number, width: number, depth: number) {
  const array = new Float32Array(count * 3);
  const columns = Math.max(2, Math.round(Math.sqrt(count)));
  const rows = Math.max(2, Math.ceil(count / columns));

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    const x = (i % columns) / Math.max(1, columns - 1);
    const y = Math.floor(i / columns) / Math.max(1, rows - 1);
    const px = (x - 0.5) * width;
    const pz = (y - 0.5) * depth;

    array[i3] = px;
    array[i3 + 1] = Math.sin(px * 0.4) * 2.2 + Math.cos(pz * 0.34) * 1.6;
    array[i3 + 2] = pz;
  }

  return array;
}

function createCylinder(count: number, radius: number, height: number) {
  const array = new Float32Array(count * 3);
  const steps = Math.max(2, Math.floor(Math.sqrt(count)));

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    const angle = (i / count) * Math.PI * 10;
    const y = ((i % steps) / Math.max(1, steps - 1) - 0.5) * height;
    const wobble = 1 + Math.sin(angle * 0.5) * 0.12;

    array[i3] = Math.cos(angle) * radius * wobble;
    array[i3 + 1] = y;
    array[i3 + 2] = Math.sin(angle) * radius * wobble;
  }

  return array;
}

function createCubeShell(count: number, size: number) {
  const array = new Float32Array(count * 3);

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    const face = i % 6;
    const u = Math.random() * 2 - 1;
    const v = Math.random() * 2 - 1;

    if (face === 0) {
      array[i3] = size;
      array[i3 + 1] = u * size;
      array[i3 + 2] = v * size;
    } else if (face === 1) {
      array[i3] = -size;
      array[i3 + 1] = u * size;
      array[i3 + 2] = v * size;
    } else if (face === 2) {
      array[i3] = u * size;
      array[i3 + 1] = size;
      array[i3 + 2] = v * size;
    } else if (face === 3) {
      array[i3] = u * size;
      array[i3 + 1] = -size;
      array[i3 + 2] = v * size;
    } else if (face === 4) {
      array[i3] = u * size;
      array[i3 + 1] = v * size;
      array[i3 + 2] = size;
    } else {
      array[i3] = u * size;
      array[i3 + 1] = v * size;
      array[i3 + 2] = -size;
    }
  }

  return array;
}

function createShield(count: number, width: number, height: number) {
  const array = new Float32Array(count * 3);

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    const t = i / count;
    const angle = t * Math.PI * 2;
    const radius = 0.36 + 0.16 * Math.sin(angle * 2.0);
    const x = Math.sin(angle) * width * radius;
    const y = Math.cos(angle) * height * radius;

    array[i3] = x * (1.0 - Math.abs(y / height) * 0.25);
    array[i3 + 1] = y - Math.abs(Math.sin(angle)) * height * 0.14;
    array[i3 + 2] = Math.sin(angle * 3.0) * 1.8;
  }

  return array;
}

function buildLineGeometry(points: Float32Array, connectionStep: number, connectionCount: number) {
  const vertices: number[] = [];
  const total = points.length / 3;

  for (let i = 0; i < total; i += connectionStep) {
    for (let offset = 1; offset <= connectionCount; offset += 1) {
      const next = (i + offset * connectionStep) % total;
      const i3 = i * 3;
      const n3 = next * 3;

      vertices.push(
        points[i3],
        points[i3 + 1],
        points[i3 + 2],
        points[n3],
        points[n3 + 1],
        points[n3 + 2]
      );
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  return geometry;
}

function sampleGeometryPositions(geometry: THREE.BufferGeometry, count: number) {
  const source = geometry.toNonIndexed();
  const positions = source.getAttribute("position") as THREE.BufferAttribute;
  const target = new Float32Array(count * 3);
  const box = new THREE.Box3().setFromBufferAttribute(positions);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const scale = 18 / Math.max(size.x, size.y, size.z, 1);

  for (let i = 0; i < count; i += 1) {
    const vertexIndex = Math.floor(Math.random() * positions.count);
    const i3 = i * 3;
    target[i3] = (positions.getX(vertexIndex) - center.x) * scale;
    target[i3 + 1] = (positions.getY(vertexIndex) - center.y) * scale;
    target[i3 + 2] = (positions.getZ(vertexIndex) - center.z) * scale;
  }

  source.dispose();
  return target;
}

async function loadModelTarget(path: string, count: number) {
  const loader = new GLTFLoader();
  const gltf = await loader.loadAsync(path);
  let sampledGeometry: THREE.BufferGeometry | undefined;

  gltf.scene.traverse((child: THREE.Object3D) => {
    if (!sampledGeometry && child instanceof THREE.Mesh) {
      sampledGeometry = child.geometry.clone();
    }
  });

  if (!sampledGeometry) {
    return createSphere(count, 14);
  }

  const sampled = sampleGeometryPositions(sampledGeometry, count);
  sampledGeometry.dispose();
  return sampled;
}

function createTargets(variant: Variant, count: number, modelTarget: Float32Array) {
  switch (variant) {
    case "hero":
      return [createSphere(count, 13), modelTarget, createRing(count, 12, 3.8)];
    case "signal":
      return [createGridWave(count, 28, 22), createRing(count, 12, 4.8), modelTarget];
    case "radar":
      return [createRing(count, 11, 2.6), createSphere(count, 13), createHelix(count, 7, 24)];
    case "flow":
      return [createHelix(count, 6.8, 26), createGridWave(count, 26, 22), createCylinder(count, 9, 24)];
    case "pricing":
      return [createCubeShell(count, 11), modelTarget, createRing(count, 13, 4.2)];
    case "control":
      return [createShield(count, 18, 18), modelTarget, createSphere(count, 12)];
    default:
      return [createSphere(count, 12), createRing(count, 10, 3), createGridWave(count, 22, 18)];
  }
}

type WebGLCanvasProps = {
  className?: string;
  variant?: Variant;
  modelPath?: string;
};

export default function WebGLCanvas({
  className = "",
  variant = "deck",
  modelPath = "/models/py-lod3.glb",
}: WebGLCanvasProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;

    if (!root) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const config = VARIANTS[variant];
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointCount = window.innerWidth < 768 ? Math.floor(config.pointCount * 0.62) : config.pointCount;
    const dustCount = window.innerWidth < 768 ? Math.floor(config.dustCount * 0.72) : config.dustCount;
    const width = root.clientWidth || 1;
    const height = root.clientHeight || 1;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 200);
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });

    camera.position.set(0, 0, 42);
    scene.fog = new THREE.Fog("#030303", 32, 72);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(width, height);
    renderer.setClearColor("#030303", 0);
    root.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    const geometry = new THREE.BufferGeometry();
    const livePositions = new Float32Array(pointCount * 3);
    const randomValues = new Float32Array(pointCount);
    const noise = new Float32Array(pointCount * 3);

    for (let i = 0; i < pointCount; i += 1) {
      randomValues[i] = Math.random();
      const i3 = i * 3;
      noise[i3] = (Math.random() * 2 - 1) * 0.65;
      noise[i3 + 1] = (Math.random() * 2 - 1) * 0.65;
      noise[i3 + 2] = (Math.random() * 2 - 1) * 0.65;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(livePositions, 3));
    geometry.setAttribute("aRandom", new THREE.BufferAttribute(randomValues, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: config.pointSize },
        uReveal: { value: prefersReducedMotion ? 1 : 0.35 },
        uColorA: { value: new THREE.Color(config.colors[0]) },
        uColorB: { value: new THREE.Color(config.colors[1]) },
        uColorC: { value: new THREE.Color(config.colors[2]) },
      },
      vertexShader: POINT_VERTEX_SHADER,
      fragmentShader: POINT_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    group.add(points);

    const lineGeometry = buildLineGeometry(createSphere(210, 14), 8, 2);
    const lineMaterial = new THREE.LineBasicMaterial({
      color: config.colors[1],
      transparent: true,
      opacity: config.lineOpacity,
    });
    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    group.add(lines);

    const dustGeometry = new THREE.BufferGeometry();
    const dustArray = new Float32Array(dustCount * 3);

    for (let i = 0; i < dustCount; i += 1) {
      const i3 = i * 3;
      dustArray[i3] = (Math.random() * 2 - 1) * config.spread;
      dustArray[i3 + 1] = (Math.random() * 2 - 1) * (config.spread * 0.8);
      dustArray[i3 + 2] = (Math.random() * 2 - 1) * (config.spread * 0.72);
    }

    dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustArray, 3));

    const dustMaterial = new THREE.PointsMaterial({
      color: config.colors[0],
      size: 0.24,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });
    const dust = new THREE.Points(dustGeometry, dustMaterial);
    scene.add(dust);

    const accentA = new THREE.PointLight(config.colors[1], 8, 120, 2);
    accentA.position.set(16, 10, 18);
    scene.add(accentA);

    const accentB = new THREE.PointLight(config.colors[2], 7, 120, 2);
    accentB.position.set(-16, -10, 16);
    scene.add(accentB);

    const state = { progress: 0, reveal: material.uniforms.uReveal.value };
    const pointer = { x: 0, y: 0 };
    const section = root.closest(".motion-section") ?? root;

    const introTween = gsap.to(state, {
      reveal: 1,
      duration: prefersReducedMotion ? 0.01 : 1.2,
      ease: "power3.out",
    });

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top bottom",
      end: "bottom top",
      scrub: prefersReducedMotion ? false : 1,
      onUpdate: (self) => {
        state.progress = self.progress;
      },
    });

    const onPointerMove = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    };

    const resize = () => {
      const nextWidth = root.clientWidth || 1;
      const nextHeight = root.clientHeight || 1;

      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
      renderer.setSize(nextWidth, nextHeight);
    };

    root.addEventListener("pointermove", onPointerMove);
    window.addEventListener("resize", resize);

    let disposed = false;
    let frame = 0;
    let targets: Float32Array[] | null = null;
    const clock = new THREE.Clock();
    const targetsPromise = loadModelTarget(modelPath, pointCount).then((modelTarget) =>
      createTargets(variant, pointCount, modelTarget)
    );

    targetsPromise.then((loadedTargets) => {
      if (!disposed) {
        targets = loadedTargets;
      }
    });

    const render = () => {
      frame = window.requestAnimationFrame(render);

      if (!targets) {
        renderer.render(scene, camera);
        return;
      }

      const elapsed = clock.getElapsedTime();
      const sequence = state.progress * (targets.length - 1);
      const index = Math.min(Math.floor(sequence), targets.length - 2);
      const mix = smoothStep(sequence - index);
      const from = targets[index];
      const to = targets[index + 1];
      const attribute = geometry.getAttribute("position") as THREE.BufferAttribute;

      for (let i = 0; i < pointCount; i += 1) {
        const i3 = i * 3;
        const drift = prefersReducedMotion
          ? 0
          : Math.sin(elapsed * 1.6 + i * 0.017 + state.progress * 6) * 0.46;

        livePositions[i3] =
          THREE.MathUtils.lerp(from[i3], to[i3], mix) +
          noise[i3] * drift +
          pointer.x * 0.9;
        livePositions[i3 + 1] =
          THREE.MathUtils.lerp(from[i3 + 1], to[i3 + 1], mix) +
          noise[i3 + 1] * drift +
          pointer.y * 0.65;
        livePositions[i3 + 2] =
          THREE.MathUtils.lerp(from[i3 + 2], to[i3 + 2], mix) +
          noise[i3 + 2] * drift;
      }

      attribute.needsUpdate = true;
      material.uniforms.uTime.value = elapsed;
      material.uniforms.uReveal.value = state.reveal;

      group.rotation.x += config.rotation[0];
      group.rotation.y += config.rotation[1];
      group.rotation.z += config.rotation[2];
      group.position.x = THREE.MathUtils.lerp(group.position.x, pointer.x * 1.6, 0.05);
      group.position.y = THREE.MathUtils.lerp(group.position.y, pointer.y * 1.2, 0.05);
      group.position.z = THREE.MathUtils.lerp(group.position.z, state.progress * 4 - 2, 0.04);
      dust.rotation.y -= 0.0008;
      dust.rotation.x += 0.0003;
      lines.rotation.y -= 0.0012;
      lineMaterial.opacity = config.lineOpacity + Math.sin(elapsed * 1.2) * 0.02;

      renderer.render(scene, camera);
    };

    render();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      introTween.kill();
      trigger.kill();
      root.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resize);
      geometry.dispose();
      lineGeometry.dispose();
      dustGeometry.dispose();
      material.dispose();
      dustMaterial.dispose();
      lineMaterial.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === root) {
        root.removeChild(renderer.domElement);
      }
    };
  }, [modelPath, variant]);

  return (
    <div className={`webgl-canvas ${className}`.trim()} aria-hidden="true">
      <div ref={rootRef} className="webgl-canvas__stage" />
    </div>
  );
}
