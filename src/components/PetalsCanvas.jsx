import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../lib/hooks";

class Petal {
  reset(bounds, scatter = false, kind = "pink") {
    this.kind = kind;
    this.x = Math.random() * (bounds.width + 120) - 60;
    this.y = scatter ? Math.random() * bounds.height * 1.6 - bounds.height : -20 - Math.random() * bounds.height * 0.25;
    const big = kind === "rose";
    this.w = (big ? 22 : 16) + Math.random() * (big ? 18 : 14);
    this.h = (big ? 20 : 13) + Math.random() * (big ? 16 : 12);
    this.opacity = 0.22 + Math.random() * 0.2;
    this.flip = Math.random() * Math.PI * 2;
    this.rotation = (Math.random() - 0.5) * 1.2;
    this.xSpeed = 0.28 + Math.random() * 0.7;
    this.ySpeed = (big ? 0.55 : 0.72) + Math.random() * 0.8;
    this.flipSpeed = 0.012 + Math.random() * 0.02;
    this.rotationSpeed = (Math.random() - 0.5) * 0.018;
    this.swayAmplitude = 6 + Math.random() * 14;
    this.swayPhase = Math.random() * Math.PI * 2;
  }

  step(bounds, time, wind, speed) {
    this.x += (this.xSpeed + wind * 0.12) * speed;
    this.y += this.ySpeed * speed;
    this.flip += this.flipSpeed * speed;
    this.rotation += this.rotationSpeed * speed;
    this.swayPhase += 0.012 * speed;
    if (this.y > bounds.height + 40 || this.x > bounds.width + 48) this.reset(bounds, false, this.kind);
    return {
      x: this.x + Math.sin(time * 0.0012 + this.swayPhase) * this.swayAmplitude + wind,
      y: this.y,
      sx: 0.72 + Math.abs(Math.cos(this.flip)) * 0.42,
      sy: 0.82 + Math.abs(Math.sin(this.flip)) * 0.22,
    };
  }
}

const paintPinkPetal = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const body = ctx.createLinearGradient(18, 10, 68, 82);
  body.addColorStop(0, "rgba(236, 226, 214, 0.92)");
  body.addColorStop(0.35, "rgba(214, 196, 176, 0.9)");
  body.addColorStop(0.7, "rgba(196, 168, 148, 0.88)");
  body.addColorStop(1, "rgba(168, 140, 122, 0.86)");

  ctx.save();
  ctx.translate(48, 48);
  ctx.rotate(-0.22);
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.bezierCurveTo(22, -30, 34, -8, 30, 14);
  ctx.bezierCurveTo(26, 36, 10, 44, 0, 42);
  ctx.bezierCurveTo(-11, 44, -27, 35, -30, 14);
  ctx.bezierCurveTo(-33, -8, -22, -30, 0, -34);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.shadowColor = "rgba(90, 70, 50, 0.12)";
  ctx.shadowBlur = 6;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
  return canvas;
};

const paintRedRose = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 112;
  canvas.height = 112;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.save();
  ctx.translate(56, 58);

  const drawPetal = (rot, scale, colors) => {
    ctx.save();
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    const g = ctx.createRadialGradient(-4, -6, 2, 0, 4, 28);
    colors.forEach(([stop, color]) => g.addColorStop(stop, color));
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.bezierCurveTo(18, -22, 26, -4, 22, 14);
    ctx.bezierCurveTo(16, 28, 4, 32, 0, 30);
    ctx.bezierCurveTo(-4, 32, -16, 28, -22, 14);
    ctx.bezierCurveTo(-26, -4, -18, -22, 0, -26);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = "rgba(120, 10, 30, 0.22)";
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();
  };

  drawPetal(-0.9, 0.92, [
    [0, "rgba(206, 176, 158, 0.9)"],
    [0.55, "rgba(176, 142, 124, 0.92)"],
    [1, "rgba(148, 118, 102, 0.9)"],
  ]);
  drawPetal(0.85, 0.9, [
    [0, "rgba(214, 186, 168, 0.9)"],
    [0.55, "rgba(182, 148, 130, 0.92)"],
    [1, "rgba(152, 122, 106, 0.9)"],
  ]);
  drawPetal(-0.2, 1, [
    [0, "rgba(224, 200, 180, 0.92)"],
    [0.4, "rgba(190, 156, 138, 0.92)"],
    [1, "rgba(158, 128, 112, 0.9)"],
  ]);
  drawPetal(0.35, 0.78, [
    [0, "rgba(218, 194, 176, 0.88)"],
    [0.5, "rgba(184, 152, 134, 0.9)"],
    [1, "rgba(154, 124, 108, 0.88)"],
  ]);

  const center = ctx.createRadialGradient(0, 2, 1, 0, 2, 10);
  center.addColorStop(0, "rgba(236, 220, 200, 0.9)");
  center.addColorStop(0.5, "rgba(188, 154, 132, 0.9)");
  center.addColorStop(1, "rgba(140, 112, 96, 0.86)");
  ctx.beginPath();
  ctx.arc(0, 2, 8, 0, Math.PI * 2);
  ctx.fillStyle = center;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-2, 28);
  ctx.quadraticCurveTo(0, 36, 2, 28);
  ctx.strokeStyle = "rgba(110, 120, 100, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore();
  return canvas;
};

