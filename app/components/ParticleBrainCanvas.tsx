"use client";

import { useEffect, useRef } from "react";
import "../styles/particle-brain.css";

type Theme = "hero" | "signal" | "shield";
type Behavior = "morph" | "drift";

type ParticleBrainCanvasProps = {
  className?: string;
  theme?: Theme;
  behavior?: Behavior;
  glow?: boolean;
};

type Particle = {
  brainX: number;
  brainY: number;
  looseX: number;
  looseY: number;
  regroupX: number;
  regroupY: number;
  depth: number;
  size: number;
  phase: number;
  drift: number;
  colorIndex: number;
  shape: number;
  outline: number;
  aura: number;
};

type ThemeConfig = {
  colors: ReadonlyArray<readonly [number, number, number]>;
  glow: readonly [number, number, number];
};

const THEMES: Record<Theme, ThemeConfig> = {
  hero: {
    colors: [
      [255, 245, 229],
      [244, 194, 59],
      [139, 92, 246],
      [34, 211, 238],
    ],
    glow: [244, 194, 59],
  },
  signal: {
    colors: [
      [255, 243, 214],
      [237, 196, 74],
      [168, 85, 247],
      [45, 212, 191],
    ],
    glow: [237, 196, 74],
  },
  shield: {
    colors: [
      [255, 236, 192],
      [255, 196, 34],
      [209, 132, 255],
      [75, 216, 255],
    ],
    glow: [255, 196, 34],
  },
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function lerp(from: number, to: number, amount: number) {
  return from + (to - from) * amount;
}

function smooth(value: number) {
  return value * value * (3 - 2 * value);
}

function rgba(color: readonly [number, number, number], alpha: number) {
  return `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`;
}

function inEllipse(x: number, y: number, cx: number, cy: number, rx: number, ry: number) {
  const dx = (x - cx) / rx;
  const dy = (y - cy) / ry;
  return dx * dx + dy * dy <= 1;
}

function isBrainPoint(x: number, y: number) {
  const leftLobe = inEllipse(x, y, -0.42, -0.04, 0.62, 0.78);
  const rightLobe = inEllipse(x, y, 0.24, -0.02, 0.82, 0.84);
  const crown = inEllipse(x, y, -0.04, -0.24, 0.76, 0.48);
  const stem = inEllipse(x, y, -0.1, 0.56, 0.38, 0.26);
  const frontCut = inEllipse(x, y, 0.96, 0.12, 0.28, 0.44);
  const lowerCut = inEllipse(x, y, 0.7, 0.78, 0.38, 0.16);

  return (leftLobe || rightLobe || crown || stem) && !frontCut && !lowerCut;
}

function sampleBrainPoint() {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const x = Math.random() * 2.3 - 1.25;
    const y = Math.random() * 2.1 - 1.05;

    if (isBrainPoint(x, y)) {
      return {
        x: x + Math.sin(y * 11) * 0.03,
        y: y + Math.cos(x * 9) * 0.03,
      };
    }
  }

  return {
    x: Math.random() * 1.6 - 0.8,
    y: Math.random() * 1.5 - 0.75,
  };
}

const SHIELD_OUTLINE_POINTS = [
  { x: -0.58, y: -0.48 },
  { x: -0.5, y: -0.56 },
  { x: -0.38, y: -0.61 },
  { x: -0.24, y: -0.67 },
  { x: -0.08, y: -0.76 },
  { x: 0, y: -0.82 },
  { x: 0.08, y: -0.76 },
  { x: 0.24, y: -0.67 },
  { x: 0.38, y: -0.61 },
  { x: 0.5, y: -0.56 },
  { x: 0.58, y: -0.48 },
  { x: 0.62, y: -0.34 },
  { x: 0.64, y: -0.14 },
  { x: 0.66, y: 0.08 },
  { x: 0.65, y: 0.28 },
  { x: 0.6, y: 0.5 },
  { x: 0.52, y: 0.7 },
  { x: 0.4, y: 0.88 },
  { x: 0.24, y: 1.02 },
  { x: 0.1, y: 1.12 },
  { x: 0, y: 1.18 },
  { x: -0.1, y: 1.12 },
  { x: -0.24, y: 1.02 },
  { x: -0.4, y: 0.88 },
  { x: -0.52, y: 0.7 },
  { x: -0.6, y: 0.5 },
  { x: -0.65, y: 0.28 },
  { x: -0.66, y: 0.08 },
  { x: -0.64, y: -0.14 },
  { x: -0.62, y: -0.34 },
];

