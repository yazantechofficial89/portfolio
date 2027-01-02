import React from 'react';

const variantStyles = {
  horizon: {
    topGlow: 'from-purple-500/16 via-indigo-500/8 to-transparent',
    sideGlow: 'bg-violet-500/10',
  },
  aurora: {
    topGlow: 'from-violet-500/16 via-fuchsia-500/6 to-transparent',
    sideGlow: 'bg-indigo-500/12',
  },
  violet: {
    topGlow: 'from-purple-500/16 via-violet-500/8 to-transparent',
    sideGlow: 'bg-purple-500/10',
  },
  indigo: {
    topGlow: 'from-indigo-400/16 via-purple-500/8 to-transparent',
    sideGlow: 'bg-indigo-500/10',
  },
};

/**
 * Reusable Midnight Obsidian & Violet Atmospheric Backdrop
 * Renders deep radial violet/indigo ambient glows and a subtle precision dot-grid.
 */
export default function PageBackground({
  variant = 'horizon',
  gradient = true,
}) {
  const palette = variantStyles[variant] || variantStyles.horizon;

  return (
    <div
      className="fixed inset-0 pointer-events-none select-none z-0 overflow-hidden"
      aria-hidden="true"
    >
      {gradient && (
        <>
          {/* Vertical Midnight Obsidian Gradient (translucent so SpaceAtmosphere canvas shines through) */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#05030a]/45 via-[#090514]/35 to-[#05030a]/60" />

          {/* Precision Architectural Dot Grid */}
          <div
            className="absolute inset-0 opacity-35"
            style={{
              backgroundImage: 'radial-gradient(rgba(192, 132, 252, 0.16) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
              maskImage: 'radial-gradient(ellipse 80% 65% at 50% 25%, #000 35%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(ellipse 80% 65% at 50% 25%, #000 35%, transparent 100%)',
            }}
          />

          {/* Upper Midnight Violet Ambient Radial Glow */}
          <div
            className={`absolute -top-24 inset-x-0 h-[55vh] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] ${palette.topGlow}`}
          />

          {/* Subtle Ambient Side Glow */}
          <div
            className={`absolute bottom-16 -right-24 w-[28rem] h-[28rem] rounded-full blur-[120px] ${palette.sideGlow}`}
          />

          {/* Vignette Border Fade */}
          <div className="absolute inset-0 shadow-[inset_0_0_110px_rgba(5,3,10,0.92)]" />
        </>
      )}
    </div>
  );
}
