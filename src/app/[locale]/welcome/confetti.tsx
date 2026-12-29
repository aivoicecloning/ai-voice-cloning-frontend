"use client";

import { useEffect, useRef } from "react";
import { withStorage } from "@/lib/storage";

const KEY = "welcome-celebrated";
const COLORS = ["#ffd22e", "#0b6b4b", "#4fcb98", "#8fd3b0", "#ff7a63"];
const DURATION_MS = 3600;
const random = (from: number, to: number) => from + Math.random() * (to - from);

/** Falls once. Those who have asked the system for less motion do not see it. */
export function Confetti() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (withStorage(() => localStorage.getItem(KEY), null)) return;

    const { innerWidth: width, innerHeight: height, devicePixelRatio: ratio } = window;
    context.canvas.width = width * ratio;
    context.canvas.height = height * ratio;
    context.scale(ratio, ratio);
    const pieces = Array.from({ length: width < 640 ? 55 : 90 }, (_, index) => ({
      x: random(0, width),
      y: random(-height * 0.35, -20),
      size: random(5, 12),
      speed: random(140, 360),
      drift: random(-60, 60),
      angle: random(0, Math.PI),
      spin: random(-6, 6),
      color: COLORS[index % COLORS.length],
    }));

    let startedAt: number | undefined;
    let frame = requestAnimationFrame(function draw(now) {
      // Noted only now: React may start an effect twice while developing.
      if (startedAt === undefined) withStorage(() => localStorage.setItem(KEY, "1"), undefined);
      startedAt ??= now;
      const seconds = (now - startedAt) / 1000;
      context.clearRect(0, 0, width, height);
      if (now - startedAt > DURATION_MS) return;
      for (const { x, y, size, speed, drift, angle, spin, color } of pieces) {
        context.save();
        context.translate(x + drift * seconds, y + speed * seconds);
        context.rotate(angle + spin * seconds);
        context.fillStyle = color;
        context.fillRect(-size / 2, -size / 3, size, size * 0.66);
        context.restore();
      }
      frame = requestAnimationFrame(draw);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 z-30 size-full" />;
}