function samplePolylinePoint(points: ReadonlyArray<{ x: number; y: number }>) {
  const segments = points.map((point, index) => {
    const next = points[(index + 1) % points.length];
    const dx = next.x - point.x;
    const dy = next.y - point.y;
    return {
      from: point,
      to: next,
      length: Math.hypot(dx, dy),
    };
  });

  const totalLength = segments.reduce((sum, segment) => sum + segment.length, 0);
  let target = Math.random() * totalLength;

  for (const segment of segments) {
    if (target <= segment.length) {
      const t = target / Math.max(segment.length, 0.0001);
      const x = lerp(segment.from.x, segment.to.x, t);
      const y = lerp(segment.from.y, segment.to.y, t);
      const nx = segment.to.y - segment.from.y;
      const ny = -(segment.to.x - segment.from.x);
      const normalLength = Math.hypot(nx, ny) || 1;
      const spread = (Math.random() - 0.5) * 0.06;

      return {
        x: x + (nx / normalLength) * spread,
        y: y + (ny / normalLength) * spread,
      };
    }

    target -= segment.length;
  }

  return points[0];
}

function pointInPolygon(x: number, y: number, polygon: ReadonlyArray<{ x: number; y: number }>) {
  let inside = false;

  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index++) {
    const xi = polygon[index].x;
    const yi = polygon[index].y;
    const xj = polygon[previous].x;
    const yj = polygon[previous].y;
    const intersects =
      yi > y !== yj > y &&
      x < ((xj - xi) * (y - yi)) / Math.max(yj - yi, 0.000001) + xi;

    if (intersects) {
      inside = !inside;
    }
  }

  return inside;
}

function sampleShieldPoint() {
  for (let attempt = 0; attempt < 180; attempt += 1) {
    const x = Math.random() * 1.48 - 0.74;
    const y = Math.random() * 2.12 - 0.86;

    if (pointInPolygon(x, y, SHIELD_OUTLINE_POINTS)) {
      return { x, y };
    }
  }

  return { x: 0, y: 0.18 };
}

function sampleShieldInteriorPoint() {
  for (let attempt = 0; attempt < 220; attempt += 1) {
    const base = sampleShieldPoint();
    const pull = 0.18 + Math.sqrt(Math.random()) * 0.8;
    const x = base.x * pull + (Math.random() - 0.5) * 0.02;
    const y = base.y * pull + (Math.random() - 0.5) * 0.024 + Math.max(0, base.y) * 0.032;

    if (pointInPolygon(x, y, SHIELD_OUTLINE_POINTS)) {
      return { x, y };
    }
  }

  return { x: 0, y: 0.16 };
}

function sampleShieldAuraPoint() {
  const outline = samplePolylinePoint(SHIELD_OUTLINE_POINTS);
  const angle = Math.atan2(outline.y * 0.9, outline.x || 0.0001);
  const distance = 0.06 + Math.random() * 0.34;

  return {
    x: outline.x + Math.cos(angle) * distance + (Math.random() - 0.5) * 0.16,
    y: outline.y + Math.sin(angle) * distance + (Math.random() - 0.5) * 0.16,
  };
}

function pickShieldColorIndex(x: number, outline: boolean, aura: boolean) {
  if (aura) {
    if (x < -0.08) {
      return Math.random() < 0.68 ? 1 : 0;
    }

    if (x > 0.14) {
      return Math.random() < 0.46 ? 2 : Math.random() < 0.78 ? 3 : 0;
    }

    return Math.random() < 0.62 ? 0 : 1;
  }

  if (outline) {
    if (x < -0.06) {
      return Math.random() < 0.74 ? 1 : 0;
    }

    if (x > 0.12) {
      return Math.random() < 0.4 ? 2 : Math.random() < 0.74 ? 0 : 3;
    }

    return Math.random() < 0.62 ? 0 : 1;
  }

  if (x < -0.14) {
    return Math.random() < 0.78 ? 1 : 0;
  }

  if (x > 0.14) {
    return Math.random() < 0.48 ? 2 : Math.random() < 0.82 ? 3 : 1;
  }

  return Math.random() < 0.56 ? 1 : 0;
}

