import React, { useEffect, useRef, useState, useCallback } from 'react';

/**
 * Interactive Bottom Snow Drift & Dual Build-a-Snowman Easter Egg
 * Accumulates falling snow along the bottom viewport edge (Claude-style snow pile).
 * Visitors can sweep or click/tap the bottom snow drift to gather snow and build
 * two distinct animated Snowmen side-by-side — with zero UI pill clutter.
 */
export default function SnowDriftSnowman() {
  const canvasRef = useRef(null);
  const [hasSnowman, setHasSnowman] = useState(false);
  const stateRef = useRef({
    width: 0,
    height: 170,
    dpr: 1,
    binWidth: 5,
    bins: new Float32Array(0),
    maxDriftHeight: 16,
    // Combined progress: 0..100 builds Snowman 1, 100..200 builds Snowman 2
    progress: 0,
    displayProgress: 0,
    flyingClumps: [],
    landingFlakes: [],
    meltFlakes: [],
    sparkles: [],
    speckles: [],
    snowman1X: 92,
    snowman2X: 182,
    bounce1Vel: 0,
    bounce1Offset: 0,
    bounce2Vel: 0,
    bounce2Offset: 0,
    wavePhase: 0,
    lastStage1: 0,
    lastStage2: 0,
    postCompleteTaps: 0,
    lastPointerX: null,
    lastSweepTime: 0,
  });

  const triggerCelebration = useCallback((s, x, y, which = 1) => {
    for (let i = 0; i < 22; i++) {
      const angle = (Math.PI * 2 * i) / 22 + Math.random() * 0.25;
      const speed = Math.random() * 3.1 + 1.3;
      s.sparkles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        radius: Math.random() * 2.4 + 1.1,
        alpha: 1,
        color: i % 3 === 0 ? '#c084fc' : i % 3 === 1 ? '#ffffff' : '#818cf8',
      });
    }
    if (which === 1) s.bounce1Vel = -5.5;
    else s.bounce2Vel = -5.5;
  }, []);

  const gatherSnowAt = useCallback((clientX, amount = 12, clumpCount = 6) => {
    const s = stateRef.current;
    if (!s.width || s.progress >= 200 || (s.progress === 0 && s.displayProgress > 12)) return;

    const buildingSecond = s.progress >= 100;
    const localProg = buildingSecond ? s.progress - 100 : s.progress;
    const targetX = buildingSecond ? s.snowman2X : s.snowman1X;
    const targetY = s.height - 16 - Math.min(localProg, 100) * 0.42;

    const startX = Math.max(20, Math.min(s.width - 20, clientX));
    const binIdx = Math.floor(startX / s.binWidth);

    // Scoop snow smoothly from nearby drift bins
    const radiusBins = 7;
    for (let b = binIdx - radiusBins; b <= binIdx + radiusBins; b++) {
      if (b >= 0 && b < s.bins.length) {
        const distFactor = 1 - Math.abs(b - binIdx) / (radiusBins + 1);
        s.bins[b] = Math.max(2, s.bins[b] - distFactor * 2.5);
      }
    }

    // Launch flying snow clumps toward active snowman spot
    for (let i = 0; i < clumpCount; i++) {
      const sx = startX + (Math.random() - 0.5) * 44;
      const binH =
        s.bins[Math.min(s.bins.length - 1, Math.max(0, Math.floor(sx / s.binWidth)))] || 10;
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
  }, []);

  const meltSnowmenBackToSnow = useCallback((s) => {
    // Spawn fluffy snow shower bursting from both snowmen back into the drift
    const origins = [
      { x: s.snowman1X, topOffset: 48 },
      { x: s.snowman2X, topOffset: 42 },
    ];
    for (const orig of origins) {
      for (let i = 0; i < 24; i++) {
        const angle = -Math.PI * Math.random(); // Upward/sideways arc before falling
        const speed = Math.random() * 2.8 + 1.2;
        s.meltFlakes.push({
          x: orig.x + (Math.random() - 0.5) * 26,
          y: s.height - 16 - Math.random() * orig.topOffset,
          vx: Math.cos(angle) * speed * (Math.random() < 0.5 ? 1.6 : 1),
          vy: Math.sin(angle) * speed - 0.8,
          radius: Math.random() * 3.2 + 2.0,
          alpha: 0.95,
        });
      }
    }

    s.progress = 0;
    s.lastStage1 = 0;
    s.lastStage2 = 0;
    s.postCompleteTaps = 0;
    s.flyingClumps = [];
    setHasSnowman(false);
  }, []);

  const handleSnowStripClick = (e) => {
    const s = stateRef.current;
    if (s.progress >= 200) {
      s.postCompleteTaps += 1;
      if (s.postCompleteTaps >= 3) {
        meltSnowmenBackToSnow(s);
        return;
      }
      // Tap 1 & Tap 2: joyful bounce + sparkle celebration
      triggerCelebration(s, s.snowman1X, s.height - 64, 1);
      triggerCelebration(s, s.snowman2X, s.height - 56, 2);
      return;
    }
    gatherSnowAt(e.clientX, 26, 10);
  };

  const handleSnowStripMove = (e) => {
    const s = stateRef.current;
    if (s.progress >= 200) return;

    const now = performance.now();
    if (now - s.lastSweepTime < 55) return;

    const clientX =
      e.touches && e.touches.length > 0 ? e.touches[0].clientX : e.clientX;
    if (clientX == null) return;

    if (s.lastPointerX !== null && Math.abs(clientX - s.lastPointerX) < 10) return;
    s.lastPointerX = clientX;
    s.lastSweepTime = now;

    gatherSnowAt(clientX, 6.5, 3);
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

      s.snowman1X = s.width < 640 ? 54 : 92;
      s.snowman2X = s.width < 640 ? 124 : 182;

      const numBins = Math.ceil(s.width / s.binWidth) + 2;
      const newBins = new Float32Array(numBins);

      for (let i = 0; i < numBins; i++) {
        if (i < s.bins.length && s.bins[i] > 0) {
          newBins[i] = Math.min(s.maxDriftHeight, s.bins[i]);
        } else {
          const x = i * s.binWidth;
          const wave =
            6.5 +
            Math.sin(x * 0.014) * 2.4 +
            Math.cos(x * 0.038) * 1.2 +
            Math.sin(x * 0.095) * 0.6;
          newBins[i] = Math.max(3, Math.min(s.maxDriftHeight, wave));
        }
      }
      s.bins = newBins;

      // Ambient snowflakes landing on bottom drift
      const flakeCount = Math.min(Math.max(Math.floor(s.width / 32), 18), 42);
      s.landingFlakes = Array.from({ length: flakeCount }, () => ({
        x: Math.random() * s.width,
        y: Math.random() * (s.height - 20),
        radius: Math.random() * 1.5 + 0.9,
        speedY: Math.random() * 0.7 + 0.4,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.5 + 0.3,
      }));

      // Frost grain speckles inside drift
      s.speckles = Array.from({ length: Math.floor(s.width / 10) }, () => ({
        x: Math.random() * s.width,
        offsetY: Math.random() * 5 + 1.5,
        radius: Math.random() * 0.9 + 0.35,
        alpha: Math.random() * 0.3 + 0.1,
      }));
    };

    const drawSnowman = (cx, baseY, prog, bounceY, waveAngle, variant = 1) => {
      if (prog <= 1) return;

      const stage = prog >= 100 ? 4 : prog >= 75 ? 3 : prog >= 50 ? 2 : prog >= 25 ? 1 : 0;
      const sizeScale = variant === 2 ? 0.88 : 1.0;

      ctx.save();
      ctx.translate(cx, baseY + bounceY);
      ctx.scale(sizeScale, sizeScale);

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

      // Stage 1+: Bottom Snowball
      const r1 = 21 * Math.min(1, 0.7 + (prog - 20) * 0.04);
      const y1 = -r1 * 0.78;
      drawBall(0, y1, r1);

      // Stage 2+: Torso, Twig Arms & Buttons
      if (stage >= 2) {
        const r2 = 15.5;
        const y2 = y1 - r1 * 0.85 - r2 * 0.65;

        ctx.save();
        ctx.strokeStyle = '#6b4226';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';

        const leftWave = variant === 2 && stage === 4 ? Math.sin(waveAngle * 1.8 + 1.2) * 5 - 6 : Math.sin(waveAngle) * 3;
        const rightWave = variant === 1 && stage === 4 ? Math.sin(waveAngle * 1.8) * 6 - 7 : Math.sin(waveAngle + 0.8) * 2.5;

        // Left twig arm
        ctx.beginPath();
        ctx.moveTo(-r2 * 0.82, y2 - 1);
        ctx.lineTo(-r2 - 12, y2 - 9 + leftWave);
        ctx.moveTo(-r2 - 8, y2 - 6 + leftWave * 0.7);
        ctx.lineTo(-r2 - 13, y2 - 14 + leftWave);
        ctx.stroke();

        // Right twig arm
        ctx.beginPath();
        ctx.moveTo(r2 * 0.82, y2 - 1);
        ctx.lineTo(r2 + 13, y2 - 8 + rightWave);
        ctx.moveTo(r2 + 8, y2 - 5 + rightWave * 0.6);
        ctx.lineTo(r2 + 14, y2 - 14 + rightWave);
        ctx.stroke();
        ctx.restore();

        drawBall(0, y2, r2);

        // Buttons
        ctx.fillStyle = '#1e1b4b';
        [-4.5, 2, 8.5].forEach((offsetY) => {
          ctx.beginPath();
          ctx.arc(0, y2 + offsetY, 1.8, 0, Math.PI * 2);
          ctx.fill();
        });

        // Stage 3+: Head, Rosy Cheeks, Eyes & Carrot Nose
        if (stage >= 3) {
          const r3 = 11.5;
          const y3 = y2 - r2 * 0.82 - r3 * 0.65;
          drawBall(0, y3, r3);

          // Rosy cheeks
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

          // Eye glints
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(-4.5, y3 - 2.7, 0.55, 0, Math.PI * 2);
          ctx.arc(3.5, y3 - 2.7, 0.55, 0, Math.PI * 2);
          ctx.fill();

          // Carrot Nose (faces slightly toward buddy!)
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          if (variant === 2) {
            ctx.moveTo(0, y3 - 0.5);
            ctx.lineTo(-9.5, y3 + 1.6);
            ctx.lineTo(0, y3 + 2.8);
          } else {
            ctx.moveTo(0, y3 - 0.5);
            ctx.lineTo(9.5, y3 + 1.6);
            ctx.lineTo(0, y3 + 2.8);
          }
          ctx.closePath();
          ctx.fill();

          // Smile dots
          ctx.fillStyle = '#1e1b4b';
          [-3.2, -1.2, 1.2, 3.2].forEach((sx, idx) => {
            const sy = idx === 0 || idx === 3 ? 4.4 : 5.3;
            ctx.beginPath();
            ctx.arc(sx, y3 + sy, 0.9, 0, Math.PI * 2);
            ctx.fill();
          });

          // Stage 4: Scarf & Hat (distinct style for Snowman 1 vs Snowman 2!)
          if (stage >= 4) {
            const neckY = y3 + r3 * 0.72;
            const scarfMain = variant === 2 ? '#6366f1' : '#a855f7';
            const scarfTail = variant === 2 ? '#4f46e5' : '#9333ea';

            // Scarf tail
            ctx.save();
            ctx.fillStyle = scarfTail;
            ctx.beginPath();
            if (variant === 2) {
              ctx.moveTo(-4, neckY);
              ctx.quadraticCurveTo(-13, neckY + 7 + Math.sin(waveAngle * 1.4) * 2, -11, neckY + 16);
              ctx.lineTo(-4.5, neckY + 15);
              ctx.quadraticCurveTo(-6, neckY + 6, 0, neckY + 2);
            } else {
              ctx.moveTo(4, neckY);
              ctx.quadraticCurveTo(13, neckY + 7 + Math.sin(waveAngle * 1.4) * 2, 11, neckY + 16);
              ctx.lineTo(4.5, neckY + 15);
              ctx.quadraticCurveTo(6, neckY + 6, 0, neckY + 2);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            // Scarf wrap
            ctx.fillStyle = scarfMain;
            ctx.beginPath();
            ctx.roundRect(-10.5, neckY - 2.5, 21, 5.2, 2.6);
            ctx.fill();
            ctx.strokeStyle = '#e9d5ff';
            ctx.lineWidth = 0.7;
            ctx.stroke();

            const hatY = y3 - r3 + 2;
            if (variant === 1) {
              // Sleek Top Hat for Snowman 1
              ctx.fillStyle = '#090612';
              ctx.beginPath();
              ctx.roundRect(-13.5, hatY - 2.5, 27, 4, 2);
              ctx.fill();
              ctx.beginPath();
              ctx.roundRect(-9, hatY - 14.5, 18, 12.5, [2.5, 2.5, 0, 0]);
              ctx.fill();
              ctx.fillStyle = '#a855f7';
              ctx.fillRect(-9, hatY - 5.5, 18, 3);
            } else {
              // Cozy Indigo Knit Beanie with White Pom-Pom for Snowman 2
              ctx.fillStyle = '#4f46e5';
              ctx.beginPath();
              ctx.arc(0, hatY - 1, 10.2, Math.PI, 0);
              ctx.closePath();
              ctx.fill();
              // Beanie ribbed cuff
              ctx.fillStyle = '#818cf8';
              ctx.beginPath();
              ctx.roundRect(-11.2, hatY - 3, 22.4, 4.5, 2.2);
              ctx.fill();
              // White fluffy pom-pom
              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.arc(0, hatY - 12.5, 3.6, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      ctx.restore();
    };

    const render = () => {
      s.displayProgress += (s.progress - s.displayProgress) * 0.14;
      s.wavePhase += 0.045;

      // Spring bounce physics for Snowman 1
      if (s.bounce1Offset !== 0 || s.bounce1Vel !== 0) {
        s.bounce1Offset += s.bounce1Vel;
        s.bounce1Vel += 0.48;
        if (s.bounce1Offset > 0) {
          s.bounce1Offset = 0;
          s.bounce1Vel = 0;
        }
      }

      // Spring bounce physics for Snowman 2
      if (s.bounce2Offset !== 0 || s.bounce2Vel !== 0) {
        s.bounce2Offset += s.bounce2Vel;
        s.bounce2Vel += 0.48;
        if (s.bounce2Offset > 0) {
          s.bounce2Offset = 0;
          s.bounce2Vel = 0;
        }
      }

      ctx.clearRect(0, 0, s.width, s.height);

      // 1. Falling snowflakes landing into drift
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
          for (let k = -2; k <= 2; k++) {
            const ni = binIdx + k;
            if (ni >= 0 && ni < s.bins.length) {
              const weight = 1 - Math.abs(k) * 0.3;
              s.bins[ni] = Math.min(s.maxDriftHeight, s.bins[ni] + 0.05 * weight);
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

      for (let i = 1; i < s.bins.length - 1; i++) {
        s.bins[i] = s.bins[i] * 0.96 + ((s.bins[i - 1] + s.bins[i + 1]) * 0.5) * 0.04;
      }

      // 2. Accumulated Snow Drift Ridge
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

        const snowGrad = ctx.createLinearGradient(0, s.height - s.maxDriftHeight, 0, s.height);
        snowGrad.addColorStop(0, '#ffffff');
        snowGrad.addColorStop(0.45, '#f1f5f9');
        snowGrad.addColorStop(1, '#cbd5e1');
        ctx.fillStyle = snowGrad;
        ctx.shadowColor = 'rgba(192, 132, 252, 0.35)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = -2;
        ctx.fill();

        ctx.lineWidth = 1.2;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.stroke();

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

      // 3. Draw Snowman 1 (progress 0..100) and Snowman 2 (progress 100..200)
      const bin1 = Math.min(s.bins.length - 1, Math.max(0, Math.floor(s.snowman1X / s.binWidth)));
      const base1Y = s.height - Math.max(5, (s.bins[bin1] || 7) * 0.72);
      const prog1 = Math.min(100, s.displayProgress);
      drawSnowman(s.snowman1X, base1Y, prog1, s.bounce1Offset, s.wavePhase, 1);

      const bin2 = Math.min(s.bins.length - 1, Math.max(0, Math.floor(s.snowman2X / s.binWidth)));
      const base2Y = s.height - Math.max(5, (s.bins[bin2] || 7) * 0.72);
      const prog2 = Math.max(0, Math.min(100, s.displayProgress - 100));
      drawSnowman(s.snowman2X, base2Y, prog2, s.bounce2Offset, s.wavePhase, 2);

      // 4. Flying Snow Clumps
      for (let i = s.flyingClumps.length - 1; i >= 0; i--) {
        const c = s.flyingClumps[i];
        c.t += c.speed;

        if (c.t >= 1) {
          s.progress = Math.min(200, s.progress + c.value);

          const p1 = Math.min(100, s.progress);
          const stage1 = p1 >= 100 ? 4 : p1 >= 75 ? 3 : p1 >= 50 ? 2 : p1 >= 25 ? 1 : 0;
          if (stage1 > s.lastStage1) {
            s.lastStage1 = stage1;
            s.bounce1Vel = -4.2;
            if (stage1 === 1) setHasSnowman(true);
            if (stage1 === 4) {
              triggerCelebration(s, s.snowman1X, base1Y - 46, 1);
            }
          }

          const p2 = Math.max(0, s.progress - 100);
          const stage2 = p2 >= 100 ? 4 : p2 >= 75 ? 3 : p2 >= 50 ? 2 : p2 >= 25 ? 1 : 0;
          if (stage2 > s.lastStage2) {
            s.lastStage2 = stage2;
            s.bounce2Vel = -4.2;
            if (stage2 === 4) {
              triggerCelebration(s, s.snowman2X, base2Y - 42, 2);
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

      // 5. Melt Flakes returning from Snowmen back into Bottom Drift
      for (let i = s.meltFlakes.length - 1; i >= 0; i--) {
        const mf = s.meltFlakes[i];
        mf.x += mf.vx;
        mf.y += mf.vy;
        mf.vy += 0.14;

        const bIdx = Math.min(s.bins.length - 1, Math.max(0, Math.floor(mf.x / s.binWidth)));
        const surfY = s.height - (s.bins[bIdx] || 10);

        if (mf.y >= surfY) {
          for (let k = -3; k <= 3; k++) {
            const ni = bIdx + k;
            if (ni >= 0 && ni < s.bins.length) {
              const weight = 1 - Math.abs(k) * 0.22;
              s.bins[ni] = Math.min(s.maxDriftHeight, s.bins[ni] + 0.45 * weight);
            }
          }
          s.meltFlakes.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(mf.x, mf.y, mf.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = mf.alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 6. Celebration Sparkles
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
      {/* Canvas Layer for Accumulated Drift & 2 Snowmen */}
      <canvas ref={canvasRef} className="w-full h-full block" aria-hidden="true" />

      {/* Clean Interactive Bottom Snow Strip (Sweep or Click to Build 2 Snowmen) */}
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
        aria-label="Gather fallen snow to build two snowmen"
        className="absolute bottom-0 inset-x-0 h-9 pointer-events-auto cursor-pointer"
      />

      {/* Interactive Hit Area Over Built Snowmen */}
      {hasSnowman && (
        <div
          onClick={handleSnowStripClick}
          className="absolute bottom-2 left-4 sm:left-10 w-44 sm:w-52 h-28 pointer-events-auto cursor-pointer"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
