import React, { useEffect, useRef } from 'react';

/**
 * Dynamic Space, Storm & Occasional Winter Background Canvas
 * Cycles smoothly through:
 *  1. Deep Space & Shooting Stars (twinkling starfield + nebula + glowing meteors)
 *  2. Gathering Storm Clouds, Lightning Bolts & Rain (clouds converge, flash, and rain down)
 *  3. Brief Serene Winter Snowfall (occasional gentle snow drift across the cosmos)
 * Respects `prefers-reduced-motion: reduce` by rendering a calm static starfield.
 */
export default function SpaceAtmosphere() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let animationFrameId = null;

    // Entities
    let stars = [];
    let shootingStars = [];
    let cloudClusters = [];
    let raindrops = [];
    let rainSplashes = [];
    let snowflakes = [];
    let fogBanks = [];
    let lightningBolts = [];
    let skyFlashAlpha = 0;

    // Cycle timing (300 seconds total: 4+ minutes continuous heavy rain + lightning, plus Space & brief Winter)
    const CYCLE_DURATION = 300;
    let startTime = performance.now();
    let lastFrameTime = startTime;
    let nextMeteorAt = 1.2;
    let nextLightningElapsed = 1.8;

    const rand = (min, max) => Math.random() * (max - min) + min;
    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const smoothstep = (edge0, edge1, x) => {
      const t = clamp01((x - edge0) / (edge1 - edge0));
      return t * t * (3 - 2 * t);
    };

    const createLightningBolt = (startX, startY) => {
      const segments = [];
      let cx = startX;
      let cy = startY;
      const targetY = Math.min(height * 0.72, startY + rand(height * 0.28, height * 0.52));
      const steps = 11;
      const stepY = (targetY - startY) / steps;

      segments.push({ x: cx, y: cy, branch: null });
      for (let i = 1; i <= steps; i++) {
        cx += rand(-34, 34);
        cy = startY + stepY * i;
        let branch = null;
        if (i >= 3 && i <= 8 && Math.random() < 0.45) {
          const bLen = rand(38, 85);
          const bDir = Math.random() < 0.5 ? -1 : 1;
          branch = [
            { x: cx, y: cy },
            { x: cx + bDir * bLen * 0.55, y: cy + bLen * 0.5 },
            { x: cx + bDir * bLen, y: cy + bLen * 0.95 },
          ];
        }
        segments.push({ x: cx, y: cy, branch });
      }
      return { segments, alpha: 1 };
    };

    const spawnShootingStar = () => {
      const fromLeft = Math.random() < 0.65;
      const x = fromLeft ? rand(width * 0.05, width * 0.7) : rand(width * 0.35, width * 0.95);
      const y = rand(height * 0.04, height * 0.36);
      const angle = fromLeft ? rand(0.32, 0.62) : rand(Math.PI - 0.62, Math.PI - 0.32);
      const speed = rand(11, 16);
      shootingStars.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: rand(95, 165),
        life: 1,
        decay: rand(0.016, 0.024),
        hue: Math.random() < 0.4 ? '#e9d5ff' : '#ffffff',
      });
    };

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

      // 1. Multi-depth cosmic starfield
      const starCount = Math.min(Math.max(Math.floor((width * height) / 9500), 90), 210);
      stars = Array.from({ length: starCount }, () => {
        const tintRoll = Math.random();
        const color =
          tintRoll < 0.62 ? '#ffffff' : tintRoll < 0.85 ? '#e9d5ff' : '#a5b4fc';
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: rand(0.55, 1.75),
          baseAlpha: rand(0.28, 0.9),
          twinkleSpeed: rand(0.8, 2.6),
          twinklePhase: rand(0, Math.PI * 2),
          color,
        };
      });

      // 2. Storm cloud clusters (half start left, half start right, converge toward center during storm)
      const clusterCount = width < 640 ? 6 : 9;
      cloudClusters = Array.from({ length: clusterCount }, (_, idx) => {
        const side = idx % 2 === 0 ? -1 : 1;
        const spreadIdx = Math.floor(idx / 2);
        const targetX =
          width * 0.5 + side * (spreadIdx * (width * 0.14) + rand(-35, 35));
        const awayX =
          side < 0 ? -rand(160, 320) : width + rand(160, 320);

        return {
          awayX,
          targetX,
          y: rand(42, Math.min(185, height * 0.26)),
          rx: rand(120, 210),
          ry: rand(42, 68),
          puffs: [
            { dx: -0.45, dy: 0.14, r: 0.62 },
            { dx: -0.15, dy: -0.16, r: 0.78 },
            { dx: 0.22, dy: -0.12, r: 0.74 },
            { dx: 0.48, dy: 0.16, r: 0.58 },
          ],
          driftPhase: rand(0, Math.PI * 2),
        };
      });

      // 3. Heavy Raindrops (foreground & mid-ground streaks)
      const rainCount = Math.min(Math.max(Math.floor(width / 4.2), 185), 340);
      raindrops = Array.from({ length: rainCount }, () => {
        const isForeground = Math.random() < 0.38;
        return {
          x: Math.random() * (width + 140),
          y: Math.random() * height,
          len: isForeground ? rand(22, 38) : rand(14, 24),
          speedY: isForeground ? rand(17, 24) : rand(11, 16),
          speedX: isForeground ? -3.4 : -2.4,
          lineW: isForeground ? 1.55 : 1.0,
          alpha: isForeground ? rand(0.32, 0.62) : rand(0.16, 0.34),
          isForeground,
        };
      });
      rainSplashes = [];

      // 4. Occasional winter snowflakes
      const snowCount = Math.min(Math.max(Math.floor(width / 22), 38), 75);
      snowflakes = Array.from({ length: snowCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: rand(1.1, 2.8),
        speedY: rand(0.55, 1.35),
        swayAmp: rand(0.3, 0.8),
        swayPhase: rand(0, Math.PI * 2),
        alpha: rand(0.3, 0.8),
      }));

      // 5. Drifting Winter Fog / Mist Banks
      const fogCount = width < 640 ? 6 : 9;
      fogBanks = Array.from({ length: fogCount }, (_, idx) => ({
        x: (width / fogCount) * idx + rand(-60, 60),
        y: rand(height * 0.48, height * 0.98),
        rx: rand(width * 0.24, width * 0.42),
        ry: rand(height * 0.14, height * 0.26),
        vx: (idx % 2 === 0 ? 1 : -1) * rand(10, 22),
        bobPhase: rand(0, Math.PI * 2),
        baseAlpha: rand(0.06, 0.12),
      }));
    };

    const drawStaticBackdrop = () => {
      ctx.clearRect(0, 0, width, height);

      // Soft cosmic nebula glow
      const neb1 = ctx.createRadialGradient(width * 0.25, height * 0.22, 10, width * 0.25, height * 0.22, width * 0.42);
      neb1.addColorStop(0, 'rgba(139, 92, 246, 0.10)');
      neb1.addColorStop(1, 'transparent');
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, width, height);

      const neb2 = ctx.createRadialGradient(width * 0.78, height * 0.65, 10, width * 0.78, height * 0.65, width * 0.38);
      neb2.addColorStop(0, 'rgba(99, 102, 241, 0.08)');
      neb2.addColorStop(1, 'transparent');
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.radius, 0, Math.PI * 2);
        ctx.fillStyle = st.color;
        ctx.globalAlpha = st.baseAlpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const render = (now) => {
      if (reducedMotion) {
        drawStaticBackdrop();
        return;
      }

      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;

      const elapsed = (now - startTime) / 1000;
      const cyclePos = elapsed % CYCLE_DURATION;
      const prevCyclePos = ((elapsed - dt) + CYCLE_DURATION) % CYCLE_DURATION;
      if (cyclePos < prevCyclePos) {
        // New loop reset cycle-relative meteor timer
        nextMeteorAt = rand(1.0, 2.5);
      }

      // Continuous storm clouds & heavy rain across all pages, with continuous cosmic stars,
      // shooting stars, lightning (1+ min heavy storm burst every loop + continuous flashes), and occasional snow flurries
      const cloudGather = smoothstep(0.0, 3.5, elapsed);
      const rainIntensity = smoothstep(0.0, 2.0, elapsed);

      const winterIntensity =
        cyclePos >= 278.0 && cyclePos <= 298.5
          ? smoothstep(278.0, 281.0, cyclePos) * (1 - smoothstep(295.0, 298.5, cyclePos))
          : 0;

      const isHeavyLightning = cyclePos >= 5.0 && cyclePos <= 70.0;

      // Spawn periodic shooting stars across the starry cosmic sky
      if (cyclePos >= nextMeteorAt) {
        spawnShootingStar();
        nextMeteorAt = cyclePos + rand(2.4, 4.5);
      }

      // Heavy Lightning (65s continuous rapid multi-bolt storm: 10s..75s) + ambient lightning throughout
      if (elapsed >= nextLightningElapsed) {
        const boltCount = isHeavyLightning && Math.random() < 0.45 ? 2 : 1;
        for (let b = 0; b < boltCount; b++) {
          const boltX = rand(width * 0.08, width * 0.92);
          const boltY = rand(36, Math.min(155, height * 0.22));
          lightningBolts.push(createLightningBolt(boltX, boltY));
        }
        skyFlashAlpha = isHeavyLightning ? rand(0.24, 0.44) : rand(0.14, 0.26);
        nextLightningElapsed = elapsed + (isHeavyLightning ? rand(0.28, 0.82) : rand(1.8, 3.5));
      }

      ctx.clearRect(0, 0, width, height);

      // 1. Cosmic Nebula Layers (tints cooler cyan/frost subtly during brief winter phase)
      const neb1 = ctx.createRadialGradient(
        width * 0.22,
        height * 0.22,
        15,
        width * 0.22,
        height * 0.22,
        width * 0.45
      );
      neb1.addColorStop(0, winterIntensity > 0.2 ? `rgba(129, 140, 248, ${0.09 + winterIntensity * 0.05})` : 'rgba(168, 85, 247, 0.10)');
      neb1.addColorStop(1, 'transparent');
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, width, height);

      const neb2 = ctx.createRadialGradient(
        width * 0.78,
        height * 0.68,
        15,
        width * 0.78,
        height * 0.68,
        width * 0.42
      );
      neb2.addColorStop(0, winterIntensity > 0.2 ? `rgba(186, 230, 253, ${0.05 * winterIntensity})` : 'rgba(99, 102, 241, 0.09)');
      neb2.addColorStop(1, 'transparent');
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, width, height);

      // 2. Twinkling Starfield (dimmed softly behind thick clouds)
      const starDim = 1 - cloudGather * 0.55;
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        st.twinklePhase += st.twinkleSpeed * dt;
        const alpha =
          st.baseAlpha * (0.62 + 0.38 * Math.sin(st.twinklePhase)) * starDim;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.radius, 0, Math.PI * 2);
        ctx.fillStyle = st.color;
        ctx.globalAlpha = alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 3. Shooting Stars
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const m = shootingStars[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life -= m.decay;

        if (m.life <= 0) {
          shootingStars.splice(i, 1);
          continue;
        }

        const mag = Math.hypot(m.vx, m.vy) || 1;
        const tailX = m.x - (m.vx / mag) * m.length * m.life;
        const tailY = m.y - (m.vy / mag) * m.length * m.life;

        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${m.life * 0.95})`);
        grad.addColorStop(0.35, `rgba(192, 132, 252, ${m.life * 0.55})`);
        grad.addColorStop(1, 'rgba(129, 140, 248, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        // Bright meteor head
        ctx.beginPath();
        ctx.arc(m.x, m.y, 2.1, 0, Math.PI * 2);
        ctx.fillStyle = m.hue;
        ctx.globalAlpha = m.life;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // 4. Lightning Flash Illumination
      if (skyFlashAlpha > 0.004) {
        ctx.fillStyle = `rgba(216, 180, 254, ${skyFlashAlpha * 0.55})`;
        ctx.fillRect(0, 0, width, height);
        skyFlashAlpha *= 0.86;
      }

      // 5. Gathering Storm Clouds (clouds merge together in upper sky before & during rain)
      if (cloudGather > 0.01) {
        for (let i = 0; i < cloudClusters.length; i++) {
          const cl = cloudClusters[i];
          cl.driftPhase += dt * 0.45;
          const cx =
            cl.awayX +
            (cl.targetX - cl.awayX) * cloudGather +
            Math.sin(cl.driftPhase) * 14;
          const cy = cl.y + Math.cos(cl.driftPhase * 0.8) * 5;

          for (let p = 0; p < cl.puffs.length; p++) {
            const puff = cl.puffs[p];
            const px = cx + puff.dx * cl.rx;
            const py = cy + puff.dy * cl.ry;
            const pr = cl.rx * puff.r;

            const cloudGrad = ctx.createRadialGradient(px, py - pr * 0.15, pr * 0.1, px, py, pr);
            const litBoost = skyFlashAlpha * 0.9;
            cloudGrad.addColorStop(
              0,
              `rgba(${Math.min(255, 58 + litBoost * 190)}, ${Math.min(255, 42 + litBoost * 165)}, ${Math.min(255, 96 + litBoost * 195)}, ${cloudGather * 0.58})`
            );
            cloudGrad.addColorStop(
              0.55,
              `rgba(26, 18, 48, ${cloudGather * 0.42})`
            );
            cloudGrad.addColorStop(1, 'rgba(10, 6, 20, 0)');

            ctx.fillStyle = cloudGrad;
            ctx.beginPath();
            ctx.ellipse(px, py, pr, pr * 0.52, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 6. Lightning Bolts
      for (let i = lightningBolts.length - 1; i >= 0; i--) {
        const bolt = lightningBolts[i];
        bolt.alpha -= dt * 3.1;
        if (bolt.alpha <= 0) {
          lightningBolts.splice(i, 1);
          continue;
        }

        // Outer violet glow stroke
        ctx.save();
        ctx.strokeStyle = `rgba(192, 132, 252, ${bolt.alpha * 0.55})`;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        bolt.segments.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();

        // Crisp white-violet core
        ctx.strokeStyle = `rgba(248, 250, 252, ${bolt.alpha * 0.95})`;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Secondary branches
        for (let sIdx = 0; sIdx < bolt.segments.length; sIdx++) {
          const br = bolt.segments[sIdx].branch;
          if (br) {
            ctx.strokeStyle = `rgba(221, 214, 254, ${bolt.alpha * 0.7})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(br[0].x, br[0].y);
            ctx.lineTo(br[1].x, br[1].y);
            ctx.lineTo(br[2].x, br[2].y);
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // 7. Heavy Rain Downpour + Bottom Footer Rainwater Puddles & Splash Ripples
      const waterCycle = elapsed % 28;
      const waterLevelFactor =
        waterCycle >= 1.5 && waterCycle <= 24.5
          ? smoothstep(1.5, 11.0, waterCycle) * (1 - smoothstep(17.5, 24.5, waterCycle))
          : 0;
      const puddleDepth = waterLevelFactor * rainIntensity * 14;

      if (puddleDepth > 0.35) {
        ctx.save();
        const step = 18;
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let px = 0; px <= width + step; px += step) {
          const wave =
            Math.sin(px * 0.014 + elapsed * 1.4) * 2.2 +
            Math.cos(px * 0.032 - elapsed * 0.9) * 1.3;
          const py = height - Math.max(1.5, puddleDepth + wave * waterLevelFactor);
          ctx.lineTo(px, py);
        }
        ctx.lineTo(width, height);
        ctx.closePath();

        const flashReflect = skyFlashAlpha * 0.55;
        const waterGrad = ctx.createLinearGradient(0, height - 18, 0, height);
        waterGrad.addColorStop(
          0,
          `rgba(${Math.min(255, 88 + flashReflect * 150)}, ${Math.min(255, 64 + flashReflect * 130)}, ${Math.min(255, 165 + flashReflect * 90)}, ${0.28 * waterLevelFactor})`
        );
        waterGrad.addColorStop(
          1,
          `rgba(${Math.min(255, 24 + flashReflect * 80)}, ${Math.min(255, 16 + flashReflect * 65)}, ${Math.min(255, 58 + flashReflect * 100)}, ${0.52 * waterLevelFactor})`
        );
        ctx.fillStyle = waterGrad;
        ctx.fill();

        // Glistening top rainwater surface sheen
        ctx.beginPath();
        for (let px = 0; px <= width + step; px += step) {
          const wave =
            Math.sin(px * 0.014 + elapsed * 1.4) * 2.2 +
            Math.cos(px * 0.032 - elapsed * 0.9) * 1.3;
          const py = height - Math.max(1.5, puddleDepth + wave * waterLevelFactor);
          if (px === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = `rgba(221, 214, 254, ${(0.28 + flashReflect * 0.55) * waterLevelFactor})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.restore();
      }

      if (rainIntensity > 0.01) {
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 0; i < raindrops.length; i++) {
          const r = raindrops[i];
          r.x += r.speedX;
          r.y += r.speedY;

          const surfaceLine = height - (puddleDepth > 0.35 ? puddleDepth * 0.6 : 0);
          if (r.y > surfaceLine + 4) {
            if (r.isForeground && rainSplashes.length < 52 && Math.random() < 0.5) {
              rainSplashes.push({
                x: r.x,
                y: puddleDepth > 0.35 ? height - rand(2, Math.max(3, puddleDepth)) : height - rand(2, 8),
                rx: 2,
                alpha: (puddleDepth > 0.35 ? 0.52 : 0.38) * rainIntensity,
                inPuddle: puddleDepth > 0.35,
              });
            }
            r.y = -rand(10, 90);
            r.x = Math.random() * (width + 160);
          }
          if (r.x < -30) {
            r.x = width + 30;
          }

          ctx.strokeStyle = `rgba(216, 180, 254, ${r.alpha * rainIntensity})`;
          ctx.lineWidth = r.lineW;
          ctx.beginPath();
          ctx.moveTo(r.x, r.y);
          ctx.lineTo(r.x + r.speedX * 1.15, r.y + r.len);
          ctx.stroke();
        }

        // Bottom impact splash / expanding puddle ripples
        for (let i = rainSplashes.length - 1; i >= 0; i--) {
          const sp = rainSplashes[i];
          sp.rx += sp.inPuddle ? 0.9 : 0.75;
          sp.alpha -= sp.inPuddle ? 0.024 : 0.032;
          if (sp.alpha <= 0) {
            rainSplashes.splice(i, 1);
            continue;
          }
          ctx.strokeStyle = `rgba(233, 213, 255, ${sp.alpha})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          if (sp.inPuddle) {
            ctx.ellipse(sp.x, sp.y, sp.rx, sp.rx * 0.24, 0, 0, Math.PI * 2);
          } else {
            ctx.ellipse(sp.x, sp.y, sp.rx, sp.rx * 0.28, 0, Math.PI, Math.PI * 2);
          }
          ctx.stroke();
        }
        ctx.restore();
      } else if (rainSplashes.length > 0) {
        rainSplashes.length = 0;
      }

      // 8. Occasional Gentle Winter Snowfall Phase
      if (winterIntensity > 0.01) {
        for (let i = 0; i < snowflakes.length; i++) {
          const sf = snowflakes[i];
          sf.swayPhase += dt * 1.5;
          sf.y += sf.speedY;
          sf.x += Math.sin(sf.swayPhase) * sf.swayAmp;

          if (sf.y > height + 8) {
            sf.y = -8;
            sf.x = Math.random() * width;
          }
          if (sf.x < -8) sf.x = width + 8;
          if (sf.x > width + 8) sf.x = -8;

          ctx.beginPath();
          ctx.arc(sf.x, sf.y, sf.radius, 0, Math.PI * 2);
          ctx.fillStyle = '#f8fafc';
          ctx.globalAlpha = sf.alpha * winterIntensity;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // 9. Winter Fog / Mist Veil (periodically swells and thickens every ~26 seconds)
      const fogWave = Math.pow(0.5 - 0.5 * Math.cos(elapsed * 0.24), 1.35);
      const fogDensity = Math.min(1, 0.28 + fogWave * 0.65 + winterIntensity * 0.22);

      // Soft horizon mist veil rising gently from the bottom
      const veilTop = height * (0.46 - fogDensity * 0.14);
      const veilGrad = ctx.createLinearGradient(0, veilTop, 0, height);
      const fogFlash = skyFlashAlpha * 0.45;
      veilGrad.addColorStop(0, 'rgba(203, 213, 225, 0)');
      veilGrad.addColorStop(0.55, `rgba(216, 212, 248, ${(0.04 + fogFlash * 0.15) * fogDensity})`);
      veilGrad.addColorStop(1, `rgba(226, 232, 240, ${(0.14 + fogFlash * 0.22) * fogDensity})`);
      ctx.fillStyle = veilGrad;
      ctx.fillRect(0, veilTop, width, height - veilTop);

      // Drifting layered fog banks
      for (let i = 0; i < fogBanks.length; i++) {
        const fb = fogBanks[i];
        fb.x += fb.vx * dt;
        fb.bobPhase += dt * 0.35;
        if (fb.x - fb.rx > width + 80) fb.x = -fb.rx - 80;
        if (fb.x + fb.rx < -80) fb.x = width + fb.rx + 80;

        const fy = fb.y + Math.sin(fb.bobPhase) * 14;
        const fGrad = ctx.createRadialGradient(fb.x, fy, fb.rx * 0.08, fb.x, fy, fb.rx);
        const bankAlpha = fb.baseAlpha * (0.45 + fogDensity * 1.15);
        fGrad.addColorStop(0, `rgba(226, 232, 240, ${bankAlpha})`);
        fGrad.addColorStop(0.5, `rgba(199, 210, 254, ${bankAlpha * 0.55})`);
        fGrad.addColorStop(1, 'rgba(199, 210, 254, 0)');

        ctx.save();
        ctx.translate(fb.x, fy);
        ctx.scale(1, fb.ry / fb.rx);
        ctx.beginPath();
        ctx.arc(0, 0, fb.rx, 0, Math.PI * 2);
        ctx.fillStyle = fGrad;
        ctx.fill();
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    const handleMotionChange = (e) => {
      reducedMotion = e.matches;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (reducedMotion) {
        drawStaticBackdrop();
      } else {
        lastFrameTime = performance.now();
        animationFrameId = requestAnimationFrame(render);
      }
    };

    initScene();
    if (reducedMotion) {
      drawStaticBackdrop();
    } else {
      lastFrameTime = performance.now();
      animationFrameId = requestAnimationFrame(render);
    }

    window.addEventListener('resize', initScene);
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      window.removeEventListener('resize', initScene);
      motionQuery.removeEventListener('change', handleMotionChange);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none select-none z-[1]"
      aria-hidden="true"
    />
  );
}