function createParticles(count: number, theme: Theme) {
  const particles: Particle[] = [];

  for (let index = 0; index < count; index += 1) {
    const useShieldOutline = theme === "shield" && Math.random() < 0.28;
    const useShieldAura = theme === "shield" && !useShieldOutline && Math.random() < 0.14;
    const point =
      theme === "shield"
        ? useShieldOutline
          ? samplePolylinePoint(SHIELD_OUTLINE_POINTS)
          : useShieldAura
            ? sampleShieldAuraPoint()
            : Math.random() < 0.86
            ? sampleShieldInteriorPoint()
            : sampleShieldPoint()
        : sampleBrainPoint();
    const phase = Math.random() * Math.PI * 2;
    const angle = Math.atan2(point.y, point.x || 0.0001);
    const spread = theme === "shield" ? 0.64 + Math.random() * 0.34 : 1.18 + Math.random() * 0.92;
    const ripple = Math.sin(point.y * 10 + phase) * (theme === "shield" ? 0.01 : 0.06);

    particles.push({
      brainX: point.x + ripple,
      brainY: point.y + Math.cos(point.x * 8 + phase) * (theme === "shield" ? 0.01 : 0.04),
      looseX: Math.cos(angle * 1.15 + phase * 0.35) * spread + point.x * (theme === "shield" ? 0.1 : 0.42),
      looseY:
        Math.sin(angle * 1.8 - phase * 0.24) * spread * (theme === "shield" ? 0.22 : 0.68) +
        point.y * (theme === "shield" ? 0.1 : 0.34),
      regroupX: point.x * 0.985 + Math.sin(point.y * 14 + phase) * (theme === "shield" ? 0.014 : 0.08),
      regroupY: point.y * 1.005 + Math.cos(point.x * 10 - phase) * (theme === "shield" ? 0.01 : 0.05),
      depth: 0.55 + Math.random() * 0.95,
      size:
        theme === "shield"
          ? useShieldOutline
            ? 0.94 + Math.random() * 1.28
            : useShieldAura
              ? 0.42 + Math.random() * 0.64
              : 0.56 + Math.random() * 0.82
          : 0.8 + Math.random() * 1.4,
      phase,
      drift: theme === "shield" ? 0.004 + Math.random() * 0.01 : 0.018 + Math.random() * 0.038,
      colorIndex:
        theme === "shield"
          ? pickShieldColorIndex(point.x, useShieldOutline, useShieldAura)
          : Math.floor(Math.random() * 4),
      shape: theme === "shield" ? 0 : Math.floor(Math.random() * 3),
      outline: useShieldOutline ? 1 : 0,
      aura: useShieldAura ? 1 : 0,
    });
  }

  return particles;
}