export default function PetalsCanvas({
  active = true,
  className = "petals-canvas",
  dprCap = 2,
  maxFps = 60,
  petalCount = 34,
  speedMultiplier = 1,
  roseRatio = 0.45,
}) {
  const canvasRef = useRef(null);
  const activeRef = useRef(active);
  const controls = useRef({ start: () => {}, stop: () => {}, clear: () => {} });

  useEffect(() => {
    activeRef.current = active;
    if (active) controls.current.start();
    else {
      controls.current.stop();
      controls.current.clear();
    }
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pinkSprite = paintPinkPetal();
    const roseSprite = paintRedRose();
    const petals = Array.from({ length: petalCount }, (_, i) => {
      const petal = new Petal();
      petal.kind = i / petalCount < roseRatio ? "rose" : "pink";
      return petal;
    });
    const frameInterval = 1000 / Math.max(1, maxFps);
    let disposed = false;
    let visible = true;
    let raf = 0;
    let lastFrame = 0;
    let bounds = { width: 0, height: 0 };

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      bounds = { width: rect.width, height: rect.height };
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      petals.forEach((petal, i) => petal.reset(bounds, i !== 0, petal.kind));
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);

    const stop = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
    };
    const clear = () => ctx.clearRect(0, 0, bounds.width, bounds.height);

    const frame = (time) => {
      if (disposed || !activeRef.current || !visible || document.hidden) {
        raf = 0;
        return;
      }
      if (time - lastFrame < frameInterval) {
        raf = window.requestAnimationFrame(frame);
        return;
      }
      lastFrame = time;
      clear();
      const wind = Math.sin(time * 0.0009) * 2.6 + Math.cos(time * 0.0016) * 1.2;
      for (const petal of petals) {
        const p = petal.step(bounds, time, wind, speedMultiplier);
        const sprite = petal.kind === "rose" ? roseSprite : pinkSprite;
        const scale = petal.kind === "rose" ? 1.15 : 1;
        ctx.save();
        ctx.globalAlpha = petal.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate(petal.rotation + Math.sin(time * 0.0008 + petal.swayPhase) * 0.18);
        ctx.drawImage(sprite, (-petal.w * 0.5) * scale, (-petal.h * 0.5) * scale, petal.w * p.sx * scale, petal.h * p.sy * scale);
        ctx.restore();
      }
      raf = window.requestAnimationFrame(frame);
    };

    const start = () => {
      if (disposed || !activeRef.current || raf || !visible || document.hidden) return;
      lastFrame = performance.now() - frameInterval;
      raf = window.requestAnimationFrame(frame);
    };
    controls.current = { start, stop, clear };

    const onVisibility = () => (document.hidden ? stop() : start());
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visible ? start() : stop();
    });
    intersection.observe(canvas);
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      disposed = true;
      stop();
      controls.current = { start: () => {}, stop: () => {}, clear: () => {} };
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [dprCap, maxFps, petalCount, speedMultiplier, roseRatio]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
