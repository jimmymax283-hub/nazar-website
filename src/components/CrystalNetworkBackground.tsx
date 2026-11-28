import React, { useEffect, useRef } from 'react';

interface CrystalNetworkBackgroundProps {
  primaryBlue: string;
  primaryPurple: string;
  glowIntensity: number;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  scale: number;
}

interface BokehOrb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
  tone: 'purple' | 'magenta' | 'blue';
}

// Golden-ratio regular icosahedron vertices & edges (matches crystal polyhedron geometry)
const PHI = (1 + Math.sqrt(5)) / 2;
const RAW_ICO_VERTS: Vec3[] = [
  [-1, PHI, 0],
  [1, PHI, 0],
  [-1, -PHI, 0],
  [1, -PHI, 0],
  [0, -1, PHI],
  [0, 1, PHI],
  [0, -1, -PHI],
  [0, 1, -PHI],
  [PHI, 0, -1],
  [PHI, 0, 1],
  [-PHI, 0, -1],
  [-PHI, 0, 1],
].map(([x, y, z]) => {
  const len = Math.hypot(x, y, z);
  return { x: x / len, y: y / len, z: z / len };
});

const ICO_EDGES: [number, number][] = (() => {
  const edges: [number, number][] = [];
  for (let i = 0; i < RAW_ICO_VERTS.length; i++) {
    for (let j = i + 1; j < RAW_ICO_VERTS.length; j++) {
      const a = RAW_ICO_VERTS[i];
      const b = RAW_ICO_VERTS[j];
      const dist = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      if (dist < 1.15) {
        edges.push([i, j]);
      }
    }
  }
  return edges;
})();

const ICO_FACES: [number, number, number][] = [
  [0, 11, 5],
  [0, 5, 1],
  [0, 1, 7],
  [0, 7, 10],
  [0, 10, 11],
  [1, 5, 9],
  [5, 11, 4],
  [11, 10, 2],
  [10, 7, 6],
  [7, 1, 8],
  [3, 9, 4],
  [3, 4, 2],
  [3, 2, 6],
  [3, 6, 8],
  [3, 8, 9],
  [4, 9, 5],
  [2, 4, 11],
  [6, 2, 10],
  [8, 6, 7],
  [9, 8, 1],
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const parsed = parseInt(full, 16);
  if (Number.isNaN(parsed)) return [139, 92, 246];
  return [(parsed >> 16) & 255, (parsed >> 8) & 255, parsed & 255];
}

function rotatePoint(p: Vec3, rx: number, ry: number, rz: number): Vec3 {
  // Rotate around X
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const y1 = p.y * cx - p.z * sx;
  const z1 = p.y * sx + p.z * cx;

  // Rotate around Y
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const x2 = p.x * cy + z1 * sy;
  const z2 = -p.x * sy + z1 * cy;

  // Rotate around Z
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);
  return {
    x: x2 * cz - y1 * sz,
    y: x2 * sz + y1 * cz,
    z: z2,
  };
}

export const CrystalNetworkBackground: React.FC<
  CrystalNetworkBackgroundProps