function drawTriangle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.92, size * 0.78);
  ctx.lineTo(-size * 0.92, size * 0.78);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.9, 0);
  ctx.lineTo(0, size);
  ctx.lineTo(-size * 0.9, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawShieldGlyph(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.72, -size * 0.42);
  ctx.lineTo(size * 0.62, size * 0.36);
  ctx.lineTo(0, size);
  ctx.lineTo(-size * 0.62, size * 0.36);
  ctx.lineTo(-size * 0.72, -size * 0.42);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

export default function ParticleBrainCanvas({
  className = "",
  theme = "hero",
  behavior = "morph",
  glow = true,
}: ParticleBrainCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = canvas?.parentElement;

    if (!canvas || !root) {
      return;
    }

    const section = root.closest(".motion-section") as HTMLElement | null;
    const config = THEMES[theme];
    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = reduceMotionQuery.matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let isActive = true;
    let frame = 0;
    const isShieldTheme = theme === "shield";
    const isDriftBehavior = behavior === "drift";
    let particles = createParticles(
      isShieldTheme
        ? window.innerWidth < 640
          ? 800
          : window.innerWidth < 1024
            ? 1000
            : 1200
        : window.innerWidth < 640
          ? 420
          : window.innerWidth < 1024
            ? 640
            : 920,
      theme
    );

    const pointer = { x: 0, y: 0 };
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      return;
    }

    const syncCanvasSize = () => {
      width = root.clientWidth || 1;
      height = root.clientHeight || 1;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const nextCount =
        isShieldTheme
          ? window.innerWidth < 640
            ? 800
            : window.innerWidth < 1024
              ? 1000
              : 1200
          : window.innerWidth < 640
            ? 420
            : window.innerWidth < 1024
              ? 640
              : 920;

      if (particles.length !== nextCount) {
        particles = createParticles(nextCount, theme);
      }
    };

    const resizeObserver = new ResizeObserver(syncCanvasSize);
    resizeObserver.observe(root);
    syncCanvasSize();

    const onPointerMove = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    };

    const onPointerLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
    };

    const onMotionPreference = () => {
      reduceMotion = reduceMotionQuery.matches;
    };

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isActive = entry.isIntersecting;
      },
      {
        threshold: 0,
        rootMargin: "35% 0px 35% 0px",
      }
    );

    visibilityObserver.observe(section ?? root);
    reduceMotionQuery.addEventListener("change", onMotionPreference);
    root.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerleave", onPointerLeave);

    const render = (now: number) => {
      frame = window.requestAnimationFrame(render);

      if (!isActive || !width || !height) {
        return;
      }

      const rect = (section ?? root).getBoundingClientRect();
      const viewportHeight = window.innerHeight || 1;
      const progress = reduceMotion
        ? 0
        : clamp((viewportHeight - rect.top) / (rect.height + viewportHeight), 0, 1);
      const phaseA = smooth(clamp(progress * 2, 0, 1));
      const phaseB = smooth(clamp((progress - 0.5) * 2, 0, 1));
      const elapsed = now * 0.0008;
      const centerX = isDriftBehavior
        ? width * 0.5
        : isShieldTheme
          ? width * 0.515
          : width * 0.53;
      const centerY = isDriftBehavior
        ? height * 0.52
        : isShieldTheme
          ? height * 0.535
          : height * 0.54;
      const scale = isDriftBehavior
        ? Math.min(width / 1.42, height / 1.28)
        : isShieldTheme
          ? Math.min(width / 1.9, height / 2.62)
          : Math.min(width / 2.45, height / 1.92);
      const rotation =
        isDriftBehavior
          ? reduceMotion
            ? 0
            : pointer.x * 0.045 + Math.sin(elapsed * 0.2) * 0.04
          : isShieldTheme
            ? (reduceMotion ? 0 : pointer.x * 0.008)
            : reduceMotion
              ? -0.06
              : -0.06 + (progress - 0.5) * 0.18 + pointer.x * 0.08;
      const cos = Math.cos(rotation);
      const sin = Math.sin(rotation);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (glow) {
        const backgroundGlow = ctx.createRadialGradient(
          centerX + pointer.x * 28,
          centerY + pointer.y * 18,
          0,
          centerX,
          centerY,
          Math.max(width, height) * 0.48
        );

        backgroundGlow.addColorStop(0, rgba(config.glow, 0.2));
        backgroundGlow.addColorStop(0.45, rgba(config.glow, 0.06));
        backgroundGlow.addColorStop(1, rgba(config.glow, 0));
        ctx.fillStyle = backgroundGlow;
        ctx.fillRect(0, 0, width, height);
      }

      particles.forEach((particle) => {
        const driftMix = isDriftBehavior
          ? 0.58 + Math.sin(elapsed * 0.42 + particle.phase) * 0.14
          : 0;
        const driftWaveX = isDriftBehavior
          ? Math.cos(elapsed * (0.28 + particle.depth * 0.16) + particle.phase * 1.2) *
            (0.08 + particle.depth * 0.04)
          : 0;
        const driftWaveY = isDriftBehavior
          ? Math.sin(elapsed * (0.34 + particle.depth * 0.12) + particle.phase * 0.9) *
            (0.1 + particle.depth * 0.05)
          : 0;
        const travelX = isDriftBehavior
          ? lerp(particle.looseX, particle.regroupX, driftMix) + driftWaveX
          : isShieldTheme
            ? particle.brainX
            : progress < 0.5
              ? lerp(particle.brainX, particle.looseX, phaseA)
              : lerp(particle.looseX, particle.regroupX, phaseB);
        const travelY = isDriftBehavior
          ? lerp(particle.looseY, particle.regroupY, driftMix) + driftWaveY
          : isShieldTheme
            ? particle.brainY
            : progress < 0.5
              ? lerp(particle.brainY, particle.looseY, phaseA)
              : lerp(particle.looseY, particle.regroupY, phaseB);

        const pulse = Math.sin(elapsed * (isShieldTheme ? 0.82 : 1.35) + particle.phase) * particle.drift;
        const wobbleX =
          (reduceMotion
            ? 0
            : pulse +
              Math.cos(elapsed * (isDriftBehavior ? 1.16 : 0.82) + particle.phase) *
                particle.drift *
                (isDriftBehavior ? 1.4 : 0.72)) +
          pointer.x * (isShieldTheme ? 0.002 : isDriftBehavior ? 0.04 : 0.03) * particle.depth;
        const wobbleY =
          (reduceMotion
            ? 0
            : Math.sin(elapsed * (isDriftBehavior ? 1.34 : 1.06) + particle.phase * 1.4) *
              particle.drift *
              (isDriftBehavior ? 1.5 : 1)) +
          pointer.y * (isShieldTheme ? 0.002 : isDriftBehavior ? 0.04 : 0.03) * particle.depth;
        const depthShift = reduceMotion
          ? 0
          : Math.sin(elapsed * 0.72 + particle.phase + progress * 5) *
            (isShieldTheme ? 0.025 : isDriftBehavior ? 0.12 : 0.18) *
            particle.depth;
        const localX = (travelX + wobbleX) * scale * (1 + depthShift * 0.08);
        const localY =
          (travelY + wobbleY) *
          scale *
          (isShieldTheme ? 0.98 : 0.84) *
          (1 - depthShift * 0.04);
        const rotatedX = localX * cos - localY * sin;
        const rotatedY = localX * sin + localY * cos;
        const drawX = centerX + rotatedX;
        const drawY = centerY + rotatedY;
        const size =
          particle.size *
          particle.depth *
          (1.08 + depthShift * 0.18) *
          (isShieldTheme && particle.outline ? 1.16 : 1);
        const color = config.colors[particle.colorIndex];
        const alpha = clamp(
          (theme === "shield" ? 0.52 : 0.48) +
            particle.depth * 0.44 +
            Math.abs(depthShift) * 0.28 +
            particle.outline * 0.36 -
            particle.aura * 0.08,
          0.42,
          1
        );

        if (
          drawX < -20 ||
          drawX > width + 20 ||
          drawY < -20 ||
          drawY > height + 20
        ) {
          return;
        }

        ctx.lineWidth = isShieldTheme && particle.outline ? 1.28 : 1;
        ctx.strokeStyle = rgba(color, alpha);
        ctx.fillStyle = rgba(
          color,
          alpha * (isShieldTheme ? (particle.outline ? 0.98 : particle.aura ? 0.56 : 0.82) : 0.82)
        );

        if (isShieldTheme && particle.shape !== 1) {
          drawShieldGlyph(
            ctx,
            drawX,
            drawY,
            size * (particle.outline ? 0.72 : particle.aura ? 0.48 : 0.6),
            particle.phase * 0.24 + elapsed * 0.04
          );
          return;
        }

        if (particle.shape === 0) {
          drawTriangle(ctx, drawX, drawY, size, particle.phase + elapsed * 0.15);
          return;
        }

        if (particle.shape === 1) {
          ctx.beginPath();
          ctx.arc(drawX, drawY, size * 0.42, 0, Math.PI * 2);
          ctx.fill();
          return;
        }

        drawDiamond(ctx, drawX, drawY, size * 0.88, particle.phase * 0.5 + elapsed * 0.12);
      });
    };

    frame = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      reduceMotionQuery.removeEventListener("change", onMotionPreference);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [behavior, glow, theme]);

  return (
    <div className={`particle-brain particle-brain--${theme} ${className}`.trim()}>
      <canvas ref={canvasRef} className="particle-brain__canvas" aria-hidden="true" />
    </div>
  );
}
