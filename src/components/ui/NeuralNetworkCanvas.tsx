"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

interface Node3D {
  x: number;
  y: number;
  z: number;
  baseRadius: number;
  phase: number;
  layer: "core" | "outer";
  accent: "primary" | "secondary";
}

interface Edge {
  a: number;
  b: number;
}

interface SignalPulse {
  edgeIndex: number;
  progress: number;
  speed: number;
  accent: "primary" | "secondary";
}

interface ProjectedNode {
  index: number;
  sx: number;
  sy: number;
  z: number;
  scale: number;
  radius: number;
  alpha: number;
  accent: "primary" | "secondary";
  layer: "core" | "outer";
}

const emptySubscribe = () => () => {};

function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Deterministic 3D spherical neural topology (no random jitter on SSR/hydration).
 */
function createNeuralTopology(): {
  nodes: Node3D[];
  edges: Edge[];
  pulses: SignalPulse[];
} {
  const nodes: Node3D[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  // Outer latent shell: 42 nodes on a Fibonacci sphere
  const outerCount = 42;
  for (let i = 0; i < outerCount; i++) {
    const y = 1 - (i / (outerCount - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const r = 1.0;

    nodes.push({
      x: Math.cos(theta) * radiusAtY * r,
      y: y * r,
      z: Math.sin(theta) * radiusAtY * r,
      baseRadius: i % 5 === 0 ? 3.4 : 2.4,
      phase: i * 0.43,
      layer: "outer",
      accent: i % 3 === 0 ? "secondary" : "primary",
    });
  }

  // Inner core shell: 12 nodes
  const innerCount = 12;
  for (let i = 0; i < innerCount; i++) {
    const y = 1 - (i / (innerCount - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i + 0.9;
    const r = 0.46;

    nodes.push({
      x: Math.cos(theta) * radiusAtY * r,
      y: y * r,
      z: Math.sin(theta) * radiusAtY * r,
      baseRadius: 3.0,
      phase: i * 0.71,
      layer: "core",
      accent: i % 2 === 0 ? "primary" : "secondary",
    });
  }

  // Connect each node to its closest topological neighbors
  const edgeKeys = new Set<string>();
  const edges: Edge[] = [];

  for (let i = 0; i < nodes.length; i++) {
    const distances: Array<{ index: number; dist: number }> = [];
    for (let j = 0; j < nodes.length; j++) {
      if (i === j) continue;
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dz = nodes[i].z - nodes[j].z;
      distances.push({ index: j, dist: Math.hypot(dx, dy, dz) });
    }
    distances.sort((a, b) => a.dist - b.dist);

    const maxNeighbors = nodes[i].layer === "core" ? 4 : 3;
    for (let k = 0; k < maxNeighbors; k++) {
      const target = distances[k].index;
      const key = i < target ? `${i}-${target}` : `${target}-${i}`;
      if (!edgeKeys.has(key)) {
        edgeKeys.add(key);
        edges.push({ a: i, b: target });
      }
    }
  }

  // Seed subtle synaptic pulses along distributed edges
  const pulses: SignalPulse[] = [];
  const pulseCount = Math.min(8, Math.floor(edges.length / 8));
  for (let i = 0; i < pulseCount; i++) {
    const edgeIndex = Math.floor((i * edges.length) / pulseCount);
    pulses.push({
      edgeIndex,
      progress: (i * 0.17) % 1,
      speed: 0.24 + (i % 3) * 0.06,
      accent: i % 2 === 0 ? "secondary" : "primary",
    });
  }

  return { nodes, edges, pulses };
}

const TOPOLOGY = createNeuralTopology();

interface PaletteColors {
  primaryRgb: string;
  secondaryRgb: string;
  edgeBaseRgb: string;
  coreGlowAlpha: number;
}

const DARK_PALETTE: PaletteColors = {
  primaryRgb: "139, 92, 246", // #8B5CF6
  secondaryRgb: "34, 211, 238", // #22D3EE
  edgeBaseRgb: "148, 163, 184", // #94A3B8
  coreGlowAlpha: 0.14,
};

const LIGHT_PALETTE: PaletteColors = {
  primaryRgb: "124, 58, 237", // #7C3AED
  secondaryRgb: "8, 145, 178", // #0891B2
  edgeBaseRgb: "71, 85, 105", // #475569
  coreGlowAlpha: 0.1,
};

/**
 * Interactive 3D-projected neural manifold rendered on HTML5 Canvas.
 * Falls back to a static SVG preview before mount and renders a single
 * static frame when `prefers-reduced-motion: reduce` is enabled.
 */
export function NeuralNetworkCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const mounted = useIsMounted();
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );
  const { resolvedTheme } = useTheme();
  const isDark = mounted ? resolvedTheme !== "light" : true;

  useEffect(() => {
    if (!mounted) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = isDark ? DARK_PALETTE : LIGHT_PALETTE;
    let width = container.clientWidth;
    let height = container.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!container || !canvas) return;
      width = container.clientWidth;
      height = container.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
    };

    resize();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (prefersReducedMotion) {
        drawFrame(0, 0.38, 0.25);
      }
    });
    resizeObserver.observe(container);

    let rotY = 0.38;
    const rotX = 0.25;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;
    let isInView = true;
    let animationFrameId: number | null = null;
    let lastTimestamp = performance.now();

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    const drawFrame = (elapsedSec: number, ry: number, rx: number) => {
      if (width === 0 || height === 0) return;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const radiusScale = Math.min(width, height) * 0.34;
      const focal = 3.2;

      // Subtle atmospheric core backdrop
      const coreGrad = ctx.createRadialGradient(
        cx,
        cy,
        radiusScale * 0.05,
        cx,
        cy,
        radiusScale * 1.15
      );
      coreGrad.addColorStop(
        0,
        `rgba(${palette.primaryRgb}, ${palette.coreGlowAlpha})`
      );
      coreGrad.addColorStop(
        0.55,
        `rgba(${palette.secondaryRgb}, ${palette.coreGlowAlpha * 0.45})`
      );
      coreGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radiusScale * 1.15, 0, Math.PI * 2);
      ctx.fill();

      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);

      const projected: ProjectedNode[] = TOPOLOGY.nodes.map((node, index) => {
        // Rotate Y then X
        const x1 = node.x * cosY - node.z * sinY;
        const z1 = node.x * sinY + node.z * cosY;
        const y2 = node.y * cosX - z1 * sinX;
        const z2 = node.y * sinX + z1 * cosX;

        const scale = focal / (focal + z2 * 0.85);
        const sx = cx + x1 * radiusScale * scale;
        const sy = cy + y2 * radiusScale * scale;

        const pulseOffset = prefersReducedMotion
          ? 0
          : Math.sin(elapsedSec * 1.5 + node.phase) * 0.5 + 0.5;
        const depthNorm = Math.max(0, Math.min(1, (1 - z2) / 2));
        const alpha = 0.25 + depthNorm * 0.72;
        const radius =
          node.baseRadius * (0.72 + depthNorm * 0.45) + pulseOffset * 0.45;

        return {
          index,
          sx,
          sy,
          z: z2,
          scale,
          radius,
          alpha,
          accent: node.accent,
          layer: node.layer,
        };
      });

      const pointer = pointerRef.current;
      const influenceRadius = Math.min(width, height) * 0.24;

      // Draw edges
      for (let i = 0; i < TOPOLOGY.edges.length; i++) {
        const edge = TOPOLOGY.edges[i];
        const a = projected[edge.a];
        const b = projected[edge.b];

        const avgDepth = (a.alpha + b.alpha) * 0.5;
        let edgeAlpha = avgDepth * (isDark ? 0.26 : 0.22);
        let strokeRgb = palette.edgeBaseRgb;

        if (pointer.active) {
          const midX = (a.sx + b.sx) * 0.5;
          const midY = (a.sy + b.sy) * 0.5;
          const dist = Math.hypot(midX - pointer.x, midY - pointer.y);
          if (dist < influenceRadius) {
            const boost = 1 - dist / influenceRadius;
            edgeAlpha = Math.min(0.75, edgeAlpha + boost * 0.42);
            strokeRgb =
              a.accent === "secondary" || b.accent === "secondary"
                ? palette.secondaryRgb
                : palette.primaryRgb;
          }
        }

        ctx.strokeStyle = `rgba(${strokeRgb}, ${edgeAlpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }

      // Draw traveling synaptic signal pulses (only when animated)
      if (!prefersReducedMotion) {
        for (const pulse of TOPOLOGY.pulses) {
          const edge = TOPOLOGY.edges[pulse.edgeIndex];
          const a = projected[edge.a];
          const b = projected[edge.b];
          const px = a.sx + (b.sx - a.sx) * pulse.progress;
          const py = a.sy + (b.sy - a.sy) * pulse.progress;
          const colorRgb =
            pulse.accent === "secondary"
              ? palette.secondaryRgb
              : palette.primaryRgb;
          const pulseAlpha = Math.min(0.95, ((a.alpha + b.alpha) / 2) * 1.15);

          ctx.fillStyle = `rgba(${colorRgb}, ${pulseAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Depth-sort nodes back-to-front
      const sortedNodes = [...projected].sort((n1, n2) => n2.z - n1.z);

      for (const node of sortedNodes) {
        const colorRgb =
          node.accent === "secondary"
            ? palette.secondaryRgb
            : palette.primaryRgb;

        let pointerBoost = 0;
        if (pointer.active) {
          const dist = Math.hypot(node.sx - pointer.x, node.sy - pointer.y);
          if (dist < influenceRadius) {
            pointerBoost = 1 - dist / influenceRadius;
          }
        }

        const finalRadius = node.radius + pointerBoost * 1.8;

        // Subtle outer ring on foreground / pointer-hovered nodes
        if (node.z < -0.15 || pointerBoost > 0.2) {
          const haloAlpha = Math.min(
            0.35,
            node.alpha * 0.22 + pointerBoost * 0.28
          );
          ctx.fillStyle = `rgba(${colorRgb}, ${haloAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(node.sx, node.sy, finalRadius * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${colorRgb}, ${Math.min(
          1,
          node.alpha + pointerBoost * 0.25
        ).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(node.sx, node.sy, finalRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    if (prefersReducedMotion) {
      drawFrame(0, rotY, rotX);
      return () => {
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
      };
    }

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
      lastTimestamp = now;

      if (isInView) {
        rotY += dt * 0.16;

        // Smooth pointer tilt easing
        if (pointerRef.current.active && width > 0 && height > 0) {
          targetTiltY = ((pointerRef.current.x / width) - 0.5) * 0.42;
          targetTiltX = ((pointerRef.current.y / height) - 0.5) * 0.34;
        } else {
          targetTiltX = 0;
          targetTiltY = 0;
        }

        currentTiltX += (targetTiltX - currentTiltX) * Math.min(1, dt * 4.5);
        currentTiltY += (targetTiltY - currentTiltY) * Math.min(1, dt * 4.5);

        for (const pulse of TOPOLOGY.pulses) {
          pulse.progress += dt * pulse.speed;
          if (pulse.progress > 1) {
            pulse.progress -= 1;
          }
        }

        drawFrame(now / 1000, rotY + currentTiltY, rotX + currentTiltX);
      }

      animationFrameId = window.requestAnimationFrame(animate);
    };

    animationFrameId = window.requestAnimationFrame(animate);

    return () => {
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
      }
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, [mounted, isDark, prefersReducedMotion]);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      active: true,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      role="img"
      aria-label="Interactive 3D neural network topology visualization"
      className="relative aspect-square w-full max-w-[460px] overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 shadow-[var(--shadow-card)] backdrop-blur-sm"
    >
      {/* Subtle coordinate corner accents */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-4 z-10 font-mono text-[11px] tracking-wider text-[var(--text-muted)]"
      >
        LATENT_GRAPH // 54N
      </span>
      <span
        aria-hidden="true"
        title={
          prefersReducedMotion
            ? "Static mode active to respect prefers-reduced-motion"
            : "Interactive 3D neural network"
        }
        className="pointer-events-none absolute top-4 right-4 z-10 inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--accent-secondary-text)]"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-secondary)]" />
        {prefersReducedMotion ? "REDUCED MOTION" : "INTERACTIVE"}
      </span>

      {/* Pre-hydration / no-JS static SVG fallback */}
      {!mounted ? (
        <svg
          viewBox="0 0 400 400"
          className="h-full w-full p-10 text-[var(--accent-primary)]"
          aria-hidden="true"
        >
          <circle
            cx="200"
            cy="200"
            r="118"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.2"
            strokeDasharray="4 6"
          />
          <circle
            cx="200"
            cy="200"
            r="64"
            fill="none"
            stroke="var(--accent-secondary)"
            strokeOpacity="0.28"
          />
          <circle cx="200" cy="200" r="5" fill="currentColor" />
          <circle cx="136" cy="145" r="4" fill="var(--accent-secondary)" />
          <circle cx="268" cy="152" r="4" fill="currentColor" />
          <circle cx="155" cy="264" r="4" fill="currentColor" />
          <circle cx="256" cy="258" r="4" fill="var(--accent-secondary)" />
        </svg>
      ) : (
        <canvas
          ref={canvasRef}
          className="block h-full w-full touch-pan-y"
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between font-mono text-[10px] tracking-wider text-[var(--text-muted)] uppercase"
      >
        <span>3D Spherical Manifold</span>
        <span>Move cursor to inspect</span>
      </div>
    </div>
  );
}