> = ({ primaryBlue, primaryPurple, glowIntensity }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef({ primaryBlue, primaryPurple, glowIntensity });

  useEffect(() => {
    themeRef.current = { primaryBlue, primaryPurple, glowIntensity };
  }, [primaryBlue, primaryPurple, glowIntensity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth || 1280;
    let height = window.innerHeight || 800;
    let dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 2);

    const createBokehSprite = (r: number, g: number, b: number) => {
      const size = 96;
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const octx = off.getContext('2d');
      if (octx) {
        const half = size / 2;
        const grad = octx.createRadialGradient(half, half, 0, half, half, half);
        grad.addColorStop(0, `rgba(255, 240, 255, 0.9)`);
        grad.addColorStop(0.22, `rgba(${r}, ${g}, ${b}, 0.62)`);
        grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.16)`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        octx.fillStyle = grad;
        octx.fillRect(0, 0, size, size);
      }
      return off;
    };

    let cachedBlueHex = themeRef.current.primaryBlue;
    let cachedPurpleHex = themeRef.current.primaryPurple;
    let [br, bg, bb] = hexToRgb(cachedBlueHex);
    let [pr, pg, pb] = hexToRgb(cachedPurpleHex);

    let purpleSprite = createBokehSprite(pr, pg, pb);
    const magentaSprite = createBokehSprite(217, 70, 239);
    let blueSprite = createBokehSprite(br, bg, bb);

    const orbCount = width < 640 ? 18 : 30;
    const orbs: BokehOrb[] = Array.from({ length: orbCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.16 - 0.03,
      radius: i % 5 === 0 ? 18 + Math.random() * 24 : 5 + Math.random() * 11,
      alpha: i % 5 === 0 ? 0.14 + Math.random() * 0.12 : 0.28 + Math.random() * 0.32,
      phase: Math.random() * Math.PI * 2,
      tone: i % 4 === 0 ? 'blue' : i % 2 === 0 ? 'magenta' : 'purple',
    }));

    const updateSize = () => {
      const nextW = window.innerWidth || 1280;
      const nextH = window.innerHeight || 800;
      dpr = Math.min(window.devicePixelRatio || 1, nextW < 768 ? 1.5 : 2);

      if (width > 0 && height > 0) {
        const sx = nextW / width;
        const sy = nextH / height;
        for (let i = 0; i < orbs.length; i++) {
          orbs[i].x *= sx;
          orbs[i].y *= sy;
        }
      }

      width = nextW;
      height = nextH;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateSize();

    let scrollOffset = window.scrollY || 0;
    const onScroll = () => {
      scrollOffset = window.scrollY || 0;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateSize);

    const drawCrystalPolyhedron = (
      cx: number,
      cy: number,
      radius: number,
      rx: number,
      ry: number,
      rz: number,
      alphaScale: number,
      rgbLine: string,
      rgbNode: string
    ) => {
      const projected: ProjectedPoint[] = new Array(RAW_ICO_VERTS.length);
      for (let i = 0; i < RAW_ICO_VERTS.length; i++) {
        const rot = rotatePoint(RAW_ICO_VERTS[i], rx, ry, rz);
        const perspective = 3.2 / (3.2 - rot.z * 0.85);
        projected[i] = {
          x: cx + rot.x * radius * perspective,
          y: cy + rot.y * radius * perspective,
          z: rot.z,
          scale: perspective,
        };
      }

      // Subtle translucent crystal glass facets
      for (let i = 0; i < ICO_FACES.length; i++) {
        const [aIdx, bIdx, cIdx] = ICO_FACES[i];
        const a = projected[aIdx];
        const b = projected[bIdx];
        const c = projected[cIdx];
        const avgZ = (a.z + b.z + c.z) / 3;
        if (avgZ < -0.15) continue;
        ctx.fillStyle = `rgba(${rgbLine}, ${(0.03 + Math.max(0, avgZ) * 0.06) * alphaScale})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineTo(c.x, c.y);
        ctx.closePath();
        ctx.fill();
      }

      // Soft outer bloom pass + sharp HD wireframe pass
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let pass = 0; pass < 2; pass++) {
        ctx.lineWidth = pass === 0 ? 3.2 : 1.05;
        ctx.strokeStyle =
          pass === 0
            ? `rgba(${rgbLine}, ${0.14 * alphaScale})`
            : `rgba(${rgbNode}, ${0.72 * alphaScale})`;
        ctx.beginPath();
        for (let i = 0; i < ICO_EDGES.length; i++) {
          const [uIdx, vIdx] = ICO_EDGES[i];
          const u = projected[uIdx];
          const v = projected[vIdx];
          ctx.moveTo(u.x, u.y);
          ctx.lineTo(v.x, v.y);
        }
        ctx.stroke();
      }

      // Glowing crystal vertex nodes
      for (let i = 0; i < projected.length; i++) {
        const pt = projected[i];
        const depthAlpha = Math.max(0.28, (pt.z + 1.2) / 2.2) * alphaScale;
        const glowR = (7 + pt.scale * 4) * (radius / 110);
        ctx.globalAlpha = depthAlpha * 0.75;
        ctx.drawImage(
          magentaSprite,
          pt.x - glowR,
          pt.y - glowR,
          glowR * 2,
          glowR * 2
        );
        ctx.globalAlpha = Math.min(1, depthAlpha * 0.95);
        ctx.fillStyle = '#fdf4ff';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(1.2, 1.8 * pt.scale), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const drawCrystalWaveMesh = (elapsed: number, glowAmt: number) => {
      const cols = width < 640 ? 11 : width < 1200 ? 16 : 20;
      const rows = width < 640 ? 6 : 8;
      const grid: ProjectedPoint[][] = [];
      const baseY = height * 0.62 - Math.min(80, scrollOffset * 0.03);

      for (let r = 0; r < rows; r++) {
        const rowPts: ProjectedPoint[] = [];
        const depthT = r / (rows - 1); // 0 = back, 1 = front
        const perspective = 0.65 + depthT * 0.72;
        const rowY = baseY + (depthT - 0.35) * height * 0.42;

        for (let c = 0; c < cols; c++) {
          const u = c / (cols - 1);
          const xNorm = u - 0.5;
          const wave =
            Math.sin(u * 5.2 + elapsed * 0.45 + r * 0.55) * 32 +
            Math.cos(u * 3.1 - elapsed * 0.32 + r * 0.85) * 22;
          // Gentle crystal basin dip near center
          const centerDip = Math.exp(-xNorm * xNorm * 9) * 34;

          rowPts.push({
            x: width * 0.5 + xNorm * width * (0.95 + depthT * 0.45),
            y: rowY + (wave + centerDip) * perspective,
            z: depthT,
            scale: perspective,
          });
        }
        grid.push(rowPts);
      }

      const alphaBoost = Math.min(1.2, 0.7 + glowAmt * 0.35);

      ctx.lineWidth = 0.95;
      ctx.strokeStyle = `rgba(${pr}, ${pg}, ${pb}, ${0.24 * alphaBoost})`;
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const p = grid[r][c];
          if (c < cols - 1) {
            const right = grid[r][c + 1];
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(right.x, right.y);
          }
          if (r < rows - 1) {
            const down = grid[r + 1][c];
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(down.x, down.y);
            if (c < cols - 1 && (r + c) % 2 === 0) {
              const diag = grid[r + 1][c + 1];
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(diag.x, diag.y);
            }
          }
        }
      }
      ctx.stroke();

      // Highlight glowing lattice nodes at sparse intersections
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c += 2) {
          if ((r + c) % 3 !== 0) continue;
          const p = grid[r][c];
          const nodeSize = 6.5 * p.scale;
          ctx.globalAlpha = 0.42 * p.scale * alphaBoost;
          ctx.drawImage(
            purpleSprite,
            p.x - nodeSize,
            p.y - nodeSize,
            nodeSize * 2,
            nodeSize * 2
          );
        }
      }
      ctx.globalAlpha = 1;
    };

    let rafId = 0;
    let lastTime = performance.now();
    let tabVisible = !document.hidden;

    const render = (now: number, animate: boolean) => {
      const dt = Math.min((now - lastTime) / 16.67, 2.5);
      lastTime = now;
      const elapsed = now * 0.001;

      const {
        primaryBlue: blueHex,
        primaryPurple: purpleHex,
        glowIntensity: glowAmt,
      } = themeRef.current;

      if (blueHex !== cachedBlueHex) {
        cachedBlueHex = blueHex;
        [br, bg, bb] = hexToRgb(blueHex);
        blueSprite = createBokehSprite(br, bg, bb);
      }
      if (purpleHex !== cachedPurpleHex) {
        cachedPurpleHex = purpleHex;
        [pr, pg, pb] = hexToRgb(purpleHex);
        purpleSprite = createBokehSprite(pr, pg, pb);
      }

      ctx.clearRect(0, 0, width, height);

      // 1. Floating depth-of-field crystal bokeh orbs
      for (let i = 0; i < orbs.length; i++) {
        const orb = orbs[i];
        if (animate) {
          orb.x += orb.vx * dt;
          orb.y += orb.vy * dt;
          if (orb.x < -40) orb.x = width + 40;
          else if (orb.x > width + 40) orb.x = -40;
          if (orb.y < -40) orb.y = height + 40;
          else if (orb.y > height + 40) orb.y = -40;
        }
        const twinkle = 0.78 + Math.sin(elapsed * 1.1 + orb.phase) * 0.22;
        const sprite =
          orb.tone === 'blue'
            ? blueSprite
            : orb.tone === 'magenta'
              ? magentaSprite
              : purpleSprite;
        ctx.globalAlpha = orb.alpha * twinkle * Math.min(1.2, 0.7 + glowAmt * 0.35);
        ctx.drawImage(
          sprite,
          orb.x - orb.radius,
          orb.y - orb.radius,
          orb.radius * 2,
          orb.radius * 2
        );
      }
      ctx.globalAlpha = 1;

      // 2. Flowing 3D crystal lattice wave
      drawCrystalWaveMesh(elapsed, glowAmt);

      // 3. Geometric crystal polyhedrons (wireframe icosahedrons inspired by reference)
      const scaleRef = Math.min(width, height);
      const scrollParallax = (scrollOffset % 2400) * 0.025;

      // Centerpiece floating crystal resting above the lattice wave
      drawCrystalPolyhedron(
        width * (width < 768 ? 0.52 : 0.5),
        height * 0.49 - scrollParallax * 0.45,
        Math.max(54, Math.min(126, scaleRef * 0.145)),
        elapsed * 0.18 + 0.35,
        elapsed * 0.24,
        elapsed * 0.09,
        0.72,
        `${pr}, ${pg}, ${pb}`,
        '232, 121, 249'
      );

      // Top-right secondary crystal (luminous prism accent)
      drawCrystalPolyhedron(
        width * 0.86,
        height * 0.16 - scrollParallax * 0.25,
        Math.max(42, Math.min(96, scaleRef * 0.11)),
        -elapsed * 0.15 + 0.8,
        elapsed * 0.2 + 1.1,
        0.4,
        0.48,
        '217, 70, 239',
        '192, 132, 252'
      );

      // Lower-left distant crystal vertex cluster
      if (width >= 640) {
        drawCrystalPolyhedron(
          width * 0.13,
          height * 0.78 - scrollParallax * 0.2,
          Math.max(36, Math.min(78, scaleRef * 0.085)),
          elapsed * 0.12 + 1.2,
          -elapsed * 0.17,
          0.25,
          0.38,
          `${br}, ${bg}, ${bb}`,
          '167, 139, 250'
        );
      }
    };

    const tick = (now: number) => {
      if (!tabVisible) {
        rafId = 0;
        return;
      }
      render(now, true);
      rafId = requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      tabVisible = !document.hidden;
      if (tabVisible && !prefersReducedMotion && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      } else if (!tabVisible && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);

    if (prefersReducedMotion) {
      render(performance.now(), false);
    } else if (tabVisible) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#04020b]"
    >
      {/* Reference crystal bokeh backdrop texture */}
      <img
        src="./assets/aistudio/download__26__b39f1d81.jpg"
        alt=""
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.38] sm:opacity-[0.42] select-none"
      />

      {/* Deep obsidian & neon vignette to blend texture across wide laptop/projector screens */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 75% at 50% 45%, rgba(16, 8, 36, 0.35) 0%, rgba(5, 3, 17, 0.84) 72%, rgba(4, 2, 11, 0.96) 100%)',
        }}
      />

      {/* Crisp HD procedural 3D crystal polyhedron & wireframe lattice mesh */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full transform-gpu"
      />
    </div>
  );
};
