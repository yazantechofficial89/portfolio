import React, { useEffect, useRef, useState, useCallback } from 'react';
import { RotateCcw, Snowflake } from 'lucide-react';

/**
 * Interactive Bottom Snow Drift & Build-a-Snowman Easter Egg
 * Accumulates falling snow along the bottom viewport edge (Claude-style snow pile).
 * Visitors can sweep their cursor/finger across the drift or click/tap to gather snow
 * and progressively build an animated Midnight-Violet-scarved Snowman!
 */
export default function SnowDriftSnowman() {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    width: 0,
    height: 170,
    dpr: 1,
    binWidth: 5,
    bins: new Float32Array(0),
    maxDriftHeight: 38,
    progress: 0, // 0 to 100
    displayProgress: 0,
    flyingClumps: [],
    landingFlakes: [],
    sparkles: [],
    speckles: [],
    snowmanX: 90,
    bounceVelocity: 0,
    bounceOffset: 0,
    wavePhase: 0,
    lastStage: 0,
    lastPointerX: null,
    lastSweepTime: 0,
  });

  const [progressUI, setProgressUI] = useState(0);
  const [hintDismissed, setHintDismissed] = useState(false);
  const [snowmanGreeting, setSnowmanGreeting] = useState(false);

  const triggerCelebration = useCallback((s, x, y) => {
    for (let i = 0; i < 24; i++) {
      const angle = (Math.PI * 2 * i) / 24 + Math.random() * 0.25;
      const speed = Math.random() * 3.2 + 1.4;
      s.sparkles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        radius: Math.random() * 2.5 + 1.2,
        alpha: 1,
        color: i % 3 === 0 ? '#c084fc' : i % 3 === 1 ? '#ffffff' : '#818cf8',
      });
    }
    s.bounceVelocity = -5.5;
  }, []);

  const gatherSnowAt = useCallback(
    (clientX, amount = 12, clumpCount = 6) => {
      const s = stateRef.current;
      if (!s.width || s.progress >= 100) return;

      const targetX = s.snowmanX;
      const targetY = s.height - 16 - Math.min(s.progress, 100) * 0.42;
      const startX = Math.max(20, Math.min(s.width - 20, clientX));
      const binIdx = Math.floor(startX / s.binWidth);

      // Scoop snow from nearby bins smoothly
      const radiusBins = 7;
      for (let b = binIdx - radiusBins; b <= binIdx + radiusBins; b++) {
        if (b >= 0 && b < s.bins.length) {
          const distFactor = 1 - Math.abs(b - binIdx) / (radiusBins + 1);
          s.bins[b] = Math.max(3, s.bins[b] - distFactor * 4.5);
        }
      }

      // Launch flying snow clumps toward snowman mound
      for (let i = 0; i < clumpCount; i++) {
        const sx = startX + (Math.random() - 0.5) * 44;
        const binH = s.bins[Math.min(s.bins.length - 1, Math.max(0, Math.floor(sx / s.binWidth)))] || 10;
        const sy = s.height - binH * 0.7;
        s.flyingClumps.push({
          x: sx,
          y: sy,
          startX: sx,
          startY: sy,
          targetX: targetX + (Math.random() - 0.5) * 16,
          targetY: targetY + (Math.random() - 0.5) * 12,
          t: 0,
          speed: 0.045 + Math.random() * 0.025,
          arcHeight: 28 + Math.random() * 26,
          radius: Math.random() * 3 + 2.5,
          value: amount / clumpCount,
        });
      }
    },
    []
  );

  const handleSnowStripClick = (e) => {
    const s = stateRef.current;
    if (s.progress >= 100) {
      // Bounce & wave if snowman is already complete
      s.bounceVelocity = -5.2;
      triggerCelebration(s, s.snowmanX, s.height - 64);
      setSnowmanGreeting(true);
      setTimeout(() => setSnowmanGreeting(false), 2600);
      return;
    }
    setHintDismissed(true);
    gatherSnowAt(e.clientX, 26, 10);
  };

  const handleSnowStripMove = (e) => {
    const s = stateRef.current;
    if (s.progress >= 100) return;

    const now = performance.now();
    if (now - s.lastSweepTime < 55) return;

    const clientX = e.touches && e.touches.length > 0 ? e.touches[0].clientX : e.clientX;
    if (clientX == null) return;

    if (s.lastPointerX !== null && Math.abs(clientX - s.lastPointerX) < 10) return;
    s.lastPointerX = clientX;
    s.lastSweepTime = now;

    setHintDismissed(true);
    gatherSnowAt(clientX, 6.5, 3);
  };

  const handleResetSnowman = (e) => {
    e.stopPropagation();
    const s = stateRef.current;
    s.progress = 0;
    s.displayProgress = 0;
    s.lastStage = 0;
    s.flyingClumps = [];
    s.sparkles = [];
    setProgressUI(0);
    setSnowmanGreeting(false);

    // Replenish fresh natural snow drift
    for (let i = 0; i < s.bins.length; i++) {
      const x = i * s.binWidth;
      const baseWave =
        11 +
        Math.sin(x * 0.015) * 4.5 +
        Math.cos(x * 0.042) * 2.5 +
        Math.sin(x * 0.11) * 1.2;
      s.bins[i] = Math.max(6, baseWave);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const s = stateRef.current;
    let animationFrameId = null;

    const initDrift = () => {
      s.dpr = Math.min(window.devicePixelRatio || 1, 2);
      s.width = window.innerWidth;
      s.height = 170;

      canvas.width = s.width * s.dpr;
      canvas.height = s.height * s.dpr;
      canvas.style.width = `${s.width}px`;
      canvas.style.height = `${s.height}px`;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(s.dpr, s.dpr);

      s.snowmanX = s.width < 640 ? 64 : 96;
      const numBins = Math.ceil(s.width / s.binWidth) + 2;
      const newBins = new Float32Array(numBins);

      for (let i = 0; i < numBins; i++) {
        if (i < s.bins.length && s.bins[i] > 0) {
          newBins[i] = s.bins[i];
        } else {
          const x = i * s.binWidth;
          // Natural multi-octave snow ridge starting state
          const wave =
            11 +
            Math.sin(x * 0.014) * 4.8 +
            Math.cos(x * 0.038) * 2.6 +
            Math.sin(x * 0.095) * 1.3;
          newBins[i] = Math.max(5, wave);
        }
      }
      s.bins = newBins;

      // Ambient snowflakes falling into the bottom drift
      const flakeCount = Math.min(Math.max(Math.floor(s.width / 22), 24), 65);
      s.landingFlakes = Array.from({ length: flakeCount }, () => ({
        x: Math.random() * s.width,
        y: Math.random() * (s.height - 20),
        radius: Math.random() * 1.6 + 1.0,
        speedY: Math.random() * 0.75 + 0.45,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.55 + 0.35,
      }));

      // Decorative frost grain speckles for textured snow look
      s.speckles = Array.from({ length: Math.floor(s.width / 8) }, () => ({
        x: Math.random() * s.width,
        offsetY: Math.random() * 10 + 2,
        radius: Math.random() * 1.1 + 0.4,
        alpha: Math.random() * 0.35 + 0.12,
      }));
    };

    const drawSnowman = (cx, baseY, prog, bounceY, waveAngle) => {
      if (prog <= 1) return;

      const stage = prog >= 100 ? 4 : prog >= 75 ? 3 : prog >= 50 ? 2 : prog >= 25 ? 1 : 0;

      ctx.save();
      ctx.translate(cx, baseY + bounceY);

      // Soft snowy mound / pedestal
      if (stage === 0) {
        const moundRadius = 10 + (prog / 25) * 14;
        const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, moundRadius);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(1, '#cbd5e1');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 2, moundRadius * 1.35, moundRadius * 0.55, 0, Math.PI, 0);
        ctx.fill();
        ctx.restore();
        return;
      }

      // Stage 1+: Bottom Snowball
      const r1 = 21 * Math.min(1, 0.7 + (prog - 20) * 0.04);
      const y1 = -r1 * 0.78;
      const drawBall = (bx, by, br) => {
        ctx.save();
        ctx.shadowColor = 'rgba(168, 85, 247, 0.25)';
        ctx.shadowBlur = 12;
        const g = ctx.createRadialGradient(-br * 0.3, by - br * 0.35, br * 0.1, bx, by, br);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.68, '#f1f5f9');
        g.addColorStop(1, '#cbd5e1');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      drawBall(0, y1, r1);

      // Stage 2+: Middle Torso Snowball + Buttons
      if (stage >= 2) {
        const r2 = 15.5;
        const y2 = y1 - r1 * 0.85 - r2 * 0.65;

        // Twig Arms (waving if stage 4!)
        ctx.save();
        ctx.strokeStyle = '#6b4226';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        // Left twig arm
        ctx.beginPath();
        ctx.moveTo(-r2 * 0.82, y2 - 1);
        ctx.lineTo(-r2 - 12, y2 - 9 + Math.sin(waveAngle) * 3);
        ctx.moveTo(-r2 - 8, y2 - 6 + Math.sin(waveAngle) * 2);
        ctx.lineTo(-r2 - 13, y2 - 14 + Math.sin(waveAngle) * 3);
        ctx.stroke();

        // Right twig arm (cheerful wave when complete!)
        const rightLift = stage === 4 ? Math.sin(waveAngle * 1.8) * 6 - 7 : 0;
        ctx.beginPath();
        ctx.moveTo(r2 * 0.82, y2 - 1);
        ctx.lineTo(r2 + 13, y2 - 8 + rightLift);
        ctx.moveTo(r2 + 8, y2 - 5 + rightLift * 0.6);
        ctx.lineTo(r2 + 14, y2 - 14 + rightLift);
        ctx.stroke();
        ctx.restore();

        drawBall(0, y2, r2);

        // Obsidian / Coal Buttons
        ctx.fillStyle = '#1e1b4b';
        [-4.5, 2, 8.5].forEach((offsetY) => {
          ctx.beginPath();
          ctx.arc(0, y2 + offsetY, 1.8, 0, Math.PI * 2);
          ctx.fill();
        });

        // Stage 3+: Head + Face (Eyes + Carrot Nose)
        if (stage >= 3) {
          const r3 = 11.5;
          const y3 = y2 - r2 * 0.82 - r3 * 0.65;
          drawBall(0, y3, r3);

          // Rosy winter cheeks
          ctx.fillStyle = 'rgba(244, 114, 182, 0.35)';
          ctx.beginPath();
          ctx.arc(-5.5, y3 + 1.5, 2.1, 0, Math.PI * 2);
          ctx.arc(5.5, y3 + 1.5, 2.1, 0, Math.PI * 2);
          ctx.fill();

          // Coal eyes
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(-4, y3 - 2.2, 1.6, 0, Math.PI * 2);
          ctx.arc(4, y3 - 2.2, 1.6, 0, Math.PI * 2);
          ctx.fill();

          // Tiny white eye glint
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(-4.5, y3 - 2.7, 0.55, 0, Math.PI * 2);
          ctx.arc(3.5, y3 - 2.7, 0.55, 0, Math.PI * 2);
          ctx.fill();

          // Orange Carrot Nose
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.moveTo(0, y3 - 0.5);
          ctx.lineTo(9.5, y3 + 1.6);
          ctx.lineTo(0, y3 + 2.8);
          ctx.closePath();
          ctx.fill();

          // Cute Smile Dots
          ctx.fillStyle = '#1e1b4b';
          [-3.2, -1.2, 1.2, 3.2].forEach((sx, idx) => {
            const sy = idx === 0 || idx === 3 ? 4.4 : 5.3;
            ctx.beginPath();
            ctx.arc(sx, y3 + sy, 0.9, 0, Math.PI * 2);
            ctx.fill();
          });

          // Stage 4: Festive Midnight Violet Scarf & Top Hat!
          if (stage >= 4) {
            const neckY = y3 + r3 * 0.72;

            // Fluttering scarf tail
            ctx.save();
            ctx.fillStyle = '#9333ea';
            ctx.beginPath();
            ctx.moveTo(4, neckY);
            ctx.quadraticCurveTo(13, neckY + 7 + Math.sin(waveAngle * 1.4) * 2, 11, neckY + 16);
            ctx.lineTo(4.5, neckY + 15);
            ctx.quadraticCurveTo(6, neckY + 6, 0, neckY + 2);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            // Scarf collar wrap
            ctx.fillStyle = '#a855f7';
            ctx.beginPath();
            ctx.roundRect(-10.5, neckY - 2.5, 21, 5.2, 2.6);
            ctx.fill();
            ctx.strokeStyle = '#e9d5ff';
            ctx.lineWidth = 0.7;
            ctx.stroke();

            // Sleek Top Hat
            const hatY = y3 - r3 + 2;
            // Hat brim
            ctx.fillStyle = '#090612';
            ctx.beginPath();
            ctx.roundRect(-13.5, hatY - 2.5, 27, 4, 2);
            ctx.fill();
            // Hat crown
            ctx.beginPath();
            ctx.roundRect(-9, hatY - 14.5, 18, 12.5, [2.5, 2.5, 0, 0]);
            ctx.fill();
            // Violet ribbon band on hat
            ctx.fillStyle = '#a855f7';
            ctx.fillRect(-9, hatY - 5.5, 18, 3);
          }
        }
      }

      ctx.restore();
    };

    const render = () => {
      // Smooth UI progress lerp
      s.displayProgress += (s.progress - s.displayProgress) * 0.14;
      s.wavePhase += 0.045;

      // Spring bounce physics
      if (s.bounceOffset !== 0 || s.bounceVelocity !== 0) {
        s.bounceOffset += s.bounceVelocity;
        s.bounceVelocity += 0.48;
        if (s.bounceOffset > 0) {
          s.bounceOffset = 0;
          s.bounceVelocity = 0;
        }
      }

      ctx.clearRect(0, 0, s.width, s.height);

      // 1. Update & draw ambient flakes landing on the snow drift
      for (let i = 0; i < s.landingFlakes.length; i++) {
        const f = s.landingFlakes[i];
        f.swayPhase += 0.03;
        f.y += f.speedY;
        f.x += Math.sin(f.swayPhase) * 0.35;

        if (f.x < 0) f.x = s.width;
        if (f.x > s.width) f.x = 0;

        const binIdx = Math.min(s.bins.length - 1, Math.max(0, Math.floor(f.x / s.binWidth)));
        const surfaceY = s.height - s.bins[binIdx];

        if (f.y >= surfaceY) {
          // Deposit snow smoothly onto bin & neighbors
          for (let k = -2; k <= 2; k++) {
            const ni = binIdx + k;
            if (ni >= 0 && ni < s.bins.length) {
              const weight = 1 - Math.abs(k) * 0.3;
              s.bins[ni] = Math.min(s.maxDriftHeight, s.bins[ni] + 0.18 * weight);
            }
          }
          f.y = -4;
          f.x = Math.random() * s.width;
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = f.alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Subtle smoothing pass so the snow drift looks organic & curved
      for (let i = 1; i < s.bins.length - 1; i++) {
        s.bins[i] = s.bins[i] * 0.96 + ((s.bins[i - 1] + s.bins[i + 1]) * 0.5) * 0.04;
      }

      // 2. Draw Claude-style Bottom Accumulated Snow Drift
      if (s.bins.length > 2) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, s.height);
        ctx.lineTo(0, s.height - s.bins[0]);

        for (let i = 0; i < s.bins.length - 1; i++) {
          const x0 = i * s.binWidth;
          const y0 = s.height - s.bins[i];
          const x1 = (i + 1) * s.binWidth;
          const y1 = s.height - s.bins[i + 1];
          const xc = (x0 + x1) * 0.5;
          const yc = (y0 + y1) * 0.5;
          ctx.quadraticCurveTo(x0, y0, xc, yc);
        }

        ctx.lineTo(s.width, s.height);
        ctx.closePath();

        // Crisp frosted snow gradient
        const snowGrad = ctx.createLinearGradient(0, s.height - s.maxDriftHeight, 0, s.height);
        snowGrad.addColorStop(0, '#ffffff');
        snowGrad.addColorStop(0.45, '#f1f5f9');
        snowGrad.addColorStop(1, '#cbd5e1');
        ctx.fillStyle = snowGrad;
        ctx.shadowColor = 'rgba(192, 132, 252, 0.35)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = -2;
        ctx.fill();

        // Soft frost top rim highlight
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.stroke();

        // Clip snow texture speckles inside drift
        ctx.clip();
        for (let i = 0; i < s.speckles.length; i++) {
          const sp = s.speckles[i];
          const bIdx = Math.min(s.bins.length - 1, Math.max(0, Math.floor(sp.x / s.binWidth)));
          const sy = s.height - s.bins[bIdx] + sp.offsetY;
          if (sy < s.height) {
            ctx.beginPath();
            ctx.arc(sp.x, sy, sp.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(148, 163, 184, ${sp.alpha})`;
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // 3. Draw the Progressive Snowman on the snow drift
      const snowmanBin = Math.min(s.bins.length - 1, Math.max(0, Math.floor(s.snowmanX / s.binWidth)));
      const snowmanBaseY = s.height - Math.max(8, (s.bins[snowmanBin] || 12) * 0.72);
      drawSnowman(s.snowmanX, snowmanBaseY, s.displayProgress, s.bounceOffset, s.wavePhase);

      // 4. Update & Draw Flying Snow Clumps gathered toward Snowman
      for (let i = s.flyingClumps.length - 1; i >= 0; i--) {
        const c = s.flyingClumps[i];
        c.t += c.speed;

        if (c.t >= 1) {
          s.progress = Math.min(100, s.progress + c.value);
          const rounded = Math.round(s.progress);
          setProgressUI((prev) => (prev !== rounded ? rounded : prev));

          const newStage =
            s.progress >= 100 ? 4 : s.progress >= 75 ? 3 : s.progress >= 50 ? 2 : s.progress >= 25 ? 1 : 0;
          if (newStage > s.lastStage) {
            s.lastStage = newStage;
            s.bounceVelocity = -4.2;
            if (newStage === 4) {
              triggerCelebration(s, s.snowmanX, snowmanBaseY - 46);
            }
          }

          s.flyingClumps.splice(i, 1);
          continue;
        }

        const ease = 1 - Math.pow(1 - c.t, 2);
        const cx = c.startX + (c.targetX - c.startX) * ease;
        const arc = Math.sin(c.t * Math.PI) * c.arcHeight;
        const cy = c.startY + (c.targetY - c.startY) * ease - arc;

        ctx.beginPath();
        ctx.arc(cx, cy, c.radius * (1 - c.t * 0.25), 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(192, 132, 252, 0.5)';
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // 5. Celebration Frost Sparkles
      for (let i = s.sparkles.length - 1; i >= 0; i--) {
        const sp = s.sparkles[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.08;
        sp.alpha -= 0.022;
        if (sp.alpha <= 0) {
          s.sparkles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.radius, 0, Math.PI * 2);
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = sp.alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      animationFrameId = requestAnimationFrame(render);
    };

    initDrift();
    animationFrameId = requestAnimationFrame(render);

    window.addEventListener('resize', initDrift);
    return () => {
      window.removeEventListener('resize', initDrift);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [triggerCelebration]);

  return (
    <div className="fixed bottom-0 inset-x-0 h-[170px] z-30 pointer-events-none select-none">
      {/* Canvas Layer for Accumulated Drift & Snowman */}
      <canvas ref={canvasRef} className="w-full h-full block" aria-hidden="true" />

      {/* Interactive Bottom Snow Strip (Sweep or Click to Gather Snow) */}
      <div
        role="button"
        tabIndex={0}
        onClick={handleSnowStripClick}
        onMouseMove={handleSnowStripMove}
        onTouchMove={handleSnowStripMove}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleSnowStripClick({ clientX: window.innerWidth * 0.5 });
          }
        }}
        aria-label={
          progressUI >= 100
            ? 'Snowman complete! Click to wave hello'
            : `Gather fallen snow to build a snowman (${progressUI}% complete)`
        }
        className="absolute bottom-0 inset-x-0 h-11 pointer-events-auto cursor-pointer group"
      />

      {/* Interactive Snowman Click Area once built */}
      {progressUI >= 25 && (
        <div
          onClick={handleSnowStripClick}
          className="absolute bottom-2 left-4 sm:left-12 w-24 h-28 pointer-events-auto cursor-pointer"
          title={progressUI >= 100 ? 'Click Snowman to wave!' : 'Keep gathering snow!'}
        />
      )}

      {/* Subtle Frosted Progress / Hint / Rebuild Pill (Right of Snowman, clear of WhatsApp button) */}
      <div className="absolute bottom-10 left-28 sm:left-36 flex items-center gap-2 pointer-events-auto">
        {progressUI > 0 && progressUI < 100 && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0c0818]/90 border border-purple-300/35 text-[11px] font-mono text-purple-100 backdrop-blur-md shadow-lg">
            <span>⛄</span>
            <span>{progressUI}%</span>
          </div>
        )}

        {progressUI === 0 && !hintDismissed && (
          <button
            type="button"
            onClick={() => {
              setHintDismissed(true);
              gatherSnowAt(window.innerWidth * 0.35, 30, 12);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0c0818]/85 hover:bg-[#140d29] border border-purple-300/30 hover:border-purple-300/60 text-[11px] font-mono text-purple-100 backdrop-blur-md shadow-lg transition-all cursor-pointer opacity-85 hover:opacity-100 -ml-24 sm:-ml-28"
            title="Swipe or click the snow pile below to build a Snowman!"
          >
            <Snowflake className="w-3 h-3 text-purple-300" />
            <span>Gather snow &rarr; ⛄</span>
          </button>
        )}

        {progressUI >= 100 && (
          <div className="inline-flex items-center gap-1.5">
            {snowmanGreeting && (
              <span className="px-2.5 py-1 rounded-full bg-[#0c0818]/95 border border-purple-300/40 text-[11px] font-mono text-purple-100 backdrop-blur-md shadow-lg animate-bounce">
                ⛄ Happy Holidays!
              </span>
            )}
            <button
              type="button"
              onClick={handleResetSnowman}
              title="Melt & Rebuild Snowman"
              aria-label="Melt and rebuild snowman"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0c0818]/80 hover:bg-[#140d29] border border-purple-300/25 hover:border-purple-300/60 text-[10px] font-mono text-purple-200 hover:text-white backdrop-blur-md shadow-md transition-all cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Rebuild</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
