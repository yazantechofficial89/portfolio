import React, { useEffect, useRef } from 'react';

/**
 * Full-Viewport 2D Winter Snowfall & Aurora Canvas Engine
 * Renders multi-depth snowflakes, 6-point ice crystals, arctic night stars,
 * and drifting Aurora Borealis clouds while respecting prefers-reduced-motion.
 */
export default function Snowfall({ enabled = true }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = null;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isReducedMotion = motionQuery.matches;

    const mouse = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
    };

    const handleMouseMove = (e) => {
      mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.targetY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const handleTouchMove = (e) => {
      if (e.touches && e.touches.length > 0) {
        mouse.targetX = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
        mouse.targetY = (e.touches[0].clientY / window.innerHeight) * 2 - 1;
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    let auroraClouds = [];
    let nightStars = [];
    let distantFlakes = [];
    let midFlakes = [];
    let crystalFlakes = [];

    const snowColors = ['#ffffff', '#f0f9ff', '#e0f2fe', '#bae6fd', '#cffafe'];

    const initScene = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);

      const area = width * height;
      const countStars = Math.min(Math.max(Math.floor(area / 18000), 40), 95);
      const countDistant = Math.min(Math.max(Math.floor(area / 9500), 75), 180);
      const countMid = Math.min(Math.max(Math.floor(area / 18000), 40), 95);
      const countCrystal = Math.min(Math.max(Math.floor(area / 65000), 10), 24);

      // Subtle Arctic Night Stars
      nightStars = Array.from({ length: countStars }, () => ({
        x: Math.random() * width,
        y: Math.random() * height * 0.72,
        radius: Math.random() * 0.9 + 0.35,
        baseAlpha: Math.random() * 0.4 + 0.15,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.02 + 0.008,
      }));

      // Layer 0: Distant fine snow mist
      distantFlakes = Array.from({ length: countDistant }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.1 + 0.6,
        speedY: Math.random() * 0.45 + 0.25,
        speedX: Math.random() * 0.25 - 0.12,
        swayAmp: Math.random() * 0.35 + 0.15,
        swayFreq: Math.random() * 0.015 + 0.006,
        phase: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.45 + 0.25,
        color: snowColors[Math.floor(Math.random() * 3)],
      }));

      // Layer 1: Mid-ground glowing snow globes
      midFlakes = Array.from({ length: countMid }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.6 + 1.4,
        speedY: Math.random() * 0.85 + 0.55,
        speedX: Math.random() * 0.35 - 0.15,
        swayAmp: Math.random() * 0.65 + 0.25,
        swayFreq: Math.random() * 0.02 + 0.008,
        phase: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.5 + 0.4,
        color: snowColors[Math.floor(Math.random() * snowColors.length)],
      }));

      // Layer 2: Foreground 6-point crystalline snowflakes
      crystalFlakes = Array.from({ length: countCrystal }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2.2 + 3.0,
        speedY: Math.random() * 1.15 + 0.75,
        speedX: Math.random() * 0.4 - 0.15,
        swayAmp: Math.random() * 0.9 + 0.4,
        swayFreq: Math.random() * 0.018 + 0.008,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.015,
        alpha: Math.random() * 0.35 + 0.45,
        color: Math.random() < 0.7 ? '#ffffff' : '#bae6fd',
      }));

      // Aurora Borealis Ambient Clouds
      auroraClouds = [
        {
          x: width * 0.22,
          y: height * 0.22,
          radius: Math.min(width, height) * 0.48,
          color: 'rgba(56, 189, 248, 0.045)', // Glacier Sky
          driftX: 0.018,
          driftY: 0.008,
        },
        {
          x: width * 0.78,
          y: height * 0.32,
          radius: Math.min(width, height) * 0.42,
          color: 'rgba(45, 212, 191, 0.035)', // Aurora Teal
          driftX: -0.014,
          driftY: 0.01,
        },
        {
          x: width * 0.5,
          y: height * 0.82,
          radius: Math.min(width, height) * 0.4,
          color: 'rgba(129, 140, 248, 0.03)', // Frost Indigo
          driftX: 0.01,
          driftY: -0.008,
        },
      ];
    };

    const drawCrystal = (cx, cy, r, rotation, color, alpha) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotation);
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;
      ctx.lineCap = 'round';

      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r);
        // Tiny crystalline branches
        ctx.moveTo(0, -r * 0.55);
        ctx.lineTo(-r * 0.24, -r * 0.75);
        ctx.moveTo(0, -r * 0.55);
        ctx.lineTo(r * 0.24, -r * 0.75);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawFrame = (animate) => {
      if (animate) {
        mouse.x += (mouse.targetX - mouse.x) * 0.045;
        mouse.y += (mouse.targetY - mouse.y) * 0.045;
      }

      ctx.clearRect(0, 0, width, height);

      // 1. Aurora Borealis Glows
      for (let i = 0; i < auroraClouds.length; i++) {
        const cloud = auroraClouds[i];
        if (animate) {
          cloud.x += cloud.driftX;
          cloud.y += cloud.driftY;
          if (cloud.x < -cloud.radius) cloud.x = width + cloud.radius;
          if (cloud.x > width + cloud.radius) cloud.x = -cloud.radius;
          if (cloud.y < -cloud.radius) cloud.y = height + cloud.radius;
          if (cloud.y > height + cloud.radius) cloud.y = -cloud.radius;
        }

        const cx = cloud.x + mouse.x * 12;
        const cy = cloud.y + mouse.y * 10;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, cloud.radius);
        grad.addColorStop(0, cloud.color);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, cloud.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Subtle Arctic Night Stars
      for (let i = 0; i < nightStars.length; i++) {
        const s = nightStars[i];
        if (animate) s.phase += s.speed;
        const alpha = animate
          ? Math.max(0.08, s.baseAlpha + Math.sin(s.phase) * 0.18)
          : s.baseAlpha;
        ctx.beginPath();
        ctx.arc(s.x + mouse.x * 4, s.y + mouse.y * 4, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#e0f2fe';
        ctx.globalAlpha = alpha;
        ctx.fill();
      }

      // If snowfall animation is disabled by user, stop after drawing calm night sky + aurora
      if (!enabled) {
        ctx.globalAlpha = 1;
        return;
      }

      // 3. Distant Snow Mist
      const windParallax0 = mouse.x * 8;
      for (let i = 0; i < distantFlakes.length; i++) {
        const f = distantFlakes[i];
        if (animate) {
          f.phase += f.swayFreq;
          f.y += f.speedY;
          f.x += f.speedX + Math.sin(f.phase) * f.swayAmp + mouse.x * 0.15;
          if (f.y > height + 6) {
            f.y = -6;
            f.x = Math.random() * width;
          }
          if (f.x > width + 6) f.x = -6;
          if (f.x < -6) f.x = width + 6;
        }

        ctx.beginPath();
        ctx.arc(f.x + windParallax0, f.y, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = f.color;
        ctx.globalAlpha = f.alpha;
        ctx.fill();
      }

      // 4. Mid-Ground Glowing Snowflakes
      const windParallax1 = mouse.x * 16;
      for (let i = 0; i < midFlakes.length; i++) {
        const f = midFlakes[i];
        if (animate) {
          f.phase += f.swayFreq;
          f.y += f.speedY;
          f.x += f.speedX + Math.sin(f.phase) * f.swayAmp + mouse.x * 0.35;
          if (f.y > height + 10) {
            f.y = -10;
            f.x = Math.random() * width;
          }
          if (f.x > width + 10) f.x = -10;
          if (f.x < -10) f.x = width + 10;
        }

        const fx = f.x + windParallax1;
        const grad = ctx.createRadialGradient(fx, f.y, 0, fx, f.y, f.radius * 2.1);
        grad.addColorStop(0, f.color);
        grad.addColorStop(0.55, 'rgba(186, 230, 253, 0.35)');
        grad.addColorStop(1, 'transparent');

        ctx.beginPath();
        ctx.arc(fx, f.y, f.radius * 2.1, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.globalAlpha = f.alpha;
        ctx.fill();
      }

      // 5. Foreground 6-Point Crystal Snowflakes
      const windParallax2 = mouse.x * 26;
      for (let i = 0; i < crystalFlakes.length; i++) {
        const f = crystalFlakes[i];
        if (animate) {
          f.phase += f.swayFreq;
          f.y += f.speedY;
          f.x += f.speedX + Math.sin(f.phase) * f.swayAmp + mouse.x * 0.55;
          f.rotation += f.rotSpeed;
          if (f.y > height + 14) {
            f.y = -14;
            f.x = Math.random() * width;
          }
          if (f.x > width + 14) f.x = -14;
          if (f.x < -14) f.x = width + 14;
        }

        drawCrystal(f.x + windParallax2, f.y, f.radius, f.rotation, f.color, f.alpha);
      }

      ctx.globalAlpha = 1;
    };

    const renderLoop = () => {
      drawFrame(true);
      animationFrameId = requestAnimationFrame(renderLoop);
    };

    const startOrRenderStatic = () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      if (!enabled || isReducedMotion) {
        drawFrame(false);
      } else {
        renderLoop();
      }
    };

    initScene();
    startOrRenderStatic();

    const handleResize = () => {
      initScene();
      if (!enabled || isReducedMotion) {
        drawFrame(false);
      }
    };

    const handleMotionChange = (e) => {
      isReducedMotion = e.matches;
      startOrRenderStatic();
    };

    window.addEventListener('resize', handleResize);
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      motionQuery.removeEventListener('change', handleMotionChange);
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [enabled]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-90"
      aria-hidden="true"
    />
  );
}
