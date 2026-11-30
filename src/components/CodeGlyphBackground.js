import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

const BLOCKS = [
  `const sanjay = {
  name: "Sanjay Krishnan S",
  role: "AI Engineer & Developer",
  location: "Chennai, Tamil Nadu",
  degree: "B.Tech AI & DS (8.2)",
  focus: ["Computer Vision", "XAI"],
  world: "/world"
};`,
  `export const experience = [
  { role: "AI Engineer", co: "Sortyx" },
  { role: "AI Intern", co: "Sortyx" },
  { role: "ML Intern", co: "IBM AICTE" }
];`,
  `export const stack = {
  ai: ["PyTorch", "YOLO", "OpenCV"],
  web: ["React", "FastAPI", "Next"],
  edge: ["Jetson Nano", "MQTT", "AWS"]
};`,
  `const projects = {
  Monitoring: "YOLO + IoT Telemetry",
  GrantAI: "Autonomous LLM Pipeline",
  Aquifer: "NASA/NOAA GIS Deep ML",
  Inspection: "Defect Vision Engine"
};`,
  `const credentials = {
  paper: "IJCREM XAI Assessment",
  hackathon: "UIDAI National Final",
  showcase: "Google AI Day Startups",
  certs: ["Stanford", "NPTEL", "IBM"]
};`,
];

/**
 * Full edge-to-edge dense monospace Hero canvas with soft ~115px cursor spotlight.
 * Tiles seamlessly across full viewport width and height using cached offscreen bitmaps.
 */
const CodeGlyphBackground = () => {
  const canvasRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const dimBuffer = document.createElement("canvas");
    const brightBuffer = document.createElement("canvas");
    const spotLayer = document.createElement("canvas");
    const hasHoverPointer =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let brightPainted = false;
    let pointer = { x: 0, y: 0, active: false };
    let smooth = { x: 0, y: 0, alpha: 0 };
    let rafId = null;

    const paintBuffer = (target, alphaValue) => {
      const bCtx = target.getContext("2d");
      if (!bCtx) return;
      bCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bCtx.clearRect(0, 0, width, height);

      // Painted once in warm ivory; light mode inverts purely via GPU CSS filter with 0ms JS cost
      bCtx.fillStyle = `rgba(245, 244, 240, ${alphaValue})`;
      const fontSize = width < 640 ? 9.5 : 10.5;
      const lineHeight = width < 640 ? 15 : 17;
      bCtx.font = `400 ${fontSize}px "JetBrains Mono", monospace`;
      bCtx.textBaseline = "top";

      const colCount = width < 640 ? 2 : width < 1024 ? 3 : 5;
      const colWidth = width / colCount;

      for (let c = 0; c < colCount; c++) {
        const snippet = [
          BLOCKS[c % BLOCKS.length],
          BLOCKS[(c + 2) % BLOCKS.length],
          BLOCKS[(c + 4) % BLOCKS.length],
        ].join("\n\n");
        const lines = snippet.split("\n");
        const colLeft = c * colWidth;
        const startX = colLeft + 12;

        bCtx.save();
        bCtx.beginPath();
        bCtx.rect(colLeft, 0, colWidth - 10, height);
        bCtx.clip();
        for (let i = 0; i < lines.length * 4; i++) {
          const y = 8 + i * lineHeight;
          if (y > height) break;
          bCtx.fillText(lines[i % lines.length], startX, y);
        }
        bCtx.restore();
      }
    };

    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(dimBuffer, 0, 0);

      if (!shouldReduceMotion && smooth.alpha > 0.01) {
        const radius = Math.max(95, Math.min(125, width * 0.095)) * dpr;
        const cx = smooth.x * dpr;
        const cy = smooth.y * dpr;

        const sCtx = spotLayer.getContext("2d");
        if (sCtx) {
          sCtx.globalCompositeOperation = "source-over";
          sCtx.clearRect(0, 0, spotLayer.width, spotLayer.height);

          const sx = Math.max(0, Math.floor(cx - radius));
          const sy = Math.max(0, Math.floor(cy - radius));
          const sw = Math.min(spotLayer.width - sx, Math.ceil(radius * 2));
          const sh = Math.min(spotLayer.height - sy, Math.ceil(radius * 2));

          if (sw > 0 && sh > 0) {
            sCtx.drawImage(brightBuffer, sx, sy, sw, sh, sx, sy, sw, sh);

            sCtx.globalCompositeOperation = "destination-in";
            const maskGrad = sCtx.createRadialGradient(cx, cy, 4, cx, cy, radius);
            maskGrad.addColorStop(0, `rgba(0,0,0,${smooth.alpha})`);
            maskGrad.addColorStop(0.5, `rgba(0,0,0,${smooth.alpha * 0.55})`);
            maskGrad.addColorStop(1, "rgba(0,0,0,0)");
            sCtx.fillStyle = maskGrad;
            sCtx.fillRect(sx, sy, sw, sh);

            ctx.drawImage(spotLayer, sx, sy, sw, sh, sx, sy, sw, sh);
          }
        }
      }
    };

    const rebuild = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      const pw = Math.max(1, Math.floor(width * dpr));
      const ph = Math.max(1, Math.floor(height * dpr));

      canvas.width = pw;
      canvas.height = ph;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      dimBuffer.width = pw;
      dimBuffer.height = ph;
      brightPainted = false;

      if (hasHoverPointer) {
        brightBuffer.width = pw;
        brightBuffer.height = ph;
        spotLayer.width = pw;
        spotLayer.height = ph;
      }

      paintBuffer(dimBuffer, 0.042);
      draw();
    };

    const tick = () => {
      rafId = null;
      const tx = pointer.active ? pointer.x : smooth.x;
      const ty = pointer.active ? pointer.y : smooth.y;
      const ta = pointer.active ? 1 : 0;

      smooth.x += (tx - smooth.x) * 0.14;
      smooth.y += (ty - smooth.y) * 0.14;
      smooth.alpha += (ta - smooth.alpha) * 0.12;

      draw();

      if (
        Math.abs(tx - smooth.x) > 0.5 ||
        Math.abs(ty - smooth.y) > 0.5 ||
        Math.abs(ta - smooth.alpha) > 0.015
      ) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (e) => {
      if (shouldReduceMotion || !hasHoverPointer) return;
      if (!brightPainted) {
        paintBuffer(brightBuffer, 0.28);
        brightPainted = true;
      }
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const inside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;
      if (inside && !pointer.active && smooth.alpha < 0.02) {
        smooth.x = x;
        smooth.y = y;
      }
      pointer.x = x;
      pointer.y = y;
      pointer.active = inside;
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    rebuild();
    window.addEventListener("resize", rebuild, { passive: true });
    if (hasHoverPointer) {
      window.addEventListener("pointermove", onMove, { passive: true });
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", rebuild);
      if (hasHoverPointer) {
        window.removeEventListener("pointermove", onMove);
      }
    };
  }, [shouldReduceMotion]);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none z-0"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="code-glyph-canvas block w-full h-full" />
    </div>
  );
};

export default CodeGlyphBackground;
